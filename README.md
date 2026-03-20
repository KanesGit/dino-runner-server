# Dino Runner — 排行榜服務端

[Dino Runner](https://kanesgit.github.io/project_t/) 網頁遊戲的 Node.js 後端。
提供 REST API 用於提交分數和獲取前 10 名排行榜。
數據存儲在本地 SQLite 文件中，無需外部數據庫。

---

## 技術棧

| 組件 | 技術 |
|------|------|
| 運行環境 | Node.js **22.5 及以上** |
| Web 框架 | Express 4 |
| 數據庫 | SQLite — 使用 **Node.js 內建 `node:sqlite`**（無需原生編譯） |
| 進程管理 | PM2（生產環境） |
| 反向代理 | Nginx（生產環境） |

> **不需要 MySQL / Redis / PostgreSQL。**
> SQLite 通過 Node.js 內建模塊提供，無需安裝任何原生插件。

---

## 開發環境要求

### 必需

| 工具 | 版本 | 安裝地址 |
|------|------|---------|
| Node.js | **22.5 LTS 及以上** | https://nodejs.org |
| npm | 隨 Node.js 一起安裝 | — |

> **不需要 Python 和 C++ 編譯工具** — 本項目使用 Node.js 內建 SQLite（`node:sqlite`），無需原生編譯。

### 驗證環境
```bash
node -v   # 應顯示 v22.5.0 或更高
npm -v    # 應顯示 10.x.x 或更高
```

---

## 安裝

```bash
git clone https://github.com/KanesGit/dino-runner-server.git
cd dino-runner-server
npm install
```

首次運行時會自動創建 `scores.db` 數據庫文件。

---

## 配置

| 環境變量 | 默認值 | 說明 |
|---------|--------|------|
| `PORT` | `3000` | 服務器監聽端口 |

示例 — 在 8080 端口運行：
```bash
PORT=8080 node server.js
```

---

## 啟動服務器

### 本地開發
```bash
node server.js
```
服務器啟動於 `http://localhost:3000`

### 開發模式（文件修改自動重啟）
```bash
npm run dev
```
使用 Node.js 內建 `--watch` 標誌，無需額外安裝工具。

### 生產環境（PM2）

全局安裝 PM2：
```bash
npm install -g pm2
```

啟動並設置開機自啟：
```bash
pm2 start server.js --name dino-runner
pm2 save
pm2 startup   # 複製輸出的命令並執行，完成開機自啟設置
```

常用 PM2 命令：
```bash
pm2 status              # 查看進程狀態
pm2 logs dino-runner    # 查看日誌
pm2 restart dino-runner # 重啟
pm2 stop dino-runner    # 停止
```

---

## API 接口

### `POST /api/score` — 提交分數
```
POST http://localhost:3000/api/score
Content-Type: application/json

{ "name": "玩家名稱", "score": 1234 }
```
返回：
```json
{ "ok": true }
```

### `GET /api/leaderboard` — 獲取前 10 名
```
GET http://localhost:3000/api/leaderboard
```
返回：
```json
[
  { "name": "PlayerA", "score": 9999 },
  { "name": "PlayerB", "score": 7500 }
]
```

### curl 快速測試
```bash
# 提交分數
curl -X POST http://localhost:3000/api/score \
  -H "Content-Type: application/json" \
  -d '{"name":"TestPlayer","score":500}'

# 獲取排行榜
curl http://localhost:3000/api/leaderboard
```

---

## 生產部署（Linux + Nginx）

### 第一步：上傳文件到服務器
```bash
scp -r . root@YOUR_SERVER_IP:/opt/dino-runner/
```

### 第二步：在服務器上安裝依賴並啟動
```bash
ssh root@YOUR_SERVER_IP
cd /opt/dino-runner
npm install
npm install -g pm2
pm2 start server.js --name dino-runner
pm2 save && pm2 startup
```

### 第三步：配置 Nginx 反向代理

複製內置配置文件：
```bash
cp dino-runner.nginx.conf /etc/nginx/conf.d/dino-runner.conf
```

如需修改服務器 IP，編輯配置文件後執行：
```bash
nginx -t && systemctl reload nginx
systemctl enable nginx
```

Nginx 配置說明：
- 從 `/opt/dino-runner/web/` 提供遊戲靜態文件
- 將 `/api/` 路由代理至 `localhost:3000`
- 添加 Godot WebAssembly 所需的 `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` 響應頭

### 第四步：開放防火牆端口

在雲服務控制台（騰訊雲 / 阿里雲 / AWS 等）安全組中，添加 **TCP 80 端口**入站規則。

---

## 文件結構

```
dino-runner-server/
├── server.js                   # Express 應用入口
├── package.json                # 依賴與腳本
├── dino-runner.nginx.conf      # Nginx 反向代理配置
├── scores.db                   # SQLite 數據庫（首次運行自動創建）
└── README.md
```

---

## 基礎設施需求總覽

| 需求項 | 說明 |
|--------|------|
| 操作系統 | Linux（Ubuntu / CentOS / TencentOS）或 macOS |
| Node.js | v22.5 及以上 |
| Python | 不需要 |
| C++ 編譯器 | 不需要 |
| 數據庫 | 無 — SQLite 內建於 Node.js |
| 緩存 | 無 — 不需要 |
| 消息隊列 | 無 — 不需要 |
| 端口 | 80（Nginx）+ 3000（Node.js 內部） |
