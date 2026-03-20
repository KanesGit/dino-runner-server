'use strict'

const express  = require('express')
const cors     = require('cors')
const path     = require('path')
const { DatabaseSync } = require('node:sqlite')   // Node.js 22.5+ 內建，無需安裝

const app = express()
const db  = new DatabaseSync(path.join(__dirname, 'scores.db'))

// ── 建立資料表（首次啟動自動建立）──────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS scores (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    score      INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

app.use(cors())
app.use(express.json({ limit: '10kb' }))

// ── POST /api/score  提交分數（upsert 只保留最高分）────────────────────
app.post('/api/score', (req, res) => {
  const { name, score } = req.body ?? {}
  if (typeof name !== 'string' || !Number.isFinite(score)) {
    return res.status(400).json({ error: 'name (string) and score (number) required' })
  }
  const cleanName  = name.trim().slice(0, 20) || 'Anonymous'
  const cleanScore = Math.max(0, Math.floor(score))

  // Upsert: 只有新分數更高時才更新
  const existing = db
    .prepare('SELECT score FROM scores WHERE name = ?')
    .get(cleanName)

  if (existing) {
    if (cleanScore > existing.score) {
      db.prepare('UPDATE scores SET score = ? WHERE name = ?').run(cleanScore, cleanName)
    }
  } else {
    db.prepare('INSERT INTO scores (name, score) VALUES (?, ?)').run(cleanName, cleanScore)
  }

  res.json({ ok: true })
})

// ── GET /api/leaderboard  前 10 名（每玩家只顯示最高分）────────────────────
app.get('/api/leaderboard', (_req, res) => {
  const rows = db
    .prepare('SELECT name, MAX(score) as score FROM scores GROUP BY name ORDER BY score DESC LIMIT 10')
    .all()
  res.json(rows)
})

// ── 啟動 ──────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => {
  console.log(`Dino Runner server → http://localhost:${PORT}`)
})
