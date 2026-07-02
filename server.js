// server.js — AbdullohIA backend (ro'yxatdan o'tishsiz, ochiq chat + admin)
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const OpenAI = require("openai");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ---------- Yordamchi funksiyalar ----------

function ensureSession(sessionId) {
  const existing = db.prepare("SELECT id FROM sessions WHERE id = ?").get(sessionId);
  if (existing) return existing.id;

  const newId = sessionId && sessionId.length > 0 ? sessionId : crypto.randomUUID();
  db.prepare("INSERT INTO sessions (id) VALUES (?)").run(newId);
  return newId;
}

// Admin kalitini tekshiruvchi middleware (barcha suhbatlarni ko'rish uchun)
function requireAdmin(req, res, next) {
  const key = req.headers["x-admin-key"];
  if (!ADMIN_KEY || key !== ADMIN_KEY) {
    return res.status(403).json({ error: "Ruxsat yo'q" });
  }
  next();
}

// ---------- Suhbat tarixini olish ----------

app.get("/api/history", (req, res) => {
  const sessionId = req.query.session_id;
  if (!sessionId) return res.json({ history: [] });

  const rows = db
    .prepare("SELECT role, content, created_at FROM messages WHERE session_id = ? ORDER BY id ASC")
    .all(sessionId);
  res.json({ history: rows });
});

// ---------- Chat (AI bilan suhbat, hech qanday ro'yxatdan o'tish shart emas) ----------

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Xabar bo'sh bo'lmasin" });
    }

    const sessionId = ensureSession(req.body.session_id);

    db.prepare("INSERT INTO messages (session_id, role, content) VALUES (?, 'user', ?)").run(
      sessionId,
      message
    );

    const history = db
      .prepare("SELECT role, content FROM messages WHERE session_id = ? ORDER BY id DESC LIMIT 20")
      .all(sessionId)
      .reverse();

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Sen AbdullohIA nomli foydali AI yordamchisan. O'zbek tilida, tushunarli va samimiy javob ber.",
        },
        ...history.map((h) => ({ role: h.role, content: h.content })),
      ],
    });

    const reply = completion.choices[0].message.content;

    db.prepare("INSERT INTO messages (session_id, role, content) VALUES (?, 'assistant', ?)").run(
      sessionId,
      reply
    );

    res.json({ reply, session_id: sessionId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI javob berishda xatolik yuz berdi" });
  }
});

// ---------- Admin: barcha tashrif buyuruvchilar va ularning yozishmalari ----------

app.get("/api/admin/sessions", requireAdmin, (req, res) => {
  const sessions = db
    .prepare(
      `SELECT s.id, s.created_at,
              (SELECT COUNT(*) FROM messages m WHERE m.session_id = s.id) as message_count
       FROM sessions s ORDER BY s.created_at DESC`
    )
    .all();
  res.json({ sessions });
});

app.get("/api/admin/sessions/:id/messages", requireAdmin, (req, res) => {
  const messages = db
    .prepare("SELECT role, content, created_at FROM messages WHERE session_id = ? ORDER BY id ASC")
    .all(req.params.id);
  res.json({ messages });
});

app.listen(PORT, () => {
  console.log(`AbdullohIA server ishga tushdi: http://localhost:${PORT}`);
});
