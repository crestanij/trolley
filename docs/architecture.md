# Trolley Architecture

## Request & Data Flow

1. **Nginx → PHP-FPM → Laravel 12**: Nginx terminates HTTP on `${PORT}` (default `8080`), serves immutable `/build/assets/*` directly, and forwards dynamic requests to PHP-FPM with `if_not_empty` `HTTP_X_FORWARDED_*` headers.
2. **Middleware Pipeline**: `trustProxies(at: '*')` → `CloudflareCacheControl` (`private, no-store`, `Vary: Accept, X-Inertia`, bypassing `/up`) → `VerifyCloudflareAccess` (opt-in RS256 JWKS verification) → `HandleInertiaRequests`.
3. **Wayfinder + Inertia + Vue 3**: Controllers return `Inertia::render(...)` payloads matching exact lowercase `resources/js/pages/*` casing. Vue components import strongly typed routes/actions from `@routes/*` and `@actions/*`.
4. **Optimistic Ticking & Live Sync**: Item ticks use `PATCH /items/{item}/toggle` with JSON response for instant Android responsiveness without scroll jumps. Active lists silently poll `GET /shop/{shop}/poll` every 10 seconds when visible so multiple household phones stay synchronized.

## Shared Household Data Model (SQLite WAL)

- `users`: Household accounts (`is_admin`, `appearance`). First user created is automatically Admin; app then enforces invite-only access.
- `login_attempts`: Audit trail of password and Cloudflare Access logins.
- `shops`: Shared household shops (`name`, `slug`, `icon`, `color`, `use_aisles`, `sort_order`, `is_archived`).
- `shop_categories`: Customizable aisles/sections per shop.
- `shopping_lists`: `active` (one active list per shop) or `completed` (archived in History).
- `shopping_list_items`: Items belonging to a list (`name`, `quantity`, `note`, `shop_category_id`, `is_checked`, `checked_by`, `added_by`).
- `shop_item_catalog`: Per-shop remembered item history powering smart autocomplete, default aisle assignment, and frequent staples.

SQLite runs with `journal_mode=WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, `foreign_keys=ON`, and `temp_store=MEMORY` (guarded by `file_exists($database)` in `AppServiceProvider::boot()`).
