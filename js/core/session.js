window.RK = window.RK || {};

(() => {
  const { STORAGE_KEYS, loadJson, saveJson } = window.RK;
  let toastTimer;

  const BUILTIN_DEMO_ACCOUNTS = {
    user: {
      email: "pengguna@ruangkarya.id",
      password: "pengguna123",
      name: "Demo User",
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

  function normalizeEmail(value) {
    return String(value || "").trim().toLocaleLowerCase("id");
  }

  function normalizeUsername(value) {
    return String(value || "").trim().toLocaleLowerCase("id").replace(/^@/, "");
  }

  function isValidUsername(value) {
    return /^[a-z0-9._]{3,20}$/.test(normalizeUsername(value));
  }

  function getAllProfileRecords() {
    const baseSource = window.RK.INITIAL_PROFILES || [];
    const customProfiles = loadJson(STORAGE_KEYS.custom, []).map((item) => ({ ...item, isCustom: true }));
    const overrides = loadJson(STORAGE_KEYS.overrides, {});
    const deletedIds = new Set(loadJson(STORAGE_KEYS.deleted, []));
    const baseList = baseSource.map((item) => ({ ...item, isCustom: false }));

    return [...customProfiles, ...baseList]
      .filter((profile) => profile && profile.id && !deletedIds.has(profile.id))
      .map((profile) => ({
        username: profile.username || profile.id,
        ...profile,
        ...(overrides[profile.id] || {})
      }));
  }

  function getAllProfiles() {
    return getAllProfileRecords().filter((profile) => !profile.archived);
  }

  function getProfileById(profileId) {
    return getAllProfiles().find((profile) => profile.id === profileId) || null;
  }

  function getProfileByOwnerEmail(email) {
    const normalized = normalizeEmail(email);
    if (!normalized) return null;
    return getAllProfiles().find(
      (profile) => profile.isCustom && normalizeEmail(profile.ownerEmail) === normalized
    ) || null;
  }

  function isUsernameTaken(username, excludeProfileId = null) {
    const target = normalizeUsername(username);
    if (!target) return false;
    return getAllProfileRecords().some(
      (profile) =>
        profile.id !== excludeProfileId &&
        normalizeUsername(profile.username || profile.id) === target
    );
  }

  function canEditProfile(profile, session) {
    if (!session || !profile) return false;
    if (session.isAdmin) return true;
    return Boolean(
      profile.isCustom &&
      profile.ownerEmail &&
      normalizeEmail(profile.ownerEmail) === normalizeEmail(session.email)
    );
  }

  function splitTechnologies(value) {
    if (Array.isArray(value)) {
      return value.map((item) => String(item).trim()).filter(Boolean);
    }
    return String(value || "")
      .split(/[·|,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function toPublishedDate(value) {
    const text = String(value || "").trim();
    if (!text) return new Date().toISOString();
    const parsed = new Date(text);
    if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
    return parsed.toISOString();
  }

  function normalizePortfolio(record) {
    if (!record || typeof record !== "object") return null;
    const id = String(record.id || "").trim();
    const ownerId = String(record.ownerId || "").trim();
    if (!id || !ownerId) return null;
    return {
      id,
      ownerId,
      title: String(record.title || "Karya tanpa judul").trim(),
      description: String(record.description || "").trim(),
      category: String(record.category || "Kreatif").trim(),
      thumbnail: String(record.thumbnail || "").trim(),
      technologies: splitTechnologies(record.technologies),
      demoUrl: String(record.demoUrl || "").trim(),
      repositoryUrl: String(record.repositoryUrl || "").trim(),
      publishedAt: toPublishedDate(record.publishedAt),
      createdAt: record.createdAt || record.publishedAt || new Date().toISOString(),
      updatedAt: record.updatedAt || new Date().toISOString()
    };
  }

  function getSeedPortfolios() {
    return (window.RK.INITIAL_PORTFOLIOS || [])
      .map(normalizePortfolio)
      .filter(Boolean);
  }

  function getAllPortfolios() {
    const seed = getSeedPortfolios();
    const seedIds = new Set(seed.map((portfolio) => portfolio.id));
    const custom = loadJson(STORAGE_KEYS.portfolios, [])
      .map(normalizePortfolio)
      .filter(Boolean);
    const overrides = loadJson(STORAGE_KEYS.portfolioOverrides, {});
    const deleted = new Set(loadJson(STORAGE_KEYS.deletedPortfolios, []));
    const validOwners = new Set(getAllProfiles().map((profile) => profile.id));
    const seen = new Set();
    const result = [];

    [...custom, ...seed].forEach((portfolio) => {
      const normalized = normalizePortfolio(portfolio);
      if (!normalized) return;
      if (deleted.has(normalized.id)) return;
      if (!validOwners.has(normalized.ownerId)) return;
      if (seen.has(normalized.id)) return;
      seen.add(normalized.id);
      const merged = {
        ...normalized,
        ...(overrides[normalized.id] || {}),
        isSeed: seedIds.has(normalized.id)
      };
      merged.technologies = splitTechnologies(merged.technologies);
      result.push(merged);
    });

    return result;
  }

  function getPortfolioById(portfolioId) {
    return getAllPortfolios().find((portfolio) => portfolio.id === portfolioId) || null;
  }

  function getPortfoliosByOwner(ownerId) {
    return getAllPortfolios()
      .filter((portfolio) => portfolio.ownerId === ownerId)
      .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  }

  function saveCustomPortfolios(portfolios) {
    const clean = (Array.isArray(portfolios) ? portfolios : [])
      .map(normalizePortfolio)
      .filter(Boolean);
    return saveJson(STORAGE_KEYS.portfolios, clean);
  }

  function createPortfolio(payload) {
    const portfolios = loadJson(STORAGE_KEYS.portfolios, [])
      .map(normalizePortfolio)
      .filter(Boolean);
    const now = new Date().toISOString();
    const id = `portfolio-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const record = normalizePortfolio({ ...payload, id, createdAt: now, updatedAt: now });
    if (!record) return null;
    portfolios.unshift(record);
    if (!saveCustomPortfolios(portfolios)) return null;
    return record;
  }

  function updatePortfolio(portfolioId, changes) {
    const now = new Date().toISOString();
    const custom = loadJson(STORAGE_KEYS.portfolios, [])
      .map(normalizePortfolio)
      .filter(Boolean);
    const index = custom.findIndex((portfolio) => portfolio.id === portfolioId);

    if (index >= 0) {
      const updated = normalizePortfolio({ ...custom[index], ...changes, id: portfolioId, updatedAt: now });
      if (!updated) return false;
      custom[index] = updated;
      return saveCustomPortfolios(custom);
    }

    const current = getPortfolioById(portfolioId);
    if (!current) return false;
    const overrides = loadJson(STORAGE_KEYS.portfolioOverrides, {});
    const merged = normalizePortfolio({ ...current, ...changes, id: portfolioId, updatedAt: now });
    if (!merged) return false;
    overrides[portfolioId] = merged;
    return saveJson(STORAGE_KEYS.portfolioOverrides, overrides);
  }

  function deletePortfolioRecord(portfolioId) {
    const portfolio = getPortfolioById(portfolioId);
    if (!portfolio) return false;

    const custom = loadJson(STORAGE_KEYS.portfolios, [])
      .map(normalizePortfolio)
      .filter(Boolean);
    const isCustom = custom.some((item) => item.id === portfolioId);
    if (isCustom) {
      saveCustomPortfolios(custom.filter((item) => item.id !== portfolioId));
    } else {
      const deleted = loadJson(STORAGE_KEYS.deletedPortfolios, []);
      if (!deleted.includes(portfolioId)) {
        deleted.push(portfolioId);
        saveJson(STORAGE_KEYS.deletedPortfolios, deleted);
      }
    }

    const overrides = loadJson(STORAGE_KEYS.portfolioOverrides, {});
    if (overrides[portfolioId]) {
      delete overrides[portfolioId];
      saveJson(STORAGE_KEYS.portfolioOverrides, overrides);
    }

    pruneBookmarks();
    return true;
  }

  function canEditPortfolio(portfolio, session) {
    if (!portfolio || !session) return false;
    if (session.isAdmin) return true;
    const owner = getProfileById(portfolio.ownerId);
    return Boolean(
      owner &&
      owner.isCustom &&
      owner.ownerEmail &&
      normalizeEmail(owner.ownerEmail) === normalizeEmail(session.email)
    );
  }

  function getBookmarkMap() {
    const raw = loadJson(STORAGE_KEYS.bookmarks, {});
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }

  function saveBookmarkMap(map) {
    return saveJson(STORAGE_KEYS.bookmarks, map);
  }

  function getBookmarks(email = getSession()?.email) {
    const key = normalizeEmail(email);
    if (!key) return [];
    const map = getBookmarkMap();
    const list = Array.isArray(map[key]) ? map[key] : [];
    return [...new Set(list.filter((id) => typeof id === "string" && id))];
  }

  function isBookmarked(portfolioId, session = getSession()) {
    if (!session || !session.email) return false;
    return getBookmarks(session.email).includes(portfolioId);
  }

  function toggleBookmark(portfolioId, session = getSession()) {
    if (!session || !session.email) return { ok: false, requiresAuth: true, bookmarked: false };
    if (!getPortfolioById(portfolioId)) return { ok: false, bookmarked: false };

    const key = normalizeEmail(session.email);
    const map = getBookmarkMap();
    const list = getBookmarks(session.email);
    const index = list.indexOf(portfolioId);
    let bookmarked;

    if (index >= 0) {
      list.splice(index, 1);
      bookmarked = false;
    } else {
      list.push(portfolioId);
      bookmarked = true;
    }

    map[key] = list;
    if (!saveBookmarkMap(map)) {
      return { ok: false, bookmarked: !bookmarked };
    }
    return { ok: true, bookmarked };
  }

  function pruneBookmarks() {
    const valid = new Set(getAllPortfolios().map((portfolio) => portfolio.id));
    const map = getBookmarkMap();
    let changed = false;

    Object.keys(map).forEach((email) => {
      const list = Array.isArray(map[email]) ? map[email] : [];
      const filtered = [...new Set(list.filter((id) => valid.has(id)))];
      if (filtered.length !== list.length) changed = true;
      if (filtered.length === 0) {
        delete map[email];
        changed = true;
      } else {
        map[email] = filtered;
      }
    });

    if (changed) saveBookmarkMap(map);
  }

  function getBookmarkedPortfolios(session = getSession()) {
    if (!session || !session.email) return [];
    const ids = new Set(getBookmarks(session.email));
    return getAllPortfolios().filter((portfolio) => ids.has(portfolio.id));
  }

  function migrateData() {
    const custom = loadJson(STORAGE_KEYS.custom, []);
    if (!Array.isArray(custom) || custom.length === 0) {
      saveJson(STORAGE_KEYS.dataVersion, 2);
      return;
    }

    let customChanged = false;
    const portfolios = loadJson(STORAGE_KEYS.portfolios, [])
      .map(normalizePortfolio)
      .filter(Boolean);
    const portfolioIds = new Set(portfolios.map((portfolio) => portfolio.id));

    const groups = new Map();
    custom.forEach((profile) => {
      if (!profile || !profile.ownerEmail) return;
      const key = normalizeEmail(profile.ownerEmail);
      groups.set(key, [...(groups.get(key) || []), profile]);
    });

    groups.forEach((list) => {
      const active = list.filter((profile) => !profile.archived);
      if (active.length <= 1) return;
      active.sort((a, b) => String(a.createdAt || a.id).localeCompare(String(b.createdAt || b.id)));
      const primary = active[0];
      active.slice(1).forEach((extra) => {
        extra.archived = true;
        extra.mergedInto = primary.id;
        extra.archivedAt = extra.archivedAt || new Date().toISOString();
        customChanged = true;
        portfolios.forEach((portfolio) => {
          if (portfolio.ownerId === extra.id) portfolio.ownerId = primary.id;
        });
      });
    });

    custom.forEach((profile) => {
      if (!profile || profile.projectsMigrated) return;
      const ownerId = profile.mergedInto || profile.id;
      const projects = Array.isArray(profile.projects) ? profile.projects : [];
      projects.forEach((project, index) => {
        const id = `${profile.id}-w${index + 1}`;
        if (portfolioIds.has(id)) return;
        const record = normalizePortfolio({
          id,
          ownerId,
          title: project.title || "Karya tanpa judul",
          description: project.summary || "",
          category: profile.category || "Kreatif",
          thumbnail: project.image || "",
          technologies: splitTechnologies(project.stack),
          demoUrl: project.url || "",
          repositoryUrl: "",
          publishedAt: window.RK.yearToDate ? window.RK.yearToDate(project.year) : undefined,
          createdAt: window.RK.yearToDate ? window.RK.yearToDate(project.year) : undefined,
          updatedAt: window.RK.yearToDate ? window.RK.yearToDate(project.year) : undefined
        });
        if (record) {
          portfolios.push(record);
          portfolioIds.add(record.id);
        }
      });
      profile.projectsMigrated = true;
      customChanged = true;
    });

    const used = new Set(
      (window.RK.INITIAL_PROFILES || []).map((profile) => normalizeUsername(profile.username || profile.id))
    );
    custom.forEach((profile) => {
      let candidate = normalizeUsername(profile.username);
      if (!candidate || !isValidUsername(candidate) || used.has(candidate)) {
        let base = normalizeUsername(String(profile.name || "user").replace(/\s+/g, "."))
          .replace(/[^a-z0-9._]/g, "")
          .slice(0, 16) || "user";
        if (base.length < 3) base = (base + "user").slice(0, 16);
        candidate = base;
        let counter = 1;
        while (used.has(candidate)) {
          candidate = `${base}${counter}`.slice(0, 20);
          counter += 1;
        }
        profile.username = candidate;
        customChanged = true;
      }
      used.add(candidate);
    });

    const customMerges = new Map();
    custom.forEach((profile) => {
      if (profile.mergedInto) customMerges.set(profile.id, profile.mergedInto);
    });
    if (customMerges.size > 0) {
      const follows = loadJson(STORAGE_KEYS.follows, []);
      if (Array.isArray(follows) && follows.length > 0) {
        const remapped = follows.map((follow) => ({
          ...follow,
          followerId: customMerges.get(follow.followerId) || follow.followerId,
          followingId: customMerges.get(follow.followingId) || follow.followingId
        }));
        saveJson(STORAGE_KEYS.follows, remapped);
      }
    }

    if (customChanged) saveJson(STORAGE_KEYS.custom, custom);
    saveJson(STORAGE_KEYS.portfolios, portfolios);
    saveJson(STORAGE_KEYS.dataVersion, 2);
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
    identity.href = getProfileByOwnerEmail(session.email) ? "profile.html?profile=" + encodeURIComponent(getProfileByOwnerEmail(session.email).id) : "settings.html";
    identity.title = "Buka profil atau pengaturan akun";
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

  migrateData();

  Object.assign(window.RK, {
    BUILTIN_DEMO_ACCOUNTS,
    BUILTIN_DEMO_EMAILS,
    showToast,
    getSession,
    setSession,
    clearSession,
    getStoredUsers,
    saveStoredUsers,
    normalizeEmail,
    normalizeUsername,
    isValidUsername,
    getAllProfileRecords,
    getAllProfiles,
    getProfileById,
    getProfileByOwnerEmail,
    isUsernameTaken,
    canEditProfile,
    splitTechnologies,
    normalizePortfolio,
    getSeedPortfolios,
    getAllPortfolios,
    getPortfolioById,
    getPortfoliosByOwner,
    saveCustomPortfolios,
    createPortfolio,
    updatePortfolio,
    deletePortfolioRecord,
    canEditPortfolio,
    getBookmarkMap,
    getBookmarks,
    isBookmarked,
    toggleBookmark,
    pruneBookmarks,
    getBookmarkedPortfolios,
    migrateData,
    renderTopbar
  });
})();
