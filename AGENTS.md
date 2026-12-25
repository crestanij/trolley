# AGENTS.md — Trolley

AI engineering guide for working in the **Trolley** codebase.

## Stack Invariants

- **Backend:** PHP 8.4 + Laravel 12 (`/up` unauthenticated healthcheck)
- **Database:** SQLite in WAL mode (`journal_mode=WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, `foreign_keys=ON`)
- **Frontend:** Vue 3 + TypeScript via Inertia (`@inertiajs/vue3`), Tailwind CSS v4 (`@tailwindcss/vite`), `shadcn-vue` (`new-york`, `neutral`), `@lucide/vue`, `echarts`
- **Routing:** Laravel Wayfinder (`laravel/wayfinder` + `@laravel/vite-plugin-wayfinder`) — never use Ziggy or hand-written route strings when Wayfinder exports apply
- **Auth & Edge:** Invite-only multi-user auth (first user is Admin; shared household shops & lists with user attribution on items/lists), 30-day session lifetime (`SESSION_LIFETIME=43200`), optional Cloudflare Access JWT SSO (`CF_ACCESS_ENABLED`)
- **UX Priority:** Android-first mobile ergonomics (`>= 44px` tap targets, thumb-zone quick-add bar, bottom navigation with `env(safe-area-inset-bottom)`, Screen Wake Lock)

## Project Structure

- `app/Models/`: `User`, `LoginAttempt`, `Shop`, `ShopCategory`, `ShoppingList`, `ShoppingListItem`, `ShopItemCatalog`
- `app/Services/`: `TrolleyService`, `UserManagementService`, `LoginAttemptService`
- `app/Http/Controllers/`: `ShopListController`, `ShopController`, `HistoryController`, `InsightsController`, `Admin\UserController`, `Admin\LoginLogController`, `Admin\AboutController`
- `app/Http/Middleware/`: `VerifyCloudflareAccess`, `CloudflareCacheControl`, `HandleInertiaRequests`, `EnsureUserIsAdmin`
- `app/Console/Commands/`: `UserListCommand`, `UserCreateCommand`, `UserResetPasswordCommand`, `UserAdminCommand`, `UserDeleteCommand`
- `resources/js/pages/`: `Shop.vue`, `Shops.vue`, `History.vue`, `Insights.vue`, `admin/*`, `auth/*`, `settings/*`
- `docker/`: `nginx.conf.template`, `supervisord.conf`, `php.ini`, `entrypoint.sh`
- `docs/`: `architecture.md`, `deployment.md`

## Essential Commands

- Regenerate Wayfinder types after route/controller edits: `php artisan wayfinder:generate --with-form`
- Typecheck Vue + TypeScript: `npx vue-tsc --noEmit`
- Build frontend bundle: `npm run build`
- Run test suite: `php artisan test`
- Check CI & GHCR image build status after pushing: `gh run list --limit 3` / `gh run view <run-id>`

## Critical Rules

1. Import all icons from `@lucide/vue` (never `lucide-vue-next`).
2. Keep `/up` unauthenticated and exempt from `VerifyCloudflareAccess` and edge cache headers.
3. Preserve invite-only auth: first user is Admin, subsequent `/register` attempts redirect/403, and Cloudflare Access rejects unregistered emails once any user exists.
4. Keep `public/sw.js` from ever caching `/up`, `/login`, `/logout`, `/shop/*/poll`, non-GET requests, or `X-Inertia` responses.
5. Persist the full `/data` directory in Docker (not just the `.sqlite` file) so `-wal` and `-shm` files remain intact.
6. Keep `if_not_empty` on `HTTP_X_FORWARDED_*` FastCGI parameters in `docker/nginx.conf.template` so direct non-proxied requests never inject empty forwarded headers into Symfony/Laravel (`trustProxies`).
7. Keep the `file_exists($database)` guard around SQLite `PRAGMA` statements in `AppServiceProvider::boot()` so pre-database Artisan commands (`package:discover`, `wayfinder:generate`) succeed cleanly during builds and CI.
8. Keep `config/inertia.php` `page_paths` and `testing.page_paths` set to `resource_path('js/pages')`, and ensure every `Inertia::render(...)` path matches exact filesystem casing (Windows is case-insensitive, Linux CI is case-sensitive).
9. Commit regenerated Wayfinder `resources/js/actions` and `resources/js/routes` files before pushing to `origin/main`, and verify CI (`test` + `docker`) passes before telling the user to `docker compose pull`.
10. Increment only the patch semantic version number in the root `VERSION` file (`0.1.x`) on routine updates unless asked to bump minor/major.
