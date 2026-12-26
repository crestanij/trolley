# Trolley

**Trolley** is an Android-first, self-hosted household shopping list web app (and installable PWA) built for fast grocery runs and multi-shop lists. Household members share active lists in real time, tick items off effortlessly with one thumb while walking the aisles, and complete lists to archive them and start fresh.

---

## Features

- **Android-First Shopping Experience:** Sticky thumb-zone quick-add bar, `>= 52px` one-tap tick rows, live `X left · Y in trolley` progress bar, collapsible **In Trolley** section, Screen Wake Lock toggle, and silent 10-second live sync across household devices.
- **Multi-Shop Support:** Starts with **Groceries** (with customizable aisles like Produce, Dairy & Eggs, Pantry, Frozen) and lets you add any other shop (*Bunnings*, *Chemist*, *Butcher*, etc.) with custom icons, colors, and optional aisle grouping.
- **Smart Staples & Autocomplete:** Remembers items you've added per shop along with their usual aisle, offering instant autocomplete and 1-tap frequent staple chips.
- **Handwritten List OCR Import:** Snap or upload a photo of a handwritten list directly from **List Builder** to digitise and review items before adding them. Uses **Gemini Vision AI** when `GEMINI_API_KEY` is configured (best for messy handwriting + auto-aisles) with automatic local **Tesseract OCR** fallback.
- **Complete Shop & Start Fresh:** Mark a list completed anytime—if any items weren't ticked off, choose whether to carry them over to the fresh list or start completely blank.
- **History & Insights:** Browse completed trips by shop, restock single items or whole past lists back onto your active list, download JSON backups, and view ECharts household shopping stats.
- **Invite-Only Multi-User Auth:** The first account created automatically becomes **Administrator**; afterwards registration locks down to invite-only, managed via **Admin → Users** (`/admin/users`), **Admin → Login Logs**, or Artisan CLI commands. Optional Cloudflare Access JWT SSO is built in.

---

## Server Setup (Docker)

Choose the guide that matches your server:

- **[Option 1: Docker is already installed](#option-1-docker-is-already-installed)**
- **[Option 2: Fresh Ubuntu Server (Docker is NOT installed yet)](#option-2-fresh-ubuntu-server-docker-is-not-installed-yet)**

### How `compose.yaml` and `.env` Work Together

- **`compose.yaml`** defines *how* Docker runs the container (image, port mapping, persistent volumes). **You never need to edit `compose.yaml`.**
- **`.env`** holds all of your settings (`APP_KEY`, `APP_URL`, `PORT`, and optional Cloudflare settings). `compose.yaml` loads every value automatically via `env_file: .env`.

---

### Option 1: Docker Is Already Installed

Docker pulls the pre-built multi-arch (`linux/amd64`, `linux/arm64`) image directly from GitHub Container Registry (`ghcr.io/crestanij/trolley:main`).

#### 1. Create a folder for Trolley

```bash
mkdir -p ~/trolley
cd ~/trolley
```

#### 2. Create `compose.yaml`

```bash
cat <<'EOF' > compose.yaml
services:
  app:
    image: ghcr.io/crestanij/trolley:main
    env_file:
      - .env
    ports:
      - "${PORT:-8080}:${PORT:-8080}"
    volumes:
      - app_data:/data
      - app_storage:/var/www/html/storage/app
    restart: unless-stopped

volumes:
  app_data:
  app_storage:
EOF
```

#### 3. Generate an encryption key and create `.env`

Replace `http://localhost:8080` with the actual IP or domain you will use (e.g. `http://192.168.1.50:8080` or `https://trolley.example.com`):

```bash
APP_KEY="base64:$(openssl rand -base64 32)"

cat <<EOF > .env
APP_KEY=${APP_KEY}
APP_URL=http://localhost:8080
PORT=8080
SESSION_LIFETIME=43200
EOF
```

#### 4. Start Trolley

```bash
docker compose up -d
```

#### 5. Verify it is running

```bash
docker compose ps
curl -f http://127.0.0.1:8080/up
```

> **Note if you changed `PORT` (e.g., `8081`):** Replace `8080` in `curl` with your port. In `docker compose ps`, `8080/tcp, 9000/tcp` are internal image `EXPOSE` metadata and are not bound on your host.

#### 6. Create your Admin account

Open `http://<your-server-ip>:8080`, click **Sign up** to create the first account—it automatically becomes **Administrator**, and Trolley switches to **invite-only** mode. Add other household members from **Admin → Users** (`/admin/users`).

---

### Option 2: Fresh Ubuntu Server (Docker Is NOT Installed Yet)

For **Ubuntu Server 22.04 / 24.04 LTS** (`x86_64` or `ARM64` / Raspberry Pi):

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl openssl

sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"
```

**Important:** Log out (`exit`) and SSH back in so the `docker` group takes effect, then verify:

```bash
id
docker --version
docker compose version
```

Confirm `(docker)` appears in `id`, then follow Steps 1–6 in **Option 1** above.

---

## `.env` Configuration Reference

| Variable | Required? | Default | Description |
| :--- | :--- | :--- | :--- |
| `APP_KEY` | **Yes** | *(none)* | Laravel encryption key (`base64:...`). Keep private and never change after setup. |
| `APP_URL` | **Yes** | `http://localhost:8080` | Exact browser URL for Trolley (`http://<ip>:8080` or `https://trolley.example.com`). |
| `PORT` | No | `8080` | Single port setting for both host mapping and internal Nginx listener. |
| `APP_NAME` | No | `Trolley` | Display title shown in browser tabs. |
| `SESSION_LIFETIME` | No | `43200` | Session duration in minutes (`43200` = 30 days). |
| `SESSION_SECURE_COOKIE` | No | *(blank)* | Set to `true` **only** when serving over HTTPS (e.g. Cloudflare Tunnel). Leave unset for plain HTTP. |
| `CF_ACCESS_ENABLED` | No | `false` | Set to `true` to enforce Cloudflare Access Zero Trust JWT verification (`Cf-Access-Jwt-Assertion`). |
| `CF_ACCESS_TEAM_DOMAIN` | If CF Access | *(blank)* | Your Cloudflare Zero Trust team URL (`https://myteam.cloudflareaccess.com`). |
| `CF_ACCESS_AUD` | If CF Access | *(blank)* | Application Audience (AUD) tag from Cloudflare Zero Trust → Access → Applications → Overview. |
| `GEMINI_API_KEY` | No | *(blank)* | Optional Google Gemini API key for high-accuracy handwritten list OCR (and auto-aisle assignment). If blank, Trolley automatically falls back to built-in local Tesseract OCR. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model used for handwritten list OCR when `GEMINI_API_KEY` is set. |

---

## Updating, Backups & User Management

### Update to Latest Version

```bash
cd ~/trolley
docker compose pull
docker compose up -d
```

### Online SQLite WAL Backup

```bash
cd ~/trolley
docker compose exec app sqlite3 /data/database.sqlite ".backup '/tmp/trolley-backup.sqlite'"
docker compose cp app:/tmp/trolley-backup.sqlite ./trolley-backup-$(date +%F).sqlite
docker compose exec app rm -f /tmp/trolley-backup.sqlite
```

### CLI User Management

```bash
docker compose exec app php artisan user:list
docker compose exec app php artisan user:create --name="Sam" --email="sam@example.com" --generate
docker compose exec app php artisan user:reset-password sam@example.com --generate
docker compose exec app php artisan user:admin sam@example.com
docker compose exec app php artisan user:delete sam@example.com
```

---

## Installing on Android (PWA)

1. Open Trolley in **Chrome on Android** over HTTPS (e.g. via Cloudflare Tunnel).
2. Tap Chrome's menu (`⋮`) → **Install app** (or **Add to Home screen**).
3. Launch from your home screen for standalone mode, thumb-friendly bottom navigation, and one-tap Screen Wake Lock in the supermarket.

---

## Tech Stack & Local Development

- **Backend:** PHP 8.4, Laravel 12 (`/up` unauthenticated healthcheck)
- **Database:** SQLite in WAL mode (`journal_mode=WAL`, `synchronous=NORMAL`, `busy_timeout=5000`, `foreign_keys=ON`)
- **Frontend:** Vue 3 + TypeScript via Inertia, Tailwind CSS v4, `shadcn-vue` (`new-york`, `neutral`), `@lucide/vue`, `echarts`, Laravel Wayfinder

```bash
git clone https://github.com/crestanij/trolley.git
cd trolley
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
composer run dev
```

Run tests, typechecks, and production build:

```bash
php artisan test
npx vue-tsc --noEmit
npm run build
```
