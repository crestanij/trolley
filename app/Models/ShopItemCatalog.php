<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ShopItemCatalog extends Model
{
    protected $table = 'shop_item_catalog';

    protected $fillable = [
        'shop_id',
        'name',
        'normalized_name',
        'default_category_id',
        'default_quantity',
        'times_added',
        'last_added_at',
    ];

    protected function casts(): array
    {
        return [
            'times_added' => 'integer',
            'last_added_at' => 'datetime',
        ];
    }

    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    public function defaultCategory(): BelongsTo
    {
        return $this->belongsTo(ShopCategory::class, 'default_category_id');
    }
}
