<?php

use App\Http\Controllers\HistoryController;
use App\Http\Controllers\InsightsController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\ShopListController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    // Clean in-store shopping mode
    Route::get('/', [ShopListController::class, 'index'])->name('shop.index');
    Route::get('/shop/{shop}', [ShopListController::class, 'index'])->name('shop.show');
    Route::get('/shop/{shop}/poll', [ShopListController::class, 'poll'])->name('shop.poll');

    // List Builder mode (create, add, edit, organize lists)
    Route::get('/builder', [ShopListController::class, 'builder'])->name('builder.index');
    Route::get('/builder/{shop}', [ShopListController::class, 'builder'])->name('builder.show');

    Route::post('/lists/{shoppingList}/items', [ShopListController::class, 'storeItem'])->name('lists.items.store');
    Route::post('/lists/{shoppingList}/items/bulk', [ShopListController::class, 'storeItemsBulk'])->name('lists.items.bulk');
    Route::post('/lists/{shoppingList}/ocr', [ShopListController::class, 'ocrList'])->name('lists.ocr');
    Route::post('/lists/{shoppingList}/complete', [ShopListController::class, 'completeList'])->name('lists.complete');

    Route::patch('/items/{item}/toggle', [ShopListController::class, 'toggleItem'])->name('items.toggle');
    Route::patch('/items/{item}', [ShopListController::class, 'updateItem'])->name('items.update');
    Route::delete('/items/{item}', [ShopListController::class, 'destroyItem'])->name('items.destroy');

    Route::get('/shops', [ShopController::class, 'index'])->name('shops.index');
    Route::post('/shops', [ShopController::class, 'store'])->name('shops.store');
    Route::patch('/shops/{shop}', [ShopController::class, 'update'])->name('shops.update');
    Route::delete('/shops/{shop}', [ShopController::class, 'destroy'])->name('shops.destroy');
    Route::post('/shops/{shop}/categories', [ShopController::class, 'storeCategory'])->name('shops.categories.store');
    Route::delete('/shop-categories/{category}', [ShopController::class, 'destroyCategory'])->name('shops.categories.destroy');

    Route::get('/history', [HistoryController::class, 'index'])->name('history.index');
    Route::get('/history/export', [HistoryController::class, 'export'])->name('history.export');
    Route::post('/history/{shoppingList}/restock', [HistoryController::class, 'restock'])->name('history.restock');
    Route::delete('/history/{shoppingList}', [HistoryController::class, 'destroy'])->name('history.destroy');

    Route::get('/insights', InsightsController::class)->name('insights.index');

    Route::redirect('/dashboard', '/')->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';
require __DIR__.'/auth.php';
