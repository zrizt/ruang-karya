(() => {
  const {
    STORAGE_KEYS,
    BUILTIN_DEMO_EMAILS,
    loadJson,
    saveJson,
    escapeHtml,
    safeImageUrl,
    avatarImage,
    copyText,
    showToast,
    getSession,
    getStoredUsers,
    saveStoredUsers,
    getAllProfiles,
    getProfileByOwnerEmail,
    getPortfoliosByOwner,
    deletePortfolioRecord,
    renderTopbar,
    getFollows,
    saveFollows,
    getActorId,
    countFollowers,
    getFollowingEntries,
    pruneFollows,
    initializeFollows
  } = window.RK;

  const accountGuestBox = document.querySelector("#account-guest-box");
  const accountForm = document.querySelector("#account-form");
  const passwordFieldWrap = document.querySelector("#password-field-wrap");
  const settingsIdentity = document.querySelector("#settings-identity");
  const portfolioList = document.querySelector("#portfolio-list");
  const adminProfileList = document.querySelector("#admin-profile-list");
  const portfolioDesc = document.querySelector("#portfolio-desc");
  const createPortfolioLink = document.querySelector("#create-portfolio-link");
  const settingsStats = document.querySelector("#settings-stats");
  const statProfiles = document.querySelector("#stat-profiles");
  const statPortfolios = document.querySelector("#stat-portfolios");
  const statFollowers = document.querySelector("#stat-followers");
  const statFollowing = document.querySelector("#stat-following");

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("id-ID", { year: "numeric", month: "short" });
  }

  function renderAccountSection() {
    const session = getSession();
    if (!session) {
      accountGuestBox.hidden = false;
      accountForm.hidden = true;
      return;
    }

    accountGuestBox.hidden = true;
    accountForm.hidden = false;
    accountForm.elements.displayName.value = session.name;
    accountForm.elements.accountEmail.value = session.email || "-";
    accountForm.elements.newPassword.value = "";
    passwordFieldWrap.hidden = BUILTIN_DEMO_EMAILS.has(session.email);
  }

  function renderIdentityCard(profile) {
    if (!profile) {
      settingsIdentity.innerHTML = `<p class="settings-empty">Anda belum memiliki identitas profil. Buat profil untuk mulai membagikan karya.</p>`;
      return;
    }
    settingsIdentity.innerHTML = `
      <div class="settings-identity-card">
        <img class="settings-identity-avatar" src="${avatarImage(profile)}" alt="Foto ${escapeHtml(profile.name)}">
        <div class="settings-identity-text">
          <p class="settings-identity-name">${escapeHtml(profile.name)}</p>
          <p class="settings-identity-meta">@${escapeHtml(profile.username || profile.id)} · ${escapeHtml(profile.category || "Komunitas")} · ${escapeHtml(profile.location || "")}</p>
        </div>
        <div class="portfolio-item-actions">
          <a class="admin-chip" href="profile.html?profile=${encodeURIComponent(profile.id)}">Lihat Profil</a>
          <a class="admin-chip active" href="index.html?edit=${encodeURIComponent(profile.id)}">Edit Profil</a>
          <button class="admin-chip" data-copy-id="${escapeHtml(profile.id)}" data-copy-name="${escapeHtml(profile.name)}" type="button">Salin Link</button>
        </div>
      </div>
    `;
  }

  function renderPortfolioItem(work) {
    const thumbUrl = safeImageUrl(work.thumbnail);
    const thumbMarkup = thumbUrl
      ? `<img class="portfolio-item-thumb" src="${escapeHtml(thumbUrl)}" alt="Thumbnail ${escapeHtml(work.title)}" loading="lazy">`
      : `<span class="portfolio-item-thumb portfolio-item-thumb-empty">${escapeHtml((work.title || "?").slice(0, 1).toUpperCase())}</span>`;
    return `
      <div class="portfolio-item">
        <div class="portfolio-item-info">
          ${thumbMarkup}
          <div>
            <p class="portfolio-item-title">${escapeHtml(work.title)}</p>
            <p class="portfolio-item-meta">${escapeHtml(work.category)} · ${escapeHtml(formatDate(work.publishedAt))}${(work.technologies || []).length ? ` · ${escapeHtml(work.technologies.slice(0, 3).join(", "))}` : ""}</p>
          </div>
        </div>
        <div class="portfolio-item-actions">
          <a class="admin-chip" href="portfolio.html?id=${encodeURIComponent(work.id)}">Lihat</a>
          <a class="admin-chip active" href="index.html?editPortfolio=${encodeURIComponent(work.id)}">Edit</a>
          <button class="admin-chip" data-copy-portfolio="${escapeHtml(work.id)}" data-copy-title="${escapeHtml(work.title)}" type="button">Salin Link</button>
          <button class="admin-chip danger" data-delete-portfolio="${escapeHtml(work.id)}" type="button">Hapus</button>
        </div>
      </div>
    `;
  }

  function renderAdminProfileList(allProfiles) {
    return `
      <p class="settings-subheading">SEMUA PROFIL (MODE ADMIN)</p>
      <div class="portfolio-list">
        ${allProfiles.map((profile) => `
          <div class="portfolio-item">
            <div class="portfolio-item-info">
              <img class="portfolio-item-avatar" src="${avatarImage(profile)}" alt="Avatar ${escapeHtml(profile.name)}">
              <div>
                <p class="portfolio-item-title">${escapeHtml(profile.name)}</p>
                <p class="portfolio-item-meta">${escapeHtml(profile.category)} · ${escapeHtml(profile.location)}</p>
              </div>
            </div>
            <div class="portfolio-item-actions">
              <a class="admin-chip" href="profile.html?profile=${encodeURIComponent(profile.id)}">Lihat</a>
              <a class="admin-chip active" href="index.html?edit=${encodeURIComponent(profile.id)}">Edit</a>
              <button class="admin-chip danger" data-delete-profile="${escapeHtml(profile.id)}" data-custom="${profile.isCustom}" type="button">Hapus</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderPortfolioSection() {
    const session = getSession();
    if (!session) {
      settingsStats.hidden = true;
      settingsIdentity.innerHTML = `<p class="settings-empty">Belum ada sesi aktif.</p>`;
      createPortfolioLink.href = "auth.html?mode=signin";
      createPortfolioLink.textContent = "Masuk untuk Membuat";
      portfolioDesc.textContent = "Masuk terlebih dahulu untuk mengelola profil dan portofolio pribadi Anda.";
      portfolioList.innerHTML = `<p class="settings-empty">Belum ada sesi aktif.</p>`;
      adminProfileList.hidden = true;
      adminProfileList.innerHTML = "";
      return;
    }

    const allProfiles = getAllProfiles();
    const ownedProfile = getProfileByOwnerEmail(session.email);
    const ownedPortfolios = ownedProfile ? getPortfoliosByOwner(ownedProfile.id) : [];

    if (ownedProfile) {
      createPortfolioLink.href = "index.html?addPortfolio=1";
      createPortfolioLink.textContent = "+ Tambah Portofolio";
    } else {
      createPortfolioLink.href = "index.html?create=1";
      createPortfolioLink.textContent = "+ Buat Profil Baru";
    }

    const actorId = getActorId(session);
    settingsStats.hidden = false;
    statProfiles.textContent = String(ownedProfile ? 1 : 0);
    statPortfolios.textContent = String(ownedPortfolios.length);
    statFollowers.textContent = String(ownedProfile ? countFollowers(ownedProfile.id) : 0);
    statFollowing.textContent = String(actorId ? getFollowingEntries(actorId).length : 0);

    portfolioDesc.textContent = session.isAdmin
      ? "Mode Admin aktif: Anda dapat mengelola profil dan portofolio mana saja dari direktori maupun halaman ini."
      : "Satu akun memiliki satu identitas. Kelola portofolio milik Anda di bawah ini.";

    renderIdentityCard(ownedProfile);

    if (!ownedProfile) {
      portfolioList.innerHTML = `<p class="settings-empty">Anda belum membuat identitas profil. Klik "+ Buat Profil Baru" untuk mulai membagikan karya.</p>`;
    } else if (ownedPortfolios.length === 0) {
      portfolioList.innerHTML = `<p class="settings-empty">Belum ada portofolio. Klik "+ Tambah Portofolio" untuk memublikasikan karya pertama Anda.</p>`;
    } else {
      portfolioList.innerHTML = ownedPortfolios.map(renderPortfolioItem).join("");
    }

    if (session.isAdmin) {
      adminProfileList.hidden = false;
      adminProfileList.innerHTML = renderAdminProfileList(allProfiles);
    } else {
      adminProfileList.hidden = true;
      adminProfileList.innerHTML = "";
    }
  }

  function renderAll() {
    renderTopbar({
      containerSelector: "#settings-topbar-right",
      showCreateButton: false,
      onSignOut: renderAll
    });
    renderAccountSection();
    renderPortfolioSection();
  }

  accountForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const session = getSession();
    if (!session) return;

    const newName = accountForm.elements.displayName.value.trim();
    const newPassword = accountForm.elements.newPassword.value;
    if (!newName) {
      showToast("Nama tampilan tidak boleh kosong.");
      return;
    }
    if (!BUILTIN_DEMO_EMAILS.has(session.email) && newPassword && newPassword.length < 8) {
      showToast("Kata sandi baru minimal 8 karakter.");
      return;
    }

    localStorage.setItem(STORAGE_KEYS.name, newName);

    if (!BUILTIN_DEMO_EMAILS.has(session.email)) {
      const users = getStoredUsers().map((user) => {
        if (user.email !== session.email) return user;
        return {
          ...user,
          name: newName,
          password: newPassword.length >= 8 ? newPassword : user.password
        };
      });
      saveStoredUsers(users);
    }

    accountForm.elements.newPassword.value = "";
    showToast("Pengaturan akun berhasil disimpan.");
    renderAll();
  });

  document.querySelector(".settings-stack").addEventListener("click", (event) => {
    const copyProfile = event.target.closest("[data-copy-id]");
    if (copyProfile) {
      const url = new URL("profile.html", window.location.href);
      url.searchParams.set("profile", copyProfile.dataset.copyId);
      copyText(url.toString(), `Tautan profil ${copyProfile.dataset.copyName} disalin.`);
      return;
    }

    const copyPortfolio = event.target.closest("[data-copy-portfolio]");
    if (copyPortfolio) {
      const url = new URL("portfolio.html", window.location.href);
      url.searchParams.set("id", copyPortfolio.dataset.copyPortfolio);
      copyText(url.toString(), `Tautan portofolio ${copyPortfolio.dataset.copyTitle} disalin.`);
      return;
    }

    const deletePortfolio = event.target.closest("[data-delete-portfolio]");
    if (deletePortfolio) {
      if (!window.confirm("Hapus portofolio ini? Tindakan ini tidak dapat dibatalkan.")) return;
      if (!deletePortfolioRecord(deletePortfolio.dataset.deletePortfolio)) {
        showToast("Gagal menghapus portofolio.");
        return;
      }
      showToast("Portofolio dihapus.");
      renderPortfolioSection();
      return;
    }

    const deleteProfile = event.target.closest("[data-delete-profile]");
    if (deleteProfile) {
      const id = deleteProfile.dataset.deleteProfile;
      if (!window.confirm("Hapus profil ini beserta portofolionya? Tindakan ini tidak dapat dibatalkan.")) {
        return;
      }
      getPortfoliosByOwner(id).forEach((work) => deletePortfolioRecord(work.id));
      if (deleteProfile.dataset.custom === "true") {
        const custom = loadJson(STORAGE_KEYS.custom, []).filter((item) => item.id !== id);
        saveJson(STORAGE_KEYS.custom, custom);
      } else {
        const deleted = loadJson(STORAGE_KEYS.deleted, []);
        if (!deleted.includes(id)) deleted.push(id);
        saveJson(STORAGE_KEYS.deleted, deleted);
      }
      pruneFollows(new Set(getAllProfiles().map((item) => item.id)));
      showToast("Profil dihapus dari direktori.");
      renderAll();
    }
  });

  document.querySelector("#export-data-btn").addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "RuangKarya",
      version: 2,
      savedProfiles: loadJson(STORAGE_KEYS.saved, []),
      customProfiles: loadJson(STORAGE_KEYS.custom, []),
      profileOverrides: loadJson(STORAGE_KEYS.overrides, {}),
      deletedProfiles: loadJson(STORAGE_KEYS.deleted, []),
      portfolios: loadJson(STORAGE_KEYS.portfolios, []),
      portfolioOverrides: loadJson(STORAGE_KEYS.portfolioOverrides, {}),
      deletedPortfolios: loadJson(STORAGE_KEYS.deletedPortfolios, []),
      bookmarks: loadJson(STORAGE_KEYS.bookmarks, {}),
      follows: getFollows()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "ruangkarya-backup.json";
    link.click();
    URL.revokeObjectURL(downloadUrl);
    showToast("Cadangan data berhasil diunduh.");
  });

  document.querySelector("#import-data-input").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || data.app !== "RuangKarya") {
        showToast("Format file cadangan tidak dikenali.");
        return;
      }
      if (Array.isArray(data.savedProfiles)) saveJson(STORAGE_KEYS.saved, data.savedProfiles);
      if (Array.isArray(data.customProfiles)) saveJson(STORAGE_KEYS.custom, data.customProfiles);
      if (data.profileOverrides && typeof data.profileOverrides === "object") {
        saveJson(STORAGE_KEYS.overrides, data.profileOverrides);
      }
      if (Array.isArray(data.deletedProfiles)) saveJson(STORAGE_KEYS.deleted, data.deletedProfiles);
      if (Array.isArray(data.portfolios)) saveJson(STORAGE_KEYS.portfolios, data.portfolios);
      if (data.portfolioOverrides && typeof data.portfolioOverrides === "object") {
        saveJson(STORAGE_KEYS.portfolioOverrides, data.portfolioOverrides);
      }
      if (Array.isArray(data.deletedPortfolios)) saveJson(STORAGE_KEYS.deletedPortfolios, data.deletedPortfolios);
      if (data.bookmarks && typeof data.bookmarks === "object" && !Array.isArray(data.bookmarks)) {
        saveJson(STORAGE_KEYS.bookmarks, data.bookmarks);
      }
      if (Array.isArray(data.follows)) saveFollows(data.follows);

      window.RK.migrateData();
      showToast("Data berhasil diimpor.");
      renderAll();
    } catch {
      showToast("File JSON tidak valid.");
    } finally {
      event.target.value = "";
    }
  });

  document.querySelector("#clear-saved-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.bookmarks);
    localStorage.removeItem(STORAGE_KEYS.saved);
    showToast("Daftar portofolio tersimpan dikosongkan.");
  });

  document.querySelector("#reset-all-btn").addEventListener("click", () => {
    if (!window.confirm("Kembalikan direktori ke data bawaan demo? Profil dan portofolio buatan user akan dihapus.")) {
      return;
    }
    [
      STORAGE_KEYS.custom,
      STORAGE_KEYS.overrides,
      STORAGE_KEYS.deleted,
      STORAGE_KEYS.follows,
      STORAGE_KEYS.portfolios,
      STORAGE_KEYS.portfolioOverrides,
      STORAGE_KEYS.deletedPortfolios,
      STORAGE_KEYS.bookmarks,
      STORAGE_KEYS.saved
    ].forEach((key) => localStorage.removeItem(key));
    initializeFollows();
    window.RK.migrateData();
    showToast("Direktori dikembalikan ke data bawaan demo.");
    renderAll();
  });

  renderAll();
  window.addEventListener("pageshow", renderAll);
})();
