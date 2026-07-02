// database.js — SQLite bazasini yaratadi va boshqaradi
const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "abdullohia.db"));
db.pragma("journal_mode = WAL");

// Har bir brauzer/tashrif buyuruvchi uchun anonim sessiya (ro'yxatdan o'tish shart emas)
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

// Suhbatlar (xabarlar) jadvali — har bir sessiyaning barcha yozishmalari shu yerda saqlanadi
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,          -- 'user' yoki 'assistant'
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
  )
`);

module.exports = db;
