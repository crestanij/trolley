<?php

namespace Tests\Feature;

use App\Models\Shop;
use App\Models\ShopItemCatalog;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrolleyTest extends TestCase
{
    use RefreshDatabase;

    public function test_first_visit_seeds_groceries_shop_and_household_members_share_lists(): void
    {
        $alice = User::factory()->create(['is_admin' => true, 'name' => 'Alice']);
        $bob = User::factory()->create(['is_admin' => false, 'name' => 'Bob']);

        // Alice visits root -> starter Groceries shop + active list created
        $this->actingAs($alice)->get('/')->assertOk();

        $groceries = Shop::query()->where('name', 'Groceries')->firstOrFail();
        $this->assertTrue($groceries->use_aisles);
        $this->assertGreaterThanOrEqual(5, $groceries->categories()->count());

        $activeList = $groceries->activeList()->firstOrFail();
        $dairy = $groceries->categories()->where('name', 'Dairy & Eggs')->firstOrFail();

        // Alice adds Milk with Dairy aisle
        $this->actingAs($alice)->post("/lists/{$activeList->id}/items", [
            'name' => 'Oat Milk',
            'quantity' => '2L',
            'note' => 'Barista edition',
            'shop_category_id' => $dairy->id,
        ])->assertRedirect();

        $item = ShoppingListItem::query()->where('name', 'Oat Milk')->firstOrFail();
        $this->assertSame($alice->id, $item->added_by);
        $this->assertFalse($item->is_checked);

        // Bob (another household member) sees the same item and ticks it off via JSON optimistic toggle
        $this->actingAs($bob)
            ->patchJson("/items/{$item->id}/toggle", ['is_checked' => true])
            ->assertOk()
            ->assertJson([
                'id' => $item->id,
                'is_checked' => true,
                'checked_by_name' => 'Bob',
            ]);

        $this->assertTrue($item->fresh()->is_checked);
        $this->assertSame($bob->id, $item->fresh()->checked_by);

        // Polling endpoint returns synced list and counts
        $this->actingAs($alice)
            ->getJson("/shop/{$groceries->id}/poll")
            ->assertOk()
            ->assertJsonPath('activeList.checked_count', 1)
            ->assertJsonPath('activeList.remaining_count', 0);
    }

    public function test_can_create_other_shops_and_complete_list_with_carry_over_and_blank_modes(): void
    {
        $user = User::factory()->create(['is_admin' => true]);

        // Create a non-grocery shop (Bunnings)
        $this->actingAs($user)->post('/shops', [
            'name' => 'Bunnings',
            'icon' => 'hammer',
            'color' => 'amber',
            'use_aisles' => false,
        ])->assertRedirect();

        $bunnings = Shop::query()->where('name', 'Bunnings')->firstOrFail();
        $list1 = $bunnings->activeList()->firstOrFail();

        // Add two items, tick off only one
        $this->actingAs($user)->post("/lists/{$list1->id}/items", ['name' => 'Decking Screws'])->assertRedirect();
        $this->actingAs($user)->post("/lists/{$list1->id}/items", ['name' => 'Timber Oil'])->assertRedirect();

        $screws = ShoppingListItem::where('name', 'Decking Screws')->firstOrFail();
        $this->actingAs($user)->patchJson("/items/{$screws->id}/toggle", ['is_checked' => true])->assertOk();

        // Complete list WITH carry_over_unchecked = true
        $this->actingAs($user)->post("/lists/{$list1->id}/complete", [
            'carry_over_unchecked' => true,
            'notes' => 'Saturday DIY run',
        ])->assertRedirect("/shop/{$bunnings->id}");

        $this->assertSame(ShoppingList::STATUS_COMPLETED, $list1->fresh()->status);
        $this->assertSame(1, $list1->items()->count()); // Only bought item stays on completed list

        $list2 = $bunnings->activeList()->firstOrFail();
        $this->assertNotSame($list1->id, $list2->id);
        $this->assertSame(1, $list2->items()->count());
        $this->assertSame('Timber Oil', $list2->items()->first()->name);

        // Complete list2 WITHOUT carry_over_unchecked -> fresh list starts completely blank
        $this->actingAs($user)->post("/lists/{$list2->id}/complete", [
            'carry_over_unchecked' => false,
        ])->assertRedirect("/shop/{$bunnings->id}");

        $list3 = $bunnings->activeList()->firstOrFail();
        $this->assertSame(0, $list3->items()->count());

        // Restock from History back to active list
        $this->actingAs($user)->post("/history/{$list1->id}/restock")->assertRedirect();
        $this->assertSame(1, $list3->fresh()->items()->count());
        $this->assertSame('Decking Screws', $list3->fresh()->items()->first()->name);
    }

    public function test_catalog_remembers_item_aisle_and_insights_and_export_work(): void
    {
        $user = User::factory()->create(['is_admin' => true]);
        $this->actingAs($user)->get('/')->assertOk();

        $groceries = Shop::where('name', 'Groceries')->firstOrFail();
        $produce = $groceries->categories()->where('name', 'Produce')->firstOrFail();
        $list = $groceries->activeList()->firstOrFail();

        // First add with Produce aisle
        $this->actingAs($user)->post("/lists/{$list->id}/items", [
            'name' => 'Bananas',
            'shop_category_id' => $produce->id,
        ])->assertRedirect();

        $catalog = ShopItemCatalog::where('shop_id', $groceries->id)->where('normalized_name', 'bananas')->firstOrFail();
        $this->assertSame($produce->id, $catalog->default_category_id);

        // Complete list and add Bananas again WITHOUT picking aisle -> auto-assigned Produce!
        $this->actingAs($user)->post("/lists/{$list->id}/complete", ['carry_over_unchecked' => false])->assertRedirect();
        $freshList = $groceries->activeList()->firstOrFail();

        $this->actingAs($user)->post("/lists/{$freshList->id}/items", [
            'name' => 'Bananas',
        ])->assertRedirect();

        $secondItem = $freshList->items()->firstOrFail();
        $this->assertSame($produce->id, $secondItem->shop_category_id);

        // Insights & History & Export endpoints return 200
        $this->actingAs($user)->get('/history')->assertOk();
        $this->actingAs($user)->get('/insights')->assertOk();
        $this->actingAs($user)->get('/history/export')->assertOk();
    }

    public function test_builder_route_json_add_item_and_completed_list_immutability(): void
    {
        $user = User::factory()->create(['is_admin' => true]);

        // Both Shop (/) and List Builder (/builder) render their dedicated components
        $this->actingAs($user)->get('/')->assertOk()->assertInertia(fn ($page) => $page->component('Shop'));
        $this->actingAs($user)->get('/builder')->assertOk()->assertInertia(fn ($page) => $page->component('ListBuilder'));

        $groceries = Shop::where('name', 'Groceries')->firstOrFail();
        $list = $groceries->activeList()->firstOrFail();

        // Fast JSON add item endpoint returns 201 with serialized item
        $addResponse = $this->actingAs($user)->postJson("/lists/{$list->id}/items", [
            'name' => 'Sourdough Bread',
            'quantity' => '1 loaf',
        ]);
        $addResponse->assertCreated()->assertJsonPath('item.name', 'Sourdough Bread');
        $itemId = $addResponse->json('item.id');

        // Cannot archive the last active shop
        $this->actingAs($user)->patch("/shops/{$groceries->id}", [
            'name' => 'Groceries',
            'icon' => 'shopping-cart',
            'color' => 'emerald',
            'use_aisles' => true,
            'is_archived' => true,
        ])->assertSessionHasErrors('shop');

        // Complete list, then verify completed items cannot be toggled
        $this->actingAs($user)->post("/lists/{$list->id}/complete", ['carry_over_unchecked' => false])->assertRedirect();
        $this->actingAs($user)->patchJson("/items/{$itemId}/toggle", ['is_checked' => true])->assertStatus(422);
    }
}
