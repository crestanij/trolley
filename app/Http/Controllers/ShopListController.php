<?php

namespace App\Http\Controllers;

use App\Models\Shop;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Services\ListOcrService;
use App\Services\TrolleyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class ShopListController extends Controller
{
    public function __construct(
        private readonly TrolleyService $trolley,
        private readonly ListOcrService $ocr,
    ) {}

    /**
     * Clean, distraction-free in-store Shopping mode.
     */
    public function index(Request $request, ?Shop $shop = null): Response
    {
        [$shops, $selectedShop] = $this->resolveShopsAndSelection($request, $shop);

        return Inertia::render('Shop', [
            'shops' => $this->serializeShopTabs($shops),
            'activeShop' => $this->serializeShopMeta($selectedShop),
            'activeList' => $this->trolley->serializeActiveListOnly($selectedShop),
        ]);
    }

    /**
     * Full List Builder mode (add, edit, organize, frequent staples).
     */
    public function builder(Request $request, ?Shop $shop = null): Response
    {
        [$shops, $selectedShop] = $this->resolveShopsAndSelection($request, $shop);
        $payload = $this->trolley->serializeActiveListPayload($selectedShop);

        return Inertia::render('ListBuilder', [
            'shops' => $this->serializeShopTabs($shops),
            'activeShop' => $this->serializeShopMeta($selectedShop),
            'activeList' => $payload['list'],
            'categories' => $payload['categories'],
            'catalog' => $payload['catalog'],
            'ocrEngine' => $this->ocr->hasGeminiConfigured() ? 'gemini' : 'tesseract',
        ]);
    }

    public function poll(Shop $shop): JsonResponse
    {
        if ($shop->is_archived) {
            return response()->json(['message' => 'Shop is archived.'], 404);
        }

        $activeList = $this->trolley->serializeActiveListOnly($shop);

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
            'activeList' => $activeList,
            'shopCounts' => $shopCounts,
        ]);
    }

    public function storeItem(Request $request, ShoppingList $shoppingList): RedirectResponse|JsonResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_ACTIVE) {
            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => 'Cannot add items to a completed list.'], 422);
            }

            return back()->withErrors(['name' => 'Cannot add items to a completed list.']);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'quantity' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:255'],
            'shop_category_id' => ['nullable', 'integer'],
        ]);

        $item = $this->trolley->addItem(
            list: $shoppingList,
            user: $request->user(),
            name: $validated['name'],
            quantity: $validated['quantity'] ?? null,
            note: $validated['note'] ?? null,
            categoryId: isset($validated['shop_category_id']) ? (int) $validated['shop_category_id'] : null,
        );

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'item' => $this->trolley->serializeItem($item),
                'updated_at' => $shoppingList->fresh()?->updated_at?->toIso8601String(),
            ], 201);
        }

        return back();
    }

    public function ocrList(Request $request, ShoppingList $shoppingList): JsonResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_ACTIVE) {
            return response()->json(['message' => 'Cannot scan into a completed list.'], 422);
        }

        $validated = $request->validate([
            'photo' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif', 'max:12288'],
        ]);

        try {
            $result = $this->ocr->extractItems($validated['photo'], $shoppingList->shop);
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($result);
    }

    public function storeItemsBulk(Request $request, ShoppingList $shoppingList): JsonResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_ACTIVE) {
            return response()->json(['message' => 'Cannot add items to a completed list.'], 422);
        }

        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.name' => ['required', 'string', 'max:150'],
            'items.*.quantity' => ['nullable', 'string', 'max:40'],
            'items.*.note' => ['nullable', 'string', 'max:255'],
            'items.*.shop_category_id' => ['nullable', 'integer'],
        ]);

        $user = $request->user();
        $created = DB::transaction(function () use ($validated, $shoppingList, $user): array {
            $serialized = [];
            foreach ($validated['items'] as $entry) {
                $name = trim((string) $entry['name']);
                if ($name === '') {
                    continue;
                }
                $item = $this->trolley->addItem(
                    list: $shoppingList,
                    user: $user,
                    name: $name,
                    quantity: $entry['quantity'] ?? null,
                    note: $entry['note'] ?? null,
                    categoryId: isset($entry['shop_category_id']) ? (int) $entry['shop_category_id'] : null,
                );
                $serialized[] = $this->trolley->serializeItem($item);
            }

            return $serialized;
        });

        return response()->json([
            'items' => $created,
            'added_count' => count($created),
            'updated_at' => $shoppingList->fresh()?->updated_at?->toIso8601String(),
        ], 201);
    }

    public function toggleItem(Request $request, ShoppingListItem $item): RedirectResponse|JsonResponse
    {
        if ($item->shoppingList?->status !== ShoppingList::STATUS_ACTIVE) {
            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => 'Cannot modify items on a completed list.'], 422);
            }

            return back()->withErrors(['item' => 'Cannot modify items on a completed list.']);
        }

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
                'updated_at' => $updated->shoppingList?->updated_at?->toIso8601String(),
            ]);
        }

        return back();
    }

    public function updateItem(Request $request, ShoppingListItem $item): RedirectResponse
    {
        if ($item->shoppingList?->status !== ShoppingList::STATUS_ACTIVE) {
            return back()->withErrors(['item' => 'Cannot edit items on a completed list.']);
        }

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

        $cleanName = trim($validated['name']);
        $cleanQty = isset($validated['quantity']) && trim((string) $validated['quantity']) !== ''
            ? trim((string) $validated['quantity'])
            : null;
        $cleanNote = isset($validated['note']) && trim((string) $validated['note']) !== ''
            ? trim((string) $validated['note'])
            : null;

        $item->update([
            'name' => $cleanName,
            'quantity' => $cleanQty,
            'note' => $cleanNote,
            'shop_category_id' => $categoryId,
        ]);

        $this->trolley->syncCatalogFromEdit(
            shopId: $item->shoppingList->shop_id,
            name: $cleanName,
            categoryId: $categoryId,
            quantity: $cleanQty,
        );

        $item->shoppingList()->touch();

        return back();
    }

    public function destroyItem(ShoppingListItem $item): RedirectResponse
    {
        if ($item->shoppingList?->status !== ShoppingList::STATUS_ACTIVE) {
            return back()->withErrors(['item' => 'Cannot delete items from a completed list.']);
        }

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

        $result = $this->trolley->completeList(
            list: $shoppingList,
            user: $request->user(),
            carryOverUnchecked: $carryOver,
            notes: $validated['notes'] ?? null,
        );

        if (! $result['completed']) {
            return to_route('shop.show', $shoppingList->shop_id);
        }

        $message = $carryOver && $result['carried_over'] > 0
            ? "Shop completed! Fresh list started with {$result['carried_over']} carried-over item(s)."
            : 'Shop completed! Fresh list is ready.';

        return to_route('shop.show', $shoppingList->shop_id)->with('status', $message);
    }

    /**
     * @return array{0: \Illuminate\Database\Eloquent\Collection<int, Shop>, 1: Shop}
     */
    private function resolveShopsAndSelection(Request $request, ?Shop $shop): array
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

        return [$shops, $selectedShop];
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Collection<int, Shop>  $shops
     * @return list<array<string, mixed>>
     */
    private function serializeShopTabs($shops): array
    {
        return $shops->map(fn (Shop $s): array => [
            'id' => $s->id,
            'name' => $s->name,
            'slug' => $s->slug,
            'icon' => $s->icon,
            'color' => $s->color,
            'use_aisles' => (bool) $s->use_aisles,
            'remaining_count' => (int) ($s->activeList?->remaining_count ?? 0),
            'checked_count' => (int) ($s->activeList?->checked_count ?? 0),
        ])->values()->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeShopMeta(Shop $shop): array
    {
        return [
            'id' => $shop->id,
            'name' => $shop->name,
            'slug' => $shop->slug,
            'icon' => $shop->icon,
            'color' => $shop->color,
            'use_aisles' => (bool) $shop->use_aisles,
        ];
    }
}
