// script.js — AbdullohIA frontend logikasi (ro'yxatdan o'tishsiz, anonim sessiya)

const messagesEl = document.getElementById("messages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

// ---------- Anonim sessiya ID (brauzerda saqlanadi, hisob ochish shart emas) ----------

function getSessionId() {
  let id = localStorage.getItem("abdullohia_session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("abdullohia_session_id", id);
  }
  return id;
}

function addMessage(role, content) {
  const hint = messagesEl.querySelector(".empty-hint");
  if (hint) hint.remove();

  const div = document.createElement("div");
  div.className = `msg msg-${role}`;
  const label = document.createElement("span");
  label.className = "msg-role";
  label.textContent = role === "user" ? "Siz" : "AbdullohIA";
  div.appendChild(label);
  div.appendChild(document.createTextNode(content));
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ---------- Oldingi suhbatni yuklash ----------

async function loadHistory() {
  const sessionId = getSessionId();
  try {
    const res = await fetch(`/api/history?session_id=${encodeURIComponent(sessionId)}`);
    const data = await res.json();
    if (data.history && data.history.length > 0) {
      messagesEl.innerHTML = "";
      data.history.forEach((m) => addMessage(m.role, m.content));
    }
  } catch (err) {
    console.error("Tarixni yuklab bo'lmadi", err);
  }
}

// ---------- Xabar yuborish ----------

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage("user", text);
  chatInput.value = "";
  chatInput.disabled = true;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, session_id: getSessionId() }),
    });
    const data = await res.json();
    if (!res.ok) {
      addMessage("assistant", `Xatolik: ${data.error || "noma'lum xatolik"}`);
    } else {
      addMessage("assistant", data.reply);
    }
  } catch (err) {
    addMessage("assistant", "Serverga ulanib bo'lmadi. Server ishga tushganini tekshiring.");
  } finally {
    chatInput.disabled = false;
    chatInput.focus();
  }
});

loadHistory();
