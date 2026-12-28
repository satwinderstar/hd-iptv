const hasBridge = typeof window.NovaAndroid !== "undefined";

function loadAccounts() {
  const container = document.getElementById("accountsList");
  let accounts = [];
  if (hasBridge) {
    try {
      accounts = JSON.parse(window.NovaAndroid.getAccounts());
    } catch (e) {
      accounts = [];
    }
  } else {
    accounts = JSON.parse(localStorage.getItem("nova_accounts_fallback") || "[]");
  }

  if (accounts.length === 0) {
    container.innerHTML = `<p style="color:#94a3b8;">No accounts saved yet. Click "+ Add Account" to start.</p>`;
    return;
  }

  container.innerHTML = accounts
    .map(
      (acc) => `
      <div class="acc-card">
        <strong>${escapeHtml(acc.name)}</strong>
        <div class="meta">${escapeHtml(acc.url)}</div>
        <div class="meta">User: ${escapeHtml(acc.username)}</div>
        <div class="acc-actions">
          <button class="btn primary focusable" onclick="playAccount('${escapeAttr(acc.url)}', '${escapeAttr(acc.name)}')">Open</button>
          <button class="btn secondary focusable" onclick='editAccount(${JSON.stringify(acc)})'>Edit</button>
          <button class="btn danger focusable" onclick="deleteAccount('${escapeAttr(acc.id)}')">Delete</button>
        </div>
      </div>`
    )
    .join("");
}

function launchStream() {
  const title = document.getElementById("streamTitle").value.trim() || "NOVA HD Stream";
  const url = document.getElementById("streamUrl").value.trim();
  if (!url) return alert("Please enter a valid stream URL.");
  playAccount(url, title);
}

function playAccount(url, title) {
  if (hasBridge) {
    window.NovaAndroid.openPlayer(url, title);
  } else {
    alert("Native ExoPlayer runs inside the Android APK.\nURL: " + url);
  }
}

function toggleAccountModal(show = true) {
  const modal = document.getElementById("accountModal");
  modal.classList.toggle("hidden", !show);
  if (show && !document.getElementById("accId").value) {
    document.getElementById("modalTitle").textContent = "Add Account";
  }
  if (!show) clearForm();
}

function clearForm() {
  document.getElementById("accId").value = "";
  document.getElementById("accName").value = "";
  document.getElementById("accUrl").value = "";
  document.getElementById("accUser").value = "";
  document.getElementById("accPass").value = "";
}

function editAccount(acc) {
  document.getElementById("modalTitle").textContent = "Edit Account";
  document.getElementById("accId").value = acc.id;
  document.getElementById("accName").value = acc.name;
  document.getElementById("accUrl").value = acc.url;
  document.getElementById("accUser").value = acc.username;
  document.getElementById("accPass").value = acc.password;
  toggleAccountModal(true);
}

function saveAccount() {
  const id = document.getElementById("accId").value;
  const name = document.getElementById("accName").value.trim();
  const url = document.getElementById("accUrl").value.trim();
  const user = document.getElementById("accUser").value.trim();
  const pass = document.getElementById("accPass").value;

  if (!name || !url) return alert("Name and URL are required.");

  if (hasBridge) {
    window.NovaAndroid.saveAccount(id, name, url, user, pass);
  } else {
    const list = JSON.parse(localStorage.getItem("nova_accounts_fallback") || "[]");
    const newId = id || Date.now().toString();
    const filtered = list.filter((a) => a.id !== newId);
    filtered.push({ id: newId, name, url, username: user, password: pass });
    localStorage.setItem("nova_accounts_fallback", JSON.stringify(filtered));
  }
  toggleAccountModal(false);
  loadAccounts();
}

function deleteAccount(id) {
  if (hasBridge) {
    window.NovaAndroid.deleteAccount(id);
  } else {
    const list = JSON.parse(localStorage.getItem("nova_accounts_fallback") || "[]");
    localStorage.setItem("nova_accounts_fallback", JSON.stringify(list.filter((a) => a.id !== id)));
  }
  loadAccounts();
}

window.onTvMenu = () => toggleAccountModal(true);

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
function escapeAttr(str) {
  return String(str).replace(/'/g, "\'");
}

loadAccounts();
