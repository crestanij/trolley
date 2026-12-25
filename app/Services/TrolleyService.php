<?php

namespace App\Services;

use App\Models\Shop;
use App\Models\ShopCategory;
use App\Models\ShopItemCatalog;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TrolleyService
{
    public function ensureStarterShop(?User $user = null): Shop
    {
        $existing = Shop::query()
            ->where('is_archived', false)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->first();

        if ($existing !== null) {
            return $existing;
        }

        return $this->createShop(
            name: 'Groceries',
            icon: 'shopping-cart',
            color: 'emerald',
            useAisles: true,
            seedDefaultAisles: true,
            user: $user,
        );
    }

    public function createShop(
        string $name,
        string $icon = 'shopping-cart',
        string $color = 'emerald',
        bool $useAisles = false,
        bool $seedDefaultAisles = false,
        ?User $user = null,
    ): Shop {
        return DB::transaction(function () use ($name, $icon, $color, $useAisles, $seedDefaultAisles, $user): Shop {
            $trimmed = trim($name);
            $slug = $this->uniqueSlug($trimmed);
            $nextSort = ((int) Shop::query()->max('sort_order')) + 1;

            $shop = Shop::create([
                'name' => $trimmed,
                'slug' => $slug,
                'icon' => in_array($icon, Shop::VALID_ICONS, true) ? $icon : 'shopping-cart',
                'color' => in_array($color, Shop::VALID_COLORS, true) ? $color : 'emerald',
                'use_aisles' => $useAisles,
                'sort_order' => $nextSort,
                'is_archived' => false,
                'created_by' => $user?->id,
            ]);

            if ($useAisles && $seedDefaultAisles) {
                foreach (Shop::DEFAULT_GROCERY_AISLES as $idx => $aisleName) {
                    $shop->categories()->create([
                        'name' => $aisleName,
                        'sort_order' => $idx + 1,
                    ]);
                }
            }

            $this->getOrCreateActiveList($shop, $user);

            return $shop;
        });
    }

    public function getOrCreateActiveList(Shop $shop, ?User $user = null): ShoppingList
    {
        $active = $shop->lists()
            ->where('status', ShoppingList::STATUS_ACTIVE)
            ->latest('id')
            ->first();

        if ($active !== null) {
            return $active;
        }

        return $shop->lists()->create([
            'title' => null,
            'status' => ShoppingList::STATUS_ACTIVE,
            'created_by' => $user?->id,
        ]);
    }

    public function addItem(
        ShoppingList $list,
        User $user,
        string $name,
        ?string $quantity = null,
        ?string $note = null,
        ?int $categoryId = null,
    ): ShoppingListItem {
        return DB::transaction(function () use ($list, $user, $name, $quantity, $note, $categoryId): ShoppingListItem {
            $trimmedName = trim($name);
            $normalized = $this->normalizeItemName($trimmedName);
            $cleanQty = $quantity !== null && trim($quantity) !== '' ? trim($quantity) : null;
            $cleanNote = $note !== null && trim($note) !== '' ? trim($note) : null;

            $validCategoryId = null;
            if ($categoryId !== null) {
                $exists = ShopCategory::query()
                    ->where('id', $categoryId)
                    ->where('shop_id', $list->shop_id)
                    ->exists();
                if ($exists) {
                    $validCategoryId = $categoryId;
                }
            }

            // Look up remembered catalog entry for auto-aisle / frequency tracking
            $catalog = ShopItemCatalog::query()
                ->where('shop_id', $list->shop_id)
                ->where('normalized_name', $normalized)
                ->first();

            if ($validCategoryId === null && $catalog?->default_category_id !== null) {
                $validCategoryId = $catalog->default_category_id;
            }

            $nextSort = ((int) $list->items()->max('sort_order')) + 1;

            $item = $list->items()->create([
                'shop_category_id' => $validCategoryId,
                'name' => $trimmedName,
                'quantity' => $cleanQty,
                'note' => $cleanNote,
                'is_checked' => false,
                'added_by' => $user->id,
                'sort_order' => $nextSort,
            ]);

            if ($catalog !== null) {
                $catalog->name = $trimmedName;
                if ($validCategoryId !== null) {
                    $catalog->default_category_id = $validCategoryId;
                }
                if ($cleanQty !== null) {
                    $catalog->default_quantity = $cleanQty;
                }
                $catalog->times_added = $catalog->times_added + 1;
                $catalog->last_added_at = now();
                $catalog->save();
            } else {
                ShopItemCatalog::create([
                    'shop_id' => $list->shop_id,
                    'name' => $trimmedName,
                    'normalized_name' => $normalized,
                    'default_category_id' => $validCategoryId,
                    'default_quantity' => $cleanQty,
                    'times_added' => 1,
                    'last_added_at' => now(),
                ]);
            }

            $list->touch();

            return $item->fresh(['category', 'addedBy', 'checkedBy']);
        });
    }

    public function toggleItem(ShoppingListItem $item, User $user, ?bool $checked = null): ShoppingListItem
    {
        $nextState = $checked ?? ! $item->is_checked;

        $item->is_checked = $nextState;
        $item->checked_at = $nextState ? now() : null;
        $item->checked_by = $nextState ? $user->id : null;
        $item->save();

        $item->shoppingList()->touch();

        return $item->fresh(['category', 'addedBy', 'checkedBy']);
    }

    public function completeList(
        ShoppingList $list,
        User $user,
        bool $carryOverUnchecked = true,
        ?string $notes = null,
    ): ShoppingList {
        return DB::transaction(function () use ($list, $user, $carryOverUnchecked, $notes): ShoppingList {
            $shop = $list->shop;

            $list->status = ShoppingList::STATUS_COMPLETED;
            $list->completed_by = $user->id;
            $list->completed_at = now();
            if ($notes !== null && trim($notes) !== '') {
                $list->notes = trim($notes);
            }
            $list->save();

            $freshList = $shop->lists()->create([
                'title' => null,
                'status' => ShoppingList::STATUS_ACTIVE,
                'created_by' => $user->id,
            ]);

            if ($carryOverUnchecked) {
                $uncheckedItems = $list->items()
                    ->where('is_checked', false)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get();

                foreach ($uncheckedItems as $idx => $item) {
                    $item->shopping_list_id = $freshList->id;
                    $item->sort_order = $idx + 1;
                    $item->save();
                }
            }

            return $freshList;
        });
    }

    /**
     * Copy items from a completed list onto the shop's current active list.
     *
     * @param  list<int>|null  $itemIds
     */
    public function restockFromList(ShoppingList $completedList, User $user, ?array $itemIds = null): int
    {
        $shop = $completedList->shop;
        $activeList = $this->getOrCreateActiveList($shop, $user);

        $existingUnchecked = $activeList->items()
            ->where('is_checked', false)
            ->pluck('name')
            ->map(fn (string $n) => $this->normalizeItemName($n))
            ->flip();

        $query = $completedList->items()->orderBy('sort_order')->orderBy('id');
        if ($itemIds !== null && count($itemIds) > 0) {
            $query->whereIn('id', $itemIds);
        }

        $added = 0;
        foreach ($query->get() as $sourceItem) {
            $normalized = $this->normalizeItemName($sourceItem->name);
            if ($existingUnchecked->has($normalized)) {
                continue;
            }

            $this->addItem(
                list: $activeList,
                user: $user,
                name: $sourceItem->name,
                quantity: $sourceItem->quantity,
                note: $sourceItem->note,
                categoryId: $sourceItem->shop_category_id,
            );
            $existingUnchecked->put($normalized, true);
            $added++;
        }

        return $added;
    }

    /**
     * @return array<string, mixed>
     */
    public function serializeActiveListPayload(Shop $shop): array
    {
        $list = $this->getOrCreateActiveList($shop);
        $list->load([
            'items' => fn ($q) => $q->with(['category', 'addedBy:id,name', 'checkedBy:id,name'])
                ->orderBy('sort_order')
                ->orderBy('id'),
        ]);
        $categories = $shop->categories()->get(['id', 'name', 'sort_order']);
        $catalog = $shop->catalogItems()
            ->with('defaultCategory:id,name')
            ->orderByDesc('times_added')
            ->orderByDesc('last_added_at')
            ->limit(60)
            ->get();

        $items = $list->items->map(fn (ShoppingListItem $item): array => [
            'id' => $item->id,
            'name' => $item->name,
            'quantity' => $item->quantity,
            'note' => $item->note,
            'shop_category_id' => $item->shop_category_id,
            'category_name' => $item->category?->name,
            'category_sort_order' => $item->category?->sort_order ?? 9999,
            'is_checked' => (bool) $item->is_checked,
            'checked_at' => $item->checked_at?->toIso8601String(),
            'checked_by_name' => $item->checkedBy?->name,
            'added_by_name' => $item->addedBy?->name,
            'sort_order' => $item->sort_order,
        ])->values();

        return [
            'list' => [
                'id' => $list->id,
                'shop_id' => $list->shop_id,
                'title' => $list->title,
                'status' => $list->status,
                'updated_at' => $list->updated_at?->toIso8601String(),
                'remaining_count' => $items->where('is_checked', false)->count(),
                'checked_count' => $items->where('is_checked', true)->count(),
                'total_count' => $items->count(),
                'items' => $items,
            ],
            'categories' => $categories->map(fn (ShopCategory $c): array => [
                'id' => $c->id,
                'name' => $c->name,
                'sort_order' => $c->sort_order,
            ])->values(),
            'catalog' => $catalog->map(fn (ShopItemCatalog $c): array => [
                'id' => $c->id,
                'name' => $c->name,
                'default_category_id' => $c->default_category_id,
                'default_category_name' => $c->defaultCategory?->name,
                'default_quantity' => $c->default_quantity,
                'times_added' => $c->times_added,
            ])->values(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function buildInsights(): array
    {
        $completedLists = ShoppingList::query()
            ->where('status', ShoppingList::STATUS_COMPLETED)
            ->with('shop:id,name,color')
            ->withCount('items')
            ->orderByDesc('completed_at')
            ->get();

        $activeRemaining = ShoppingListItem::query()
            ->where('is_checked', false)
            ->whereHas('shoppingList', fn ($q) => $q->where('status', ShoppingList::STATUS_ACTIVE))
            ->count();

        $totalItemsBought = ShoppingListItem::query()
            ->where('is_checked', true)
            ->whereHas('shoppingList', fn ($q) => $q->where('status', ShoppingList::STATUS_COMPLETED))
            ->count();

        // Trips per shop
        $tripsPerShop = $completedLists
            ->groupBy('shop_id')
            ->map(function ($group) {
                $shop = $group->first()->shop;

                return [
                    'shop_name' => $shop?->name ?? 'Unknown',
                    'color' => $shop?->color ?? 'emerald',
                    'trips' => $group->count(),
                    'items' => (int) $group->sum('items_count'),
                ];
            })
            ->sortByDesc('trips')
            ->values()
            ->all();

        // Monthly trips over the last 6 months
        $now = CarbonImmutable::now()->startOfMonth();
        $months = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = $now->subMonths($i);
            $key = $month->format('Y-m');
            $months[$key] = [
                'month' => $month->format('M Y'),
                'trips' => 0,
                'items' => 0,
            ];
        }

        foreach ($completedLists as $list) {
            if (! $list->completed_at) {
                continue;
            }
            $key = $list->completed_at->format('Y-m');
            if (isset($months[$key])) {
                $months[$key]['trips']++;
                $months[$key]['items'] += (int) $list->items_count;
            }
        }

        // Top 10 most frequently added items
        $topItems = ShopItemCatalog::query()
            ->with('shop:id,name')
            ->orderByDesc('times_added')
            ->orderByDesc('last_added_at')
            ->limit(10)
            ->get()
            ->map(fn (ShopItemCatalog $c): array => [
                'name' => $c->name,
                'shop_name' => $c->shop?->name ?? 'Shop',
                'times_added' => $c->times_added,
            ])
            ->values()
            ->all();

        return [
            'kpis' => [
                'completed_trips' => $completedLists->count(),
                'total_items_bought' => $totalItemsBought,
                'active_remaining' => $activeRemaining,
                'shops_count' => Shop::query()->where('is_archived', false)->count(),
            ],
            'trips_per_shop' => $tripsPerShop,
            'monthly_trend' => array_values($months),
            'top_items' => $topItems,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function exportJson(): array
    {
        $shops = Shop::query()
            ->with(['categories', 'lists.items', 'catalogItems'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return [
            'app' => 'Trolley',
            'version' => config('app.version', '0.1.0'),
            'exported_at' => now()->toIso8601String(),
            'shops' => $shops->map(fn (Shop $shop): array => [
                'name' => $shop->name,
                'slug' => $shop->slug,
                'icon' => $shop->icon,
                'color' => $shop->color,
                'use_aisles' => $shop->use_aisles,
                'is_archived' => $shop->is_archived,
                'categories' => $shop->categories->map(fn (ShopCategory $c): array => [
                    'name' => $c->name,
                    'sort_order' => $c->sort_order,
                ])->all(),
                'lists' => $shop->lists->map(fn (ShoppingList $list): array => [
                    'title' => $list->title,
                    'status' => $list->status,
                    'notes' => $list->notes,
                    'completed_at' => $list->completed_at?->toIso8601String(),
                    'created_at' => $list->created_at?->toIso8601String(),
                    'items' => $list->items->map(fn (ShoppingListItem $item): array => [
                        'name' => $item->name,
                        'quantity' => $item->quantity,
                        'note' => $item->note,
                        'category' => $item->category?->name,
                        'is_checked' => $item->is_checked,
                        'checked_at' => $item->checked_at?->toIso8601String(),
                    ])->all(),
                ])->all(),
            ])->all(),
        ];
    }

    public function normalizeItemName(string $name): string
    {
        return mb_strtolower(preg_replace('/\s+/', ' ', trim($name)) ?? trim($name));
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'shop';
        $slug = $base;
        $suffix = 2;

        while (Shop::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}
