<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Shop extends Model
{
    /**
     * @var list<string>
     */
    public const DEFAULT_GROCERY_AISLES = [
        'Produce',
        'Bakery',
        'Dairy & Eggs',
        'Meat & Seafood',
        'Pantry',
        'Drinks',
        'Frozen',
        'Household',
        'Other',
    ];

    /**
     * @var list<string>
     */
    public const VALID_ICONS = [
        'shopping-cart',
        'shopping-basket',
        'store',
        'hammer',
        'pill',
        'beef',
        'apple',
        'coffee',
        'paw-print',
        'wrench',
        'gift',
        'sparkles',
    ];

    /**
     * @var list<string>
     */
    public const VALID_COLORS = [
        'emerald',
        'sky',
        'amber',
        'rose',
        'violet',
        'orange',
        'teal',
        'slate',
    ];

    protected $fillable = [
        'name',
        'slug',
        'icon',
        'color',
        'use_aisles',
        'sort_order',
        'is_archived',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'use_aisles' => 'boolean',
            'is_archived' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function categories(): HasMany
    {
        return $this->hasMany(ShopCategory::class)->orderBy('sort_order')->orderBy('id');
    }

    public function lists(): HasMany
    {
        return $this->hasMany(ShoppingList::class);
    }

    public function activeList(): HasOne
    {
        return $this->hasOne(ShoppingList::class)
            ->where('status', ShoppingList::STATUS_ACTIVE)
            ->latestOfMany('id');
    }

    public function catalogItems(): HasMany
    {
        return $this->hasMany(ShopItemCatalog::class);
    }
}
