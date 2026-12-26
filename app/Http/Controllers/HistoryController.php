<?php

namespace App\Http\Controllers;

use App\Models\Shop;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Services\TrolleyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HistoryController extends Controller
{
    public function __construct(private readonly TrolleyService $trolley) {}

    public function index(Request $request): Response
    {
        $shopId = $request->integer('shop_id') ?: null;

        $shops = Shop::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'name', 'icon', 'color']);

        $listsQuery = ShoppingList::query()
            ->where('status', ShoppingList::STATUS_COMPLETED)
            ->with([
                'shop:id,name,icon,color',
                'completer:id,name',
                'items' => fn ($q) => $q->with('category:id,name')->orderBy('sort_order')->orderBy('id'),
            ])
            ->orderByDesc('completed_at')
            ->orderByDesc('id');

        if ($shopId !== null) {
            $listsQuery->where('shop_id', $shopId);
        }

        $lists = $listsQuery->limit(50)->get()->map(fn (ShoppingList $list): array => [
            'id' => $list->id,
            'shop_id' => $list->shop_id,
            'shop_name' => $list->shop?->name ?? 'Shop',
            'shop_icon' => $list->shop?->icon ?? 'shopping-cart',
            'shop_color' => $list->shop?->color ?? 'emerald',
            'title' => $list->title,
            'notes' => $list->notes,
            'completed_at' => $list->completed_at?->toIso8601String(),
            'completed_by_name' => $list->completer?->name,
            'items_count' => $list->items->count(),
            'checked_count' => $list->items->where('is_checked', true)->count(),
            'items' => $list->items->map(fn (ShoppingListItem $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'quantity' => $item->quantity,
                'note' => $item->note,
                'category_name' => $item->category?->name,
                'is_checked' => (bool) $item->is_checked,
            ])->values(),
        ])->values();

        return Inertia::render('History', [
            'lists' => $lists,
            'shops' => $shops,
            'selectedShopId' => $shopId,
        ]);
    }

    public function restock(Request $request, ShoppingList $shoppingList): RedirectResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_COMPLETED || $shoppingList->shop?->is_archived) {
            return back()->withErrors(['list' => 'Cannot restock from this list.']);
        }

        $validated = $request->validate([
            'item_ids' => ['nullable', 'array'],
            'item_ids.*' => ['integer'],
        ]);

        $itemIds = isset($validated['item_ids'])
            ? array_map('intval', $validated['item_ids'])
            : null;

        $added = $this->trolley->restockFromList($shoppingList, $request->user(), $itemIds);

        $message = $added > 0
            ? "Added {$added} item(s) to {$shoppingList->shop->name}'s active list."
            : 'All selected items are already on the active list.';

        return back()->with('status', $message);
    }

    public function destroy(ShoppingList $shoppingList): RedirectResponse
    {
        if ($shoppingList->status !== ShoppingList::STATUS_COMPLETED) {
            return back()->withErrors(['list' => 'Only completed lists can be deleted from history.']);
        }

        $shoppingList->delete();

        return back()->with('status', 'Removed completed list from history.');
    }

    public function export(): StreamedResponse
    {
        $payload = $this->trolley->exportJson();
        $filename = 'trolley-backup-'.now()->format('Y-m-d').'.json';

        return response()->streamDownload(function () use ($payload): void {
            echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        }, $filename, [
            'Content-Type' => 'application/json',
        ]);
    }
}
