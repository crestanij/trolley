<?php

namespace App\Http\Controllers;

use App\Models\Shop;
use App\Models\ShopCategory;
use App\Models\ShoppingList;
use App\Services\TrolleyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function __construct(private readonly TrolleyService $trolley) {}

    public function index(Request $request): Response
    {
        $this->trolley->ensureStarterShop($request->user());

        $shops = Shop::query()
            ->with([
                'categories' => fn ($q) => $q->orderBy('sort_order')->orderBy('id'),
                'activeList' => fn ($q) => $q->withCount([
                    'items as remaining_count' => fn ($iq) => $iq->where('is_checked', false),
                    'items as checked_count' => fn ($iq) => $iq->where('is_checked', true),
                ]),
            ])
            ->withCount([
                'lists as completed_lists_count' => fn ($q) => $q->where('status', ShoppingList::STATUS_COMPLETED),
            ])
            ->orderBy('is_archived')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Shops', [
            'shops' => $shops->map(fn (Shop $shop): array => [
                'id' => $shop->id,
                'name' => $shop->name,
                'slug' => $shop->slug,
                'icon' => $shop->icon,
                'color' => $shop->color,
                'use_aisles' => (bool) $shop->use_aisles,
                'sort_order' => $shop->sort_order,
                'is_archived' => (bool) $shop->is_archived,
                'remaining_count' => (int) ($shop->activeList?->remaining_count ?? 0),
                'checked_count' => (int) ($shop->activeList?->checked_count ?? 0),
                'completed_lists_count' => (int) $shop->completed_lists_count,
                'categories' => $shop->categories->map(fn (ShopCategory $c): array => [
                    'id' => $c->id,
                    'name' => $c->name,
                    'sort_order' => $c->sort_order,
                ])->values(),
            ])->values(),
            'validIcons' => Shop::VALID_ICONS,
            'validColors' => Shop::VALID_COLORS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'icon' => ['required', 'string', Rule::in(Shop::VALID_ICONS)],
            'color' => ['required', 'string', Rule::in(Shop::VALID_COLORS)],
            'use_aisles' => ['sometimes', 'boolean'],
            'seed_default_aisles' => ['sometimes', 'boolean'],
        ]);

        $useAisles = (bool) ($validated['use_aisles'] ?? false);
        $seedDefaults = $useAisles && (bool) ($validated['seed_default_aisles'] ?? true);

        $shop = $this->trolley->createShop(
            name: $validated['name'],
            icon: $validated['icon'],
            color: $validated['color'],
            useAisles: $useAisles,
            seedDefaultAisles: $seedDefaults,
            user: $request->user(),
        );

        return back()->with('status', "Added shop \"{$shop->name}\" with a fresh list.");
    }

    public function update(Request $request, Shop $shop): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'icon' => ['required', 'string', Rule::in(Shop::VALID_ICONS)],
            'color' => ['required', 'string', Rule::in(Shop::VALID_COLORS)],
            'use_aisles' => ['sometimes', 'boolean'],
            'is_archived' => ['sometimes', 'boolean'],
        ]);

        $useAisles = array_key_exists('use_aisles', $validated)
            ? (bool) $validated['use_aisles']
            : $shop->use_aisles;

        $isArchived = array_key_exists('is_archived', $validated)
            ? (bool) $validated['is_archived']
            : $shop->is_archived;

        if ($isArchived && ! $shop->is_archived) {
            $activeCount = Shop::query()->where('is_archived', false)->count();
            if ($activeCount <= 1) {
                return back()->withErrors(['shop' => 'You must keep at least one active shop.']);
            }
        }

        $shop->update([
            'name' => trim($validated['name']),
            'icon' => $validated['icon'],
            'color' => $validated['color'],
            'use_aisles' => $useAisles,
            'is_archived' => $isArchived,
        ]);

        if ($useAisles && $shop->categories()->doesntExist()) {
            foreach (Shop::DEFAULT_GROCERY_AISLES as $idx => $aisleName) {
                $shop->categories()->create([
                    'name' => $aisleName,
                    'sort_order' => $idx + 1,
                ]);
            }
        }

        return back()->with('status', "Updated \"{$shop->name}\".");
    }

    public function destroy(Shop $shop): RedirectResponse
    {
        $activeCount = Shop::query()->where('is_archived', false)->count();
        if (! $shop->is_archived && $activeCount <= 1) {
            return back()->withErrors(['shop' => 'You must keep at least one active shop.']);
        }

        $name = $shop->name;
        $shop->delete();

        return back()->with('status', "Deleted shop \"{$name}\".");
    }

    public function storeCategory(Request $request, Shop $shop): RedirectResponse
    {
        $request->merge(['name' => trim((string) $request->input('name', ''))]);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('shop_categories')->where('shop_id', $shop->id),
            ],
        ]);

        $nextSort = ((int) $shop->categories()->max('sort_order')) + 1;

        $shop->categories()->create([
            'name' => trim($validated['name']),
            'sort_order' => $nextSort,
        ]);

        if (! $shop->use_aisles) {
            $shop->update(['use_aisles' => true]);
        }

        return back()->with('status', "Added aisle \"{$validated['name']}\".");
    }

    public function destroyCategory(ShopCategory $category): RedirectResponse
    {
        $category->delete();

        return back()->with('status', 'Aisle removed.');
    }
}
