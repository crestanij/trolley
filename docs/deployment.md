# Trolley Deployment Guide

## Multi-Arch Docker Image (GHCR)

GitHub Actions (`.github/workflows/ci.yml`) runs PHPUnit tests, `vue-tsc`, and `vite build`, then builds and publishes a multi-arch (`linux/amd64`, `linux/arm64`) Docker image to:

```text
ghcr.io/crestanij/trolley:main
```

## Production `compose.yaml` & `.env`

Use a single `.env` file loaded via `env_file: .env` and a single `PORT` variable (default `8080`). Mount persistent Docker volumes at `/data` (SQLite database + `-wal`/`-shm` sibling files) and `/var/www/html/storage/app`.

## Cloudflare Tunnel & Cloudflare Access

1. **Tunnel Only (`CF_ACCESS_ENABLED=false`)**: Point `cloudflared` at `http://127.0.0.1:8080` (or `http://app:8080` on a shared Docker network). Set `APP_URL=https://trolley.example.com` and `SESSION_SECURE_COOKIE=true` in `.env`.
2. **Tunnel + Cloudflare Access SSO (`CF_ACCESS_ENABLED=true`)**: Also set `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` in `.env`. Trolley validates `Cf-Access-Jwt-Assertion` RS256 signatures against Cloudflare's JWKS and signs in registered household users automatically (blocking unregistered emails once the first admin account exists).
3. **Healthcheck**: `/up` is always unauthenticated and exempt from `VerifyCloudflareAccess`. If using external uptime monitors through Cloudflare Access, add a Bypass policy for `/up`.

## Troubleshooting

- **Login loop on plain HTTP LAN**: Ensure `SESSION_SECURE_COOKIE` is unset/blank when using `http://`.
- **Database locked / missing WAL**: Confirm the entire `/data` directory is mounted as a volume, not just `/data/database.sqlite`.
- **Check logs**: `docker compose logs -f`
