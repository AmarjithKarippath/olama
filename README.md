# Olama

Upload videos, get a public URL, and share a player page. Only you can upload. Anyone with the link can watch.

**Host with Docker Compose** for both your laptop and a VPS. ffmpeg is already in the image.

---

## Configure

```bash
cp .env.example .env
```

Edit `.env` (do not commit it):

```bash
ADMIN_PASSWORD=pick-a-password
SESSION_SECRET=   # openssl rand -hex 32
APP_URL=http://localhost:3000
MAX_UPLOAD_MB=2048
```

| Variable | Local | Production |
| --- | --- | --- |
| `ADMIN_PASSWORD` | anything you will remember | a strong password |
| `SESSION_SECRET` | `openssl rand -hex 32` | a different random value |
| `APP_URL` | `http://localhost:3000` | `https://olama.example.com` (no trailing slash) |
| `MAX_UPLOAD_MB` | `2048` | same, or lower |

`APP_URL` is baked into share links and Open Graph previews. Videos, posters, and SQLite live in `./data` on the host (gitignored). Backup that folder.

---

## Host locally

Needs [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose).

```bash
cp .env.example .env
# set ADMIN_PASSWORD, SESSION_SECRET, APP_URL=http://localhost:3000

docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) → sign in → upload MP4 / MOV / WebM → copy the `/v/...` link.

Run in the background:

```bash
docker compose up --build -d
docker compose logs -f web
```

Stop:

```bash
docker compose down
```

`./data` is kept on disk after `down`.

---

## Host in production

Use a VPS (Ubuntu 22.04+), Docker Compose, and a domain. Compose runs the app; the optional `https` profile runs Caddy for automatic TLS.

### 1. Server

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
sudo usermod -aG docker "$USER"
# log out and back in
```

DNS: `A` record `olama.example.com` → server IP. Open ports **80** and **443**.

### 2. App on the server

```bash
git clone <your-repo-url> olama
cd olama
cp .env.example .env
```

`.env`:

```bash
ADMIN_PASSWORD=a-strong-password
SESSION_SECRET=          # openssl rand -hex 32
APP_URL=https://olama.example.com
MAX_UPLOAD_MB=2048
DOMAIN=olama.example.com
```

`DOMAIN` is what Caddy uses for HTTPS. It must match `APP_URL`’s host.

### 3. Start with Compose (app + HTTPS)

```bash
docker compose --profile https up --build -d
docker compose --profile https logs -f
```

That starts:

- `web` — Olama on port 3000 inside the Docker network (also published as `localhost:3000`)
- `caddy` — ports 80/443, reverse-proxy to `web`, Let’s Encrypt certificates

Open `https://olama.example.com/login`.

To keep port 3000 off the public internet, change the `web` ports in `docker-compose.yml` to `"127.0.0.1:3000:3000"` (Caddy still reaches `web:3000` on the internal network).

App only (TLS on the host some other way):

```bash
docker compose up --build -d
```

Then point your existing reverse proxy at `127.0.0.1:3000` with a **2GB** request body limit.

### 4. First upload

1. Sign in with `ADMIN_PASSWORD`
2. Upload a video
3. Copy the share URL — it must start with your `APP_URL`
4. Open the link in a private window and play

### 5. Backup and updates

```bash
tar -czf olama-data-$(date +%F).tar.gz data
```

Restore into `./data` and `docker compose up -d`.

```bash
git pull
docker compose --profile https up --build -d
```

---

## Useful commands

```bash
docker compose ps
docker compose logs -f web
docker compose restart web
docker compose down
```

---

## API (for a later Mac recorder)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | none | JSON `{ "password": "..." }` → session cookie |
| `POST` | `/api/upload` | cookie or `Authorization: Bearer <ADMIN_PASSWORD>` | multipart field `file`, optional `title` |
| `DELETE` | `/api/videos/:id` | same | deletes row + files |
| `GET` | `/v/:id` | public | player page |
| `GET` | `/v/:id/file` | public | MP4 with Range support |
| `GET` | `/v/:id/poster` | public | JPEG (or SVG placeholder) |

Upload response: `{ "id", "url", "title" }`.
