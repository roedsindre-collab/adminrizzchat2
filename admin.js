// ===============================
// 1) HARD AUTH-SPERRE (INGEN AUTO-INNLOGGING)
// ===============================

// Fjern eventuell gammel session i localStorage (sikkerhet)
localStorage.removeItem("rizzchat_admin_session");

// Sjekk kun sessionStorage
const admin = sessionStorage.getItem("rizzchat_admin_session");

if (!admin) {
  window.location.replace("admin-login.html");
}

// Kun disse TO adminene har tilgang
const ALLOWED_ADMINS = [
  "rizzchatteam@outlook.com",
  "jannicke08@outlook.com"
];

if (!ALLOWED_ADMINS.includes(admin)) {
  sessionStorage.removeItem("rizzchat_admin_session");
  window.location.replace("admin-login.html");
}

// Vis hvem som er logget inn
document.getElementById("adminBadge").textContent = `Admin: ${admin}`;

// Logg ut
document.getElementById("logoutBtn").onclick = () => {
  sessionStorage.removeItem("rizzchat_admin_session");
  window.location.replace("admin-login.html");
};

// ===============================
// 2) "DATABASE" (localStorage)
// ===============================
const DB_KEY = "rizzchat_db_v1";
const CODES_KEY = "rizzchat_admin_codes";

const loadDB = () =>
  JSON.parse(localStorage.getItem(DB_KEY) || '{"users":{}}');

const saveDB = (db) =>
  localStorage.setItem(DB_KEY, JSON.stringify(db));

// Generer 50 koder én gang (delt mellom admins)
if (!localStorage.getItem(CODES_KEY)) {
  const codes = [];
  for (let i = 0; i < 50; i++) {
    codes.push(String(Math.floor(100000 + Math.random() * 900000)));
  }
  localStorage.setItem(CODES_KEY, JSON.stringify(codes));
}

const codes = JSON.parse(localStorage.getItem(CODES_KEY));

// ===============================
// 3) UI-ELEMENTER
// ===============================
const tableBody = document.getElementById("requestTable");
const searchEl = document.getElementById("search");
const refreshBtn = document.getElementById("refreshBtn");

// ===============================
// 4) HJELPEFUNKSJONER
// ===============================
const formatDate = (ts) =>
  new Date(ts).toLocaleString("no-NO", {
    dateStyle: "short",
    timeStyle: "short"
  });

function openOutlook(userEmail, code) {
  const subject = "RIZZCHAT — Verifiseringskode";

  const body =
`Hei, her er din verifiseringskode for følgende konto: ${userEmail}

Hilsen RIZZCHAT Admin Team.

Ikke deg? Kontakt oss umiddelbart:
rizzchat.kundeservice@outlook.com

Kode: ${code}`;

  const mailto = `mailto:${userEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailto, "_blank");
}

// ===============================
// 5) RENDER TABELL
// ===============================
function renderTable(filter = "") {
  const db = loadDB();
  tableBody.innerHTML = "";

  const users = Object.values(db.users);

  const filtered = users.filter(u => {
    const q = filter.toLowerCase();
    return (u.email || "").toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center;color:var(--muted);padding:18px;">
          Ingen brukere funnet
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(u => {
    const tr = document.createElement("tr");

    const status = u._status || "venter";

    const codeButtons = codes.map(c =>
      `<button class="code-btn"
        data-email="${u.email}"
        data-code="${c}">${c}</button>`
    ).join("");

    tr.innerHTML = `
      <td>${u.email}</td>
      <td>${u.createdAt ? formatDate(u.createdAt) : "—"}</td>
      <td>${status}</td>
      <td class="codes-cell">${codeButtons}</td>
    `;

    tableBody.appendChild(tr);
  });
}

// ===============================
// 6) KLIKK PÅ KODE → SEND MAIL
// ===============================
tableBody.addEventListener("click", (e) => {
  const btn = e.target.closest(".code-btn");
  if (!btn) return;

  const email = btn.dataset.email;
  const code = btn.dataset.code;

  const db = loadDB();
  const user = Object.values(db.users).find(u => u.email === email);

  if (user) {
    user._status = `sendt av ${admin}`;
    saveDB(db);
  }

  openOutlook(email, code);
  renderTable(searchEl.value);
});

// ===============================
// 7) SØK + REFRESH
// ===============================
searchEl.addEventListener("input", () => renderTable(searchEl.value));
refreshBtn.onclick = () => renderTable(searchEl.value);

// INIT
renderTable();
