window.RK = window.RK || {};

(() => {
  const { STORAGE_KEYS, loadJson, saveJson } = window.RK;
  let toastTimer;

  const BUILTIN_DEMO_ACCOUNTS = {
    user: {
      email: "pengguna@ruangkarya.id",
      password: "pengguna123",
      name: "Demo Pengguna",
      role: "user"
    },
    admin: {
      email: "admin@ruangkarya.id",
      password: "admin12345",
      name: "RuangKarya Admin",
      role: "admin"
    }
  };

  const BUILTIN_DEMO_EMAILS = new Set(
    Object.values(BUILTIN_DEMO_ACCOUNTS).map((account) => account.email)
  );

  function showToast(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2500);
  }

  function getSession() {
    const role = localStorage.getItem(STORAGE_KEYS.role);
    const name = localStorage.getItem(STORAGE_KEYS.name);
    const email = localStorage.getItem(STORAGE_KEYS.email) || "";
    if (!name || (role !== "user" && role !== "admin")) return null;
    return { role, name, email, isAdmin: role === "admin" };
  }

  function setSession(account) {
    localStorage.setItem(STORAGE_KEYS.role, account.role);
    localStorage.setItem(STORAGE_KEYS.name, account.name);
    localStorage.setItem(STORAGE_KEYS.email, account.email);
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.role);
    localStorage.removeItem(STORAGE_KEYS.name);
    localStorage.removeItem(STORAGE_KEYS.email);
  }

  function getStoredUsers() {
    return loadJson(STORAGE_KEYS.users, []);
  }

  function saveStoredUsers(users) {
    return saveJson(STORAGE_KEYS.users, users);
  }

  function getAllProfiles() {
    const baseSource = window.RK.INITIAL_PROFILES || [];
    const customProfiles = loadJson(STORAGE_KEYS.custom, []).map((item) => ({ ...item, isCustom: true }));
    const overrides = loadJson(STORAGE_KEYS.overrides, {});
    const deletedIds = new Set(loadJson(STORAGE_KEYS.deleted, []));
    const baseList = baseSource.map((item) => ({ ...item, isCustom: false }));

    return [...customProfiles, ...baseList]
      .filter((profile) => !deletedIds.has(profile.id))
      .map((profile) => ({
        ...profile,
        ...(overrides[profile.id] || {})
      }));
  }

  function canEditProfile(profile, session) {
    if (!session || !profile) return false;
    if (session.isAdmin) return true;
    return Boolean(profile.isCustom && profile.ownerEmail && profile.ownerEmail === session.email);
  }

  function renderTopbar({ containerSelector = ".topbar-right", showCreateButton = false, onCreateClick = null, onSignOut = null } = {}) {
    const controls = document.querySelector(containerSelector);
    if (!controls) return null;

    const session = getSession();
    if (!session) {
      controls.innerHTML = `
        <a class="login-link" href="auth.html?mode=signin">Sign In</a>
        <a class="button button-dark button-small" href="auth.html?mode=signup">Sign Up <span aria-hidden="true">↗</span></a>
      `;
      return null;
    }

    const identity = document.createElement("a");
    identity.className = "session-identity";
    identity.href = "settings.html";
    identity.title = "Buka Pengaturan Akun & Portofolio";
    identity.textContent = `${session.name} · ${session.isAdmin ? "Admin" : "Anggota"}`;

    const nodes = [identity];

    if (showCreateButton && typeof onCreateClick === "function") {
      const shareButton = document.createElement("button");
      shareButton.className = "button button-outline button-small";
      shareButton.type = "button";
      shareButton.textContent = "+ Bagikan Karya";
      shareButton.addEventListener("click", onCreateClick);
      nodes.push(shareButton);
    }

    const signOut = document.createElement("button");
    signOut.className = "button button-dark button-small";
    signOut.type = "button";
    signOut.textContent = "Keluar";
    signOut.addEventListener("click", () => {
      clearSession();
      showToast("Anda telah keluar dari sesi demo.");
      if (typeof onSignOut === "function") onSignOut();
    });
    nodes.push(signOut);

    controls.replaceChildren(...nodes);
    return session;
  }

  Object.assign(window.RK, {
    BUILTIN_DEMO_ACCOUNTS,
    BUILTIN_DEMO_EMAILS,
    showToast,
    getSession,
    setSession,
    clearSession,
    getStoredUsers,
    saveStoredUsers,
    getAllProfiles,
    canEditProfile,
    renderTopbar
  });
})();
