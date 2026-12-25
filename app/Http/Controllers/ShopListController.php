<?php

namespace App\Http\Controllers;

use App\Models\Shop;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Services\TrolleyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopListController extends Controller
{
    public function __construct(private readonly TrolleyService $trolley) {}

    public function index(Request $request, ?Shop $shop = null): Response
    {
        $this->trolley->ensureStarterShop($request->user());

        $shops = Shop::query()
            ->where('is_archived', false)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->with(['activeList' => fn ($q) => $q->withCount([
                'items as remaining_count' => fn ($iq) => $iq->where('is_checked', false),
                'items as checked_count' => fn ($iq) => $iq->where('is_checked', true),
            ])])
            ->get();

        $selectedShop = $shop && ! $shop->is_archived
            ? $shop
            : $shops->firstOrFail();

        $payload = $this->trolley->serializeActiveListPayload($selectedShop);

        return Inertia::render('Shop', [
            'shops' => $shops->map(fn (Shop $s): array => [
                'id' => $s->id,
                'name' => $s->name,
                'slug' => $s->slug,
                'icon' => $s->icon,
                'color' => $s->color,
                'use_aisles' => (bool) $s->use_aisles,
                'remaining_count' => (int) ($s->activeList?->remaining_count ?? 0),
                'checked_count' => (int) ($s->activeList?->checked_count ?? 0),
            ])->values(),
            'activeShop' => [
                'id' => $selectedShop->id,
                'name' => $selectedShop->name,
                'slug' => $selectedShop->slug,
                'icon' => $selectedShop->icon,
                'color' => $selectedShop->color,
                'use_aisles' => (bool) $selectedShop->use_aisles,
            ],
            'activeList' => $payload['list'],
            'categories' => $payload['categories'],
            'catalog' => $payload['catalog'],
        ]);
    }

    public function poll(Shop $shop): JsonResponse
    {
        $payload = $this->trolley->serializeActiveListPayload($shop);

        $shopCounts = Shop::query()
            ->where('is_archived', false)
            ->with(['activeList' => fn ($q) => $q->withCount([
                'items as remaining_count' => fn ($iq) => $iq->where('is_checked', false),
                'items as checked_count' => fn ($iq) => $iq->where('is_checked', true),
            ])])
            ->get()
            ->mapWithKeys(fn (Shop $s): array => [
                $s->id => [
                    'remaining_count' => (int) ($s->activeList?->remaining_count ?? 0),
                    'checked_count' => (int) ($s->activeList?->checked_count ?? 0),
                ],
            ]);

        return response()->json([
            'activeList' => $payload['list'],
            'shopCounts' => $shopCounts,
        ]);
    }

    public function storeItem(Request $request, ShoppingList $shoppingList): RedirectResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_ACTIVE) {
            return back()->withErrors(['name' => 'Cannot add items to a completed list.']);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'quantity' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:255'],
            'shop_category_id' => ['nullable', 'integer'],
        ]);

        $this->trolley->addItem(
            list: $shoppingList,
            user: $request->user(),
            name: $validated['name'],
            quantity: $validated['quantity'] ?? null,
            note: $validated['note'] ?? null,
            categoryId: isset($validated['shop_category_id']) ? (int) $validated['shop_category_id'] : null,
        );

        return back();
    }

    public function toggleItem(Request $request, ShoppingListItem $item): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'is_checked' => ['sometimes', 'boolean'],
        ]);

        $updated = $this->trolley->toggleItem(
            item: $item,
            user: $request->user(),
            checked: array_key_exists('is_checked', $validated) ? (bool) $validated['is_checked'] : null,
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'id' => $updated->id,
                'is_checked' => (bool) $updated->is_checked,
                'checked_at' => $updated->checked_at?->toIso8601String(),
                'checked_by_name' => $updated->checkedBy?->name,
            ]);
        }

        return back();
    }

    public function updateItem(Request $request, ShoppingListItem $item): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'quantity' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:255'],
            'shop_category_id' => ['nullable', 'integer'],
        ]);

        $categoryId = $validated['shop_category_id'] ?? null;
        if ($categoryId !== null) {
            $valid = $item->shoppingList->shop->categories()->where('id', $categoryId)->exists();
            if (! $valid) {
                $categoryId = null;
            }
        }

        $item->update([
            'name' => trim($validated['name']),
            'quantity' => isset($validated['quantity']) && trim((string) $validated['quantity']) !== ''
                ? trim((string) $validated['quantity'])
                : null,
            'note' => isset($validated['note']) && trim((string) $validated['note']) !== ''
                ? trim((string) $validated['note'])
                : null,
            'shop_category_id' => $categoryId,
        ]);

        $item->shoppingList()->touch();

        return back();
    }

    public function destroyItem(ShoppingListItem $item): RedirectResponse
    {
        $list = $item->shoppingList;
        $item->delete();
        $list?->touch();

        return back();
    }

    public function completeList(Request $request, ShoppingList $shoppingList): RedirectResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_ACTIVE) {
            return back();
        }

        $validated = $request->validate([
            'carry_over_unchecked' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $carryOver = (bool) ($validated['carry_over_unchecked'] ?? true);
        $uncheckedCount = $shoppingList->items()->where('is_checked', false)->count();

        $this->trolley->completeList(
            list: $shoppingList,
            user: $request->user(),
            carryOverUnchecked: $carryOver,
            notes: $validated['notes'] ?? null,
        );

        $message = $carryOver && $uncheckedCount > 0
            ? "Shop completed! Fresh list started with {$uncheckedCount} carried-over item(s)."
            : 'Shop completed! Fresh list is ready.';

        return to_route('shop.show', $shoppingList->shop_id)->with('status', $message);
    }
}
