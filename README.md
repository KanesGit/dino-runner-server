# Dino Runner — Leaderboard Server

Node.js backend for the [Dino Runner](https://kanesgit.github.io/project_t/) web game.
Provides a REST API to submit scores and retrieve the Top 10 leaderboard.
Data is stored locally in SQLite — no external database required.

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js **22.5 or above** |
| Framework | Express 4 |
| Database | SQLite — via **built-in `node:sqlite`** (zero native compilation) |
| Process Manager | PM2 (production) |
| Reverse Proxy | Nginx (production) |

> **No MySQL / Redis / PostgreSQL required.**
> SQLite is embedded via Node.js built-in module — no native addon compilation needed.

---

## Development Environment

### Required

| Tool | Version | Install |
|------|---------|---------|
| Node.js | **22.5 LTS or above** | https://nodejs.org |
| npm | comes with Node.js | — |

> **Python and C++ build tools are NOT required** — this project uses Node.js built-in SQLite (`node:sqlite`), which needs no native compilation.

### Verify prerequisites
```bash
node -v      # should print v22.5.0 or higher
npm -v       # should print 10.x.x or higher
```

---

## Installation

```bash
git clone https://github.com/KanesGit/dino-runner-server.git
cd dino-runner-server
npm install
```

`npm install` will automatically compile the native SQLite bindings.
A `scores.db` file will be created automatically on first run.

---

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `PORT` | `3000` | Port the server listens on |

Example — run on port 8080:
```bash
PORT=8080 node server.js
```

---

## Running the Server

### Development (local)
```bash
node server.js
```
Server starts at `http://localhost:3000`

### Development with auto-restart
```bash
npm run dev
```
Uses Node.js built-in `--watch` flag (Node 18+). No extra packages needed.

### Production (PM2)

Install PM2 globally:
```bash
npm install -g pm2
```

Start and persist across reboots:
```bash
pm2 start server.js --name dino-runner
pm2 save
pm2 startup          # follow the printed command to enable auto-start
```

Common PM2 commands:
```bash
pm2 status           # check running processes
pm2 logs dino-runner # view logs
pm2 restart dino-runner
pm2 stop dino-runner
```

---

## API Endpoints

### `POST /api/score` — Submit a score
```
POST http://localhost:3000/api/score
Content-Type: application/json

{ "name": "PlayerName", "score": 1234 }
```
Response:
```json
{ "ok": true }
```

### `GET /api/leaderboard` — Get Top 10
```
GET http://localhost:3000/api/leaderboard
```
Response:
```json
[
  { "name": "PlayerA", "score": 9999 },
  { "name": "PlayerB", "score": 7500 }
]
```

### Quick test with curl
```bash
# Submit a score
curl -X POST http://localhost:3000/api/score \
  -H "Content-Type: application/json" \
  -d '{"name":"TestPlayer","score":500}'

# Get leaderboard
curl http://localhost:3000/api/leaderboard
```

---

## Production Deployment (Linux + Nginx)

### 1. Upload files to server
```bash
scp -r . root@YOUR_SERVER_IP:/opt/dino-runner/
```

### 2. Install dependencies on server
```bash
ssh root@YOUR_SERVER_IP
cd /opt/dino-runner
npm install
npm install -g pm2
pm2 start server.js --name dino-runner
pm2 save && pm2 startup
```

### 3. Configure Nginx reverse proxy

Copy the included config:
```bash
cp dino-runner.nginx.conf /etc/nginx/conf.d/dino-runner.conf
```

Edit `YOUR_SERVER_IP` in the config if needed, then:
```bash
nginx -t && systemctl reload nginx
systemctl enable nginx
```

The Nginx config:
- Serves static game files from `/opt/dino-runner/web/`
- Proxies `/api/` → `localhost:3000`
- Adds required `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` headers for Godot WebAssembly

### 4. Open firewall port

In your cloud console (Tencent Cloud / AWS / etc.), add an **inbound rule** for **TCP port 80**.

---

## File Structure

```
dino-runner-server/
├── server.js                   # Express app entry point
├── package.json                # Dependencies & scripts
├── dino-runner.nginx.conf      # Nginx reverse proxy config
├── scores.db                   # SQLite database (auto-created on first run)
└── README.md
```

---

| Infrastructure Requirements Summary |

| Requirement | Details |
|-------------|---------|
| OS | Linux (Ubuntu/CentOS/TencentOS) or macOS |
| Node.js | v22.5+ |
| Python | Not required |
| C++ compiler | Not required |
| Database | None — SQLite built into Node.js |
| Cache | None — not required |
| Message Queue | None — not required |
| Port | 80 (Nginx) + 3000 (Node.js, internal only) |
