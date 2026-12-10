(() => {
  const {
    STORAGE_KEYS,
    BUILTIN_DEMO_EMAILS,
    loadJson,
    saveJson,
    escapeHtml,
    avatarImage,
    copyText,
    showToast,
    getSession,
    getStoredUsers,
    saveStoredUsers,
    getAllProfiles,
    renderTopbar
  } = window.RK;

  const accountGuestBox = document.querySelector("#account-guest-box");
  const accountForm = document.querySelector("#account-form");
  const passwordFieldWrap = document.querySelector("#password-field-wrap");
  const portfolioList = document.querySelector("#portfolio-list");
  const portfolioDesc = document.querySelector("#portfolio-desc");
  const createPortfolioLink = document.querySelector("#create-portfolio-link");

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

  function renderPortfolioSection() {
    const session = getSession();
    if (!session) {
      createPortfolioLink.href = "auth.html?mode=signin";
      createPortfolioLink.textContent = "Masuk untuk Membuat";
      portfolioDesc.textContent = "Masuk terlebih dahulu untuk membuat dan mengedit portofolio pribadi Anda.";
      portfolioList.innerHTML = `<p class="settings-empty">Belum ada sesi aktif.</p>`;
      return;
    }

    createPortfolioLink.href = "index.html?create=1";
    createPortfolioLink.textContent = "+ Buat Profil Baru";

    const allProfiles = getAllProfiles();
    const ownedProfiles = session.isAdmin
      ? allProfiles
      : allProfiles.filter((item) => item.isCustom && item.ownerEmail === session.email);

    portfolioDesc.textContent = session.isAdmin
      ? "Mode Admin aktif: Anda dapat mengedit, membagikan, atau menghapus profil mana saja."
      : "Kelola profil dan karya yang Anda buat dengan akun ini.";

    if (ownedProfiles.length === 0) {
      portfolioList.innerHTML = `<p class="settings-empty">Anda belum menambahkan profil portofolio. Klik "+ Buat Profil Baru" untuk mulai.</p>`;
      return;
    }

    portfolioList.innerHTML = ownedProfiles.map((profile) => {
      const projectCount = (profile.projects || []).length;
      return `
        <div class="portfolio-item">
          <div class="portfolio-item-info">
            <img class="portfolio-item-avatar" src="${avatarImage(profile)}" alt="Avatar ${escapeHtml(profile.name)}">
            <div>
              <p class="portfolio-item-title">${escapeHtml(profile.name)}</p>
              <p class="portfolio-item-meta">${escapeHtml(profile.category)} · ${projectCount} karya · ${escapeHtml(profile.location)}</p>
            </div>
          </div>
          <div class="portfolio-item-actions">
            <a class="admin-chip" href="index.html?profile=${encodeURIComponent(profile.id)}">Lihat</a>
            <a class="admin-chip active" href="index.html?edit=${encodeURIComponent(profile.id)}">Edit</a>
            <button class="admin-chip" data-copy-id="${escapeHtml(profile.id)}" data-copy-name="${escapeHtml(profile.name)}" type="button">Salin Link</button>
            <button class="admin-chip danger" data-delete-id="${escapeHtml(profile.id)}" data-custom="${profile.isCustom}" type="button">Hapus</button>
          </div>
        </div>
      `;
    }).join("");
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

  portfolioList.addEventListener("click", (event) => {
    const copyBtn = event.target.closest("[data-copy-id]");
    if (copyBtn) {
      const url = new URL("index.html", window.location.href);
      url.searchParams.set("profile", copyBtn.dataset.copyId);
      copyText(url.toString(), `Tautan profil ${copyBtn.dataset.copyName} disalin.`);
      return;
    }

    const deleteBtn = event.target.closest("[data-delete-id]");
    if (deleteBtn) {
      const id = deleteBtn.dataset.deleteId;
      const isCustom = deleteBtn.dataset.custom === "true";
      if (isCustom) {
        const custom = loadJson(STORAGE_KEYS.custom, []).filter((item) => item.id !== id);
        saveJson(STORAGE_KEYS.custom, custom);
      } else {
        const deleted = loadJson(STORAGE_KEYS.deleted, []);
        if (!deleted.includes(id)) deleted.push(id);
        saveJson(STORAGE_KEYS.deleted, deleted);
      }
      const saved = loadJson(STORAGE_KEYS.saved, []).filter((savedId) => savedId !== id);
      saveJson(STORAGE_KEYS.saved, saved);
      showToast("Profil dihapus dari direktori.");
      renderPortfolioSection();
    }
  });

  document.querySelector("#export-data-btn").addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "RuangKarya",
      savedProfiles: loadJson(STORAGE_KEYS.saved, []),
      customProfiles: loadJson(STORAGE_KEYS.custom, []),
      profileOverrides: loadJson(STORAGE_KEYS.overrides, {}),
      deletedProfiles: loadJson(STORAGE_KEYS.deleted, [])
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

      showToast("Data berhasil diimpor.");
      renderPortfolioSection();
    } catch {
      showToast("File JSON tidak valid.");
    } finally {
      event.target.value = "";
    }
  });

  document.querySelector("#clear-saved-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.saved);
    showToast("Daftar profil tersimpan dikosongkan.");
  });

  document.querySelector("#reset-all-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.custom);
    localStorage.removeItem(STORAGE_KEYS.overrides);
    localStorage.removeItem(STORAGE_KEYS.deleted);
    showToast("Direktori dikembalikan ke data bawaan demo.");
    renderPortfolioSection();
  });

  renderAll();
  window.addEventListener("pageshow", renderAll);
})();
