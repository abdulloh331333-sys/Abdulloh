// admin.js — Admin panel logikasi (ADMIN_KEY orqali, anonim suhbatlar ro'yxati)

const loginScreen = document.getElementById("adminLogin");
const dashboard = document.getElementById("adminDashboard");
const loginForm = document.getElementById("adminLoginForm");
const loginError = document.getElementById("adminLoginError");
const logoutBtn = document.getElementById("adminLogoutBtn");

const userListEl = document.getElementById("userList");
const userCountEl = document.getElementById("userCount");
const detailEmpty = document.getElementById("detailEmpty");
const detailContent = document.getElementById("detailContent");
const detailName = document.getElementById("detailName");
const detailMeta = document.getElementById("detailMeta");
const detailMessages = document.getElementById("detailMessages");

function getAdminKey() {
  return sessionStorage.getItem("abdullohia_admin_key");
}
function setAdminKey(key) {
  sessionStorage.setItem("abdullohia_admin_key", key);
}
function clearAdminKey() {
  sessionStorage.removeItem("abdullohia_admin_key");
}

function showDashboard() {
  loginScreen.classList.add("hidden");
  dashboard.classList.remove("hidden");
  loadSessions();
}

function showLogin() {
  dashboard.classList.add("hidden");
  loginScreen.classList.remove("hidden");
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";
  const key = document.getElementById("adminKeyInput").value.trim();

  try {
    const res = await fetch("/api/admin/sessions", {
      headers: { "X-Admin-Key": key },
    });
    if (!res.ok) {
      loginError.textContent = "Admin kalit noto'g'ri";
      return;
    }
    setAdminKey(key);
    showDashboard();
  } catch (err) {
    loginError.textContent = "Serverga ulanib bo'lmadi";
  }
});

logoutBtn.addEventListener("click", () => {
  clearAdminKey();
  showLogin();
});

async function loadSessions() {
  const key = getAdminKey();
  if (!key) return showLogin();

  try {
    const res = await fetch("/api/admin/sessions", {
      headers: { "X-Admin-Key": key },
    });
    if (!res.ok) {
      clearAdminKey();
      return showLogin();
    }
    const data = await res.json();
    renderSessionList(data.sessions);
    userCountEl.textContent = `${data.sessions.length} ta suhbat`;
  } catch (err) {
    console.error("Suhbatlarni yuklab bo'lmadi", err);
  }
}

function renderSessionList(sessions) {
  userListEl.innerHTML = "";
  if (sessions.length === 0) {
    userListEl.innerHTML = `<p class="empty-hint">Hozircha suhbat yo'q.</p>`;
    return;
  }

  sessions.forEach((session) => {
    const item = document.createElement("div");
    item.className = "user-item";
    item.innerHTML = `
      <span class="user-item-name">Suhbat #${session.id.slice(0, 8)}</span>
      <span class="user-item-email">${session.message_count} ta xabar · ${session.created_at}</span>
    `;
    item.addEventListener("click", () => {
      document.querySelectorAll(".user-item").forEach((el) => el.classList.remove("active"));
      item.classList.add("active");
      loadSessionMessages(session);
    });
    userListEl.appendChild(item);
  });
}

async function loadSessionMessages(session) {
  const key = getAdminKey();
  detailEmpty.classList.add("hidden");
  detailContent.classList.remove("hidden");
  detailName.textContent = `Suhbat #${session.id.slice(0, 8)}`;
  detailMeta.textContent = `Boshlangan: ${session.created_at}`;
  detailMessages.innerHTML = `<p class="empty-hint">Yuklanmoqda...</p>`;

  try {
    const res = await fetch(`/api/admin/sessions/${session.id}/messages`, {
      headers: { "X-Admin-Key": key },
    });
    const data = await res.json();
    detailMessages.innerHTML = "";
    if (!data.messages || data.messages.length === 0) {
      detailMessages.innerHTML = `<p class="empty-hint">Bu suhbatda hali xabar yo'q.</p>`;
      return;
    }
    data.messages.forEach((m) => {
      const div = document.createElement("div");
      div.className = `msg msg-${m.role}`;
      const label = document.createElement("span");
      label.className = "msg-role";
      label.textContent = m.role === "user" ? "Foydalanuvchi" : "AbdullohIA";
      div.appendChild(label);
      div.appendChild(document.createTextNode(m.content));
      detailMessages.appendChild(div);
    });
  } catch (err) {
    detailMessages.innerHTML = `<p class="empty-hint">Yuklab bo'lmadi.</p>`;
  }
}

// ---------- Boshlanishida sessiyani tekshirish ----------
(function init() {
  if (getAdminKey()) {
    showDashboard();
  } else {
    showLogin();
  }
})();
