<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Shop;
use App\Models\ShoppingList;
use App\Models\ShoppingListItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function index(): Response
    {
        $sqliteVersion = null;
        try {
            $row = DB::selectOne('select sqlite_version() as version');
            $sqliteVersion = $row->version ?? null;
        } catch (\Throwable) {
            $sqliteVersion = null;
        }

        $buildSha = config('app.build_sha');
        $shortSha = is_string($buildSha) && trim($buildSha) !== ''
            ? substr(trim($buildSha), 0, 7)
            : null;

        return Inertia::render('admin/About', [
            'about' => [
                'app_name' => config('app.name', 'Trolley'),
                'version' => config('app.version', '0.1.0'),
                'build_sha' => $shortSha,
                'build_date' => config('app.build_date') ?: null,
                'environment' => config('app.env'),
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'sqlite_version' => $sqliteVersion,
                'invite_only' => User::query()->exists(),
                'cloudflare_access_enabled' => (bool) config('services.cloudflare_access.enabled'),
                'counts' => [
                    'users' => User::query()->count(),
                    'shops' => Shop::query()->count(),
                    'completed_lists' => ShoppingList::query()->where('status', ShoppingList::STATUS_COMPLETED)->count(),
                    'items' => ShoppingListItem::query()->count(),
                ],
            ],
        ]);
    }
}
