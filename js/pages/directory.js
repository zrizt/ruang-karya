(() => {
  const {
    STORAGE_KEYS,
    CATEGORIES,
    AVAILABILITY_OPTIONS,
    COVER_PRESETS,
    AVATAR_PRESETS,
    loadJson,
    saveJson,
    escapeHtml,
    safeColor,
    safeUrl,
    safeImageUrl,
    avatarImage,
    coverStyle,
    compressImageFile,
    copyText,
    showToast,
    getSession,
    getAllProfiles,
    canEditProfile,
    renderTopbar
  } = window.RK;

  const grid = document.querySelector("#profile-grid");
  const searchInput = document.querySelector("#search-input");
  const searchClearBtn = document.querySelector("#search-clear");
  const availabilitySelect = document.querySelector("#availability-filter");
  const locationSelect = document.querySelector("#location-filter");
  const sortSelect = document.querySelector("#sort-select");
  const filterContainer = document.querySelector("#filters-list");
  const filtersPrevBtn = document.querySelector("#filters-prev");
  const filtersNextBtn = document.querySelector("#filters-next");
  const activeFiltersBar = document.querySelector("#active-filters");
  const emptyState = document.querySelector("#empty-state");
  const emptyTitle = document.querySelector("#empty-title");
  const emptyCopy = document.querySelector("#empty-copy");
  const dialog = document.querySelector("#profile-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  const lightboxDialog = document.querySelector("#lightbox-dialog");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxCaption = document.querySelector("#lightbox-caption");
  const submitDialog = document.querySelector("#submit-dialog");
  const submitForm = document.querySelector("#submit-form");
  const projectBuilder = document.querySelector("#project-builder");
  const addProjectBtn = document.querySelector("#add-project-btn");
  const livePreview = document.querySelector("#submit-live-preview");
  const avatarFileInput = document.querySelector("#avatar-file-input");
  const avatarResetBtn = document.querySelector("#avatar-reset-btn");
  const coverFileInput = document.querySelector("#cover-file-input");
  const coverResetBtn = document.querySelector("#cover-reset-btn");
  const adminBar = document.querySelector("#admin-bar");
  const adminSummary = document.querySelector("#admin-summary");

  let activeCategory = "Semua";
  let activeAvailability = "Semua";
  let activeLocation = "Semua";
  let activeSort = "featured";
  let selectedAvatar = AVATAR_PRESETS[0];
  let selectedCover = COVER_PRESETS[0];
  let uploadedAvatarData = "";
  let uploadedCoverData = "";
  let editingProfileId = null;

  const savedProfiles = new Set(loadJson(STORAGE_KEYS.saved, []));

  function extractCity(location) {
    return String(location || "").split(",")[0].trim();
  }

  function populateDynamicFilterOptions(allProfiles) {
    const previousLocation = activeLocation;
    const cities = [...new Set(allProfiles.map((p) => extractCity(p.location)).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "id"));

    locationSelect.innerHTML = `<option value="Semua">Semua Lokasi</option>` +
      cities.map((city) => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join("");

    if (cities.includes(previousLocation)) {
      locationSelect.value = previousLocation;
    } else {
      activeLocation = "Semua";
      locationSelect.value = "Semua";
    }
  }

  function updateFilterScrollButtons() {
    if (!filtersPrevBtn || !filtersNextBtn) return;
    const maxScroll = Math.max(0, filterContainer.scrollWidth - filterContainer.clientWidth);
    const hasOverflow = maxScroll > 4;
    filtersPrevBtn.hidden = !hasOverflow;
    filtersNextBtn.hidden = !hasOverflow;
    filtersPrevBtn.disabled = filterContainer.scrollLeft <= 2;
    filtersNextBtn.disabled = filterContainer.scrollLeft >= maxScroll - 2;
  }

  function initFilterControls() {
    filterContainer.insertAdjacentHTML("beforeend", CATEGORIES.map((category) =>
      `<button class="filter-chip" data-filter="${escapeHtml(category)}" aria-pressed="false">${escapeHtml(category)}</button>`
    ).join(""));

    availabilitySelect.innerHTML = `<option value="Semua">Semua Status</option>` +
      AVAILABILITY_OPTIONS.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("");

    window.requestAnimationFrame(updateFilterScrollButtons);
  }

  function setCategoryFilter(categoryName) {
    activeCategory = categoryName;
    document.querySelectorAll(".filter-chip").forEach((button) => {
      const selected = button.dataset.filter === activeCategory;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      if (selected) {
        button.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
      }
    });
    renderProfiles();
    window.requestAnimationFrame(updateFilterScrollButtons);
  }

  function resetAllFilters() {
    searchInput.value = "";
    activeAvailability = "Semua";
    activeLocation = "Semua";
    activeSort = "featured";
    availabilitySelect.value = "Semua";
    locationSelect.value = "Semua";
    sortSelect.value = "featured";
    setCategoryFilter("Semua");
  }

  function getVisibleProfiles(allProfiles) {
    const query = searchInput.value.trim().toLocaleLowerCase("id");
    const filtered = allProfiles.filter((profile) => {
      const projectText = (profile.projects || [])
        .map((p) => `${p.title} ${p.summary} ${p.stack || ""}`)
        .join(" ");
      const searchable = [
        profile.name,
        profile.location,
        profile.role,
        profile.category,
        profile.availability || "",
        ...profile.tags,
        projectText
      ].join(" ").toLocaleLowerCase("id");

      const matchesQuery = !query || searchable.includes(query);
      const matchesCategory = activeCategory === "Semua"
        || (activeCategory === "Tersimpan" && savedProfiles.has(profile.id))
        || profile.category === activeCategory;
      const matchesAvailability = activeAvailability === "Semua" || profile.availability === activeAvailability;
      const matchesLocation = activeLocation === "Semua" || extractCity(profile.location) === activeLocation;

      return matchesQuery && matchesCategory && matchesAvailability && matchesLocation;
    });

    return filtered.sort((first, second) => {
      if (activeSort === "name") return first.name.localeCompare(second.name, "id");
      if (activeSort === "projects") {
        const diff = (second.projects || []).length - (first.projects || []).length;
        return diff !== 0 ? diff : first.name.localeCompare(second.name, "id");
      }
      if (activeSort === "newest") {
        const customDiff = Number(second.isCustom) - Number(first.isCustom);
        return customDiff !== 0 ? customDiff : second.id.localeCompare(first.id);
      }
      const featuredDiff = Number(second.featured) - Number(first.featured);
      return featuredDiff !== 0 ? featuredDiff : first.name.localeCompare(second.name, "id");
    });
  }

  function renderActiveFiltersBar() {
    const chips = [];
    const query = searchInput.value.trim();
    if (query) chips.push({ key: "query", label: `Cari: "${query}"` });
    if (activeCategory !== "Semua") chips.push({ key: "category", label: `Bidang: ${activeCategory}` });
    if (activeAvailability !== "Semua") chips.push({ key: "availability", label: `Status: ${activeAvailability}` });
    if (activeLocation !== "Semua") chips.push({ key: "location", label: `Lokasi: ${activeLocation}` });

    if (chips.length === 0) {
      activeFiltersBar.hidden = true;
      activeFiltersBar.innerHTML = "";
      return;
    }

    activeFiltersBar.hidden = false;
    activeFiltersBar.innerHTML = `
      <span class="active-filters-label">FILTER AKTIF:</span>
      ${chips.map((chip) => `<button class="active-filter-chip" data-clear-filter="${chip.key}" type="button">${escapeHtml(chip.label)} ×</button>`).join("")}
      <button class="reset-filters-btn" id="clear-all-filters-inline" type="button">Reset Semua</button>
    `;
  }

  function renderProfileCardHtml(profile, index, isAdmin, isPreview = false) {
    const isSaved = !isPreview && savedProfiles.has(profile.id);
    const verifiedBadge = profile.verified ? `<span class="verified" title="Profil terverifikasi">✓</span>` : "";
    const featuredPill = profile.featured ? `<span class="cover-featured">PILIHAN</span>` : "";
    const hasCoverImg = Boolean(safeImageUrl(profile.coverUrl));
    const projectCount = (profile.projects || []).length;
    const footerMeta = projectCount > 0 ? `${projectCount} karya · ${profile.connections || "Baru"}` : (profile.connections || "Baru");

    const bookmarkBtn = isPreview ? "" : `
      <button class="bookmark-button${isSaved ? " saved" : ""}" data-save="${escapeHtml(profile.id)}" aria-label="${isSaved ? "Hapus " : "Simpan "}${escapeHtml(profile.name)}" aria-pressed="${isSaved}" type="button">${isSaved ? "♥" : "♡"}</button>
    `;
    const shareBtn = isPreview
      ? `<span class="share-profile">Bagikan ↗</span>`
      : `<button class="share-profile" data-share="${escapeHtml(profile.id)}" type="button" aria-label="Bagikan profil ${escapeHtml(profile.name)}">Bagikan <span aria-hidden="true">↗</span></button>`;

    const adminControls = isAdmin && !isPreview ? `
      <div class="card-admin-actions">
        <button class="admin-chip${profile.verified ? " active" : ""}" data-admin="verify" data-id="${escapeHtml(profile.id)}" type="button">${profile.verified ? "✓ Terverifikasi" : "Verifikasi"}</button>
        <button class="admin-chip${profile.featured ? " active" : ""}" data-admin="feature" data-id="${escapeHtml(profile.id)}" type="button">${profile.featured ? "★ Pilihan" : "Jadikan Pilihan"}</button>
        <button class="admin-chip" data-admin="edit" data-id="${escapeHtml(profile.id)}" type="button">Edit</button>
        <button class="admin-chip danger" data-admin="delete" data-id="${escapeHtml(profile.id)}" type="button">Hapus</button>
      </div>` : "";

    return `
      <article class="profile-card" ${isPreview ? "" : `data-card-id="${escapeHtml(profile.id)}" tabindex="0" aria-label="Lihat profil ${escapeHtml(profile.name)}"`} style="${coverStyle(profile)};animation-delay:${Math.min(index, 11) * 45}ms">
        <div class="card-cover${hasCoverImg ? " has-cover-image" : ""}">
          <span class="cover-number">${String(index + 1).padStart(2, "0")}</span>
          ${featuredPill}
          ${bookmarkBtn}
        </div>
        <div class="card-body">
          <img class="avatar" src="${avatarImage(profile)}" alt="Foto profil ${escapeHtml(profile.name)}" loading="lazy">
          <div class="card-heading"><h3 class="card-name">${escapeHtml(profile.name)}${verifiedBadge}</h3></div>
          <p class="card-location">${escapeHtml(profile.location)}</p>
          ${profile.availability ? `<span class="card-availability">${escapeHtml(profile.availability)}</span>` : ""}
          <p class="card-role">${escapeHtml(profile.role)}</p>
          <div class="card-tags">${(profile.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
          <div class="card-footer">
            <span class="connection">${escapeHtml(footerMeta)}</span>
            ${shareBtn}
          </div>
          ${adminControls}
        </div>
      </article>
    `;
  }

  function renderProfiles() {
    const session = getSession();
    const isAdmin = Boolean(session?.isAdmin);
    const allProfiles = getAllProfiles();
    populateDynamicFilterOptions(allProfiles);
    const visibleProfiles = getVisibleProfiles(allProfiles);

    searchClearBtn.hidden = searchInput.value.trim().length === 0;
    renderActiveFiltersBar();

    grid.innerHTML = visibleProfiles.map((profile, index) => renderProfileCardHtml(profile, index, isAdmin, false)).join("");

    const visibleCount = visibleProfiles.length;
    const totalCount = allProfiles.length;
    document.querySelector("#result-count").textContent = `${visibleCount} ditemukan`;
    document.querySelector("#member-count").textContent = String(totalCount).padStart(2, "0");
    document.querySelector("#hero-total").textContent = `01 / ${String(totalCount).padStart(2, "0")}`;
    document.querySelector("#saved-filter").textContent = `Tersimpan (${savedProfiles.size})`;
    document.querySelector(".directory-footer span:first-child").innerHTML =
      `MENAMPILKAN <strong id="footer-count">${String(visibleCount).padStart(2, "0")}</strong> DARI ${totalCount} PROFIL`;

    emptyState.hidden = visibleCount > 0;
    grid.hidden = visibleCount === 0;

    if (visibleCount === 0) {
      if (activeCategory === "Tersimpan" && savedProfiles.size === 0) {
        emptyTitle.textContent = "Belum ada profil tersimpan.";
        emptyCopy.textContent = "Klik ikon hati (♡) pada kartu kreator untuk menyimpannya ke daftar ini.";
      } else {
        emptyTitle.textContent = "Belum ada yang cocok.";
        emptyCopy.textContent = searchInput.value.trim()
          ? `Tidak ditemukan hasil untuk "${searchInput.value.trim()}". Coba ubah kata kunci atau reset filter.`
          : "Coba ubah kombinasi filter status, lokasi, atau bidang.";
      }
    }

    if (isAdmin) {
      const verifiedCount = allProfiles.filter((item) => item.verified).length;
      const featuredCount = allProfiles.filter((item) => item.featured).length;
      adminSummary.textContent = `${totalCount} profil aktif · ${verifiedCount} terverifikasi · ${featuredCount} pilihan.`;
    }
  }

  function getProfileShareUrl(profileId) {
    const url = new URL(window.location.href);
    url.search = `?profile=${encodeURIComponent(profileId)}`;
    url.hash = "";
    return url.toString();
  }

  async function shareProfile(profileId) {
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile) return;

    const shareUrl = getProfileShareUrl(profile.id);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.name} — RuangKarya`,
          text: profile.role,
          url: shareUrl
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    await copyText(shareUrl, `Tautan profil ${profile.name} disalin ke clipboard.`);
  }

  function toggleBookmark(profileId) {
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile) return false;
    if (savedProfiles.has(profile.id)) {
      savedProfiles.delete(profile.id);
      showToast(`${profile.name} dihapus dari profil tersimpan.`);
    } else {
      savedProfiles.add(profile.id);
      showToast(`${profile.name} disimpan untuk nanti.`);
    }
    saveJson(STORAGE_KEYS.saved, [...savedProfiles]);
    renderProfiles();
    return savedProfiles.has(profile.id);
  }

  function handleAdminAction(action, profileId) {
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile) return;

    if (action === "edit") {
      openEditModal(profileId);
      return;
    }

    if (action === "verify" || action === "feature") {
      const field = action === "verify" ? "verified" : "featured";
      const overrides = loadJson(STORAGE_KEYS.overrides, {});
      overrides[profileId] = {
        ...(overrides[profileId] || {}),
        [field]: !profile[field]
      };
      saveJson(STORAGE_KEYS.overrides, overrides);
      showToast(`${profile.name} diperbarui.`);
      renderProfiles();
      return;
    }

    if (action === "delete") {
      if (profile.isCustom) {
        const custom = loadJson(STORAGE_KEYS.custom, []).filter((item) => item.id !== profileId);
        saveJson(STORAGE_KEYS.custom, custom);
      } else {
        const deleted = loadJson(STORAGE_KEYS.deleted, []);
        if (!deleted.includes(profileId)) deleted.push(profileId);
        saveJson(STORAGE_KEYS.deleted, deleted);
      }
      savedProfiles.delete(profileId);
      saveJson(STORAGE_KEYS.saved, [...savedProfiles]);
      showToast(`${profile.name} dihapus dari direktori.`);
      renderProfiles();
    }
  }

  function renderLinkPills(links = {}) {
    const labelMap = {
      website: "Website",
      github: "GitHub",
      linkedin: "LinkedIn",
      social: "Portofolio / Sosial"
    };
    const entries = Object.entries(links)
      .map(([key, url]) => [key, safeUrl(url)])
      .filter(([, url]) => Boolean(url));

    if (entries.length === 0) return "";
    return `
      <p class="dialog-section-title">TAUTAN</p>
      <div class="dialog-links">
        ${entries.map(([key, url]) => `<a class="link-pill" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labelMap[key] || "Tautan")} ↗</a>`).join("")}
      </div>
    `;
  }

  function renderProjectsSection(projects = []) {
    if (!projects || projects.length === 0) return "";
    return `
      <p class="dialog-section-title">KARYA PILIHAN</p>
      <div class="dialog-projects">
        ${projects.map((project) => {
          const projectUrl = safeUrl(project.url);
          const thumbUrl = safeImageUrl(project.image);
          const linkMarkup = projectUrl
            ? `<a class="project-card-link" href="${escapeHtml(projectUrl)}" target="_blank" rel="noopener noreferrer">Lihat karya ↗</a>`
            : "";
          const stackMarkup = project.stack
            ? `<p class="project-card-stack">${escapeHtml(project.stack)}</p>`
            : "";
          const bodyMarkup = `
            <div>
              <div class="project-card-head">
                <h3 class="project-card-title">${escapeHtml(project.title)}</h3>
                ${project.year ? `<span class="project-card-year">${escapeHtml(project.year)}</span>` : ""}
              </div>
              <p class="project-card-summary">${escapeHtml(project.summary)}</p>
              ${stackMarkup}
              ${linkMarkup}
            </div>
          `;

          if (!thumbUrl) {
            return `<article class="project-card">${bodyMarkup}</article>`;
          }

          return `
            <article class="project-card project-card-grid">
              <button class="project-thumb-btn" type="button" data-preview-src="${escapeHtml(thumbUrl)}" data-preview-title="${escapeHtml(project.title)}" aria-label="Perbesar screenshot ${escapeHtml(project.title)}">
                <img class="project-thumb" src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(project.title)}" loading="lazy">
              </button>
              ${bodyMarkup}
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function updateProfileQueryParam(profileId) {
    const url = new URL(window.location.href);
    if (profileId) {
      url.searchParams.set("profile", profileId);
    } else {
      url.searchParams.delete("profile");
    }
    url.searchParams.delete("edit");
    url.searchParams.delete("create");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  function openLightbox(src, caption) {
    const validSrc = safeImageUrl(src);
    if (!validSrc) return;
    lightboxImg.src = validSrc;
    lightboxImg.alt = caption || "Pratinjau karya";
    lightboxCaption.textContent = caption || "";
    lightboxDialog.showModal();
  }

  function openProfile(profileId, updateUrl = true) {
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile) return;

    const session = getSession();
    const isSaved = savedProfiles.has(profile.id);
    const verifiedBadge = profile.verified ? ` <span class="verified" title="Profil terverifikasi">✓</span>` : "";
    const availabilityMarkup = profile.availability
      ? `<span class="dialog-availability">${escapeHtml(profile.availability)}</span>`
      : "";
    const contactEmail = profile.email || "halo@ruangkarya.id";
    const editButtonMarkup = canEditProfile(profile, session)
      ? `<button class="button button-outline" id="dialog-edit-btn" type="button">Edit Profil</button>`
      : "";

    dialogContent.innerHTML = `
      <div class="dialog-cover" style="${coverStyle(profile)}"></div>
      <div class="dialog-body">
        <img class="dialog-avatar" src="${avatarImage(profile)}" alt="Foto profil ${escapeHtml(profile.name)}">
        <h2 id="dialog-name">${escapeHtml(profile.name)}${verifiedBadge}</h2>
        <p class="dialog-meta">${escapeHtml(profile.role)}<br>${escapeHtml(profile.location)} · ${escapeHtml(profile.category)}</p>
        ${availabilityMarkup}
        <p class="dialog-bio">${escapeHtml(profile.bio)}</p>
        <p class="dialog-section-title">BIDANG &amp; KEAHLIAN</p>
        <div class="dialog-tags">${(profile.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
        ${renderProjectsSection(profile.projects)}
        ${renderLinkPills(profile.links)}
        <div class="dialog-actions">
          <a class="button button-dark" href="mailto:${encodeURIComponent(contactEmail)}?subject=Terhubung%20dengan%20${encodeURIComponent(profile.name)}">Terhubung <span aria-hidden="true">↗</span></a>
          <button class="button button-outline" id="dialog-copy-email" type="button">Salin Email</button>
          <button class="button button-outline" id="dialog-share-btn" type="button">Bagikan ↗</button>
          <button class="button button-outline" id="dialog-print-btn" type="button">Cetak / PDF</button>
          <button class="button button-outline" id="dialog-save-btn" type="button">${isSaved ? "♥ Tersimpan" : "♡ Simpan"}</button>
          ${editButtonMarkup}
        </div>
      </div>
    `;

    dialogContent.querySelectorAll("[data-preview-src]").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn.dataset.previewSrc, btn.dataset.previewTitle));
    });
    dialogContent.querySelector("#dialog-copy-email").addEventListener("click", () => {
      copyText(contactEmail, `Email ${contactEmail} disalin.`);
    });
    dialogContent.querySelector("#dialog-share-btn").addEventListener("click", () => {
      shareProfile(profile.id);
    });
    dialogContent.querySelector("#dialog-print-btn").addEventListener("click", () => {
      window.print();
    });
    dialogContent.querySelector("#dialog-save-btn").addEventListener("click", (event) => {
      const savedNow = toggleBookmark(profile.id);
      event.currentTarget.textContent = savedNow ? "♥ Tersimpan" : "♡ Simpan";
    });

    const editBtn = dialogContent.querySelector("#dialog-edit-btn");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        dialog.close();
        openEditModal(profile.id);
      });
    }

    if (updateUrl) updateProfileQueryParam(profile.id);
    if (!dialog.open) dialog.showModal();
  }

  function addProjectInputRow(project = {}) {
    const currentRows = projectBuilder.querySelectorAll(".project-input-card").length;
    if (currentRows >= 3) return;

    const card = document.createElement("div");
    card.className = "project-input-card";
    card.innerHTML = `
      <div class="project-input-top">
        <span>Karya #${currentRows + 1}</span>
        <button class="project-remove-btn" type="button">Hapus</button>
      </div>
      <div class="submit-row">
        <input name="project-title" type="text" maxlength="70" placeholder="Judul karya" value="${escapeHtml(project.title || "")}">
        <input name="project-year" type="text" maxlength="30" placeholder="cth. 2026 · UI/UX" value="${escapeHtml(project.year || "")}">
      </div>
      <input name="project-stack" type="text" maxlength="60" placeholder="Peran / tools (cth. Figma · HTML · CSS)" value="${escapeHtml(project.stack || "")}">
      <input name="project-summary" type="text" maxlength="160" placeholder="Ringkasan singkat karya..." value="${escapeHtml(project.summary || "")}">
      <div class="upload-inline">
        <label class="button button-outline button-small file-upload-label">
          Unggah Screenshot
          <input class="project-file-input" type="file" accept="image/*">
        </label>
        <input name="project-image" type="text" maxlength="200000" placeholder="Atau URL screenshot (https://... atau assets/...)" value="${escapeHtml(project.image || "")}">
      </div>
      <input name="project-url" type="url" maxlength="150" placeholder="Tautan demo/repo (opsional, https://...)" value="${escapeHtml(project.url || "")}">
    `;

    const fileInput = card.querySelector(".project-file-input");
    const imageField = card.querySelector('[name="project-image"]');
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        imageField.value = await compressImageFile(file, 720, 0.8);
        showToast("Screenshot karya siap disimpan.");
        renderLivePreview();
      } catch (err) {
        showToast(err.message || "Gagal memproses screenshot.");
      } finally {
        fileInput.value = "";
      }
    });

    card.querySelector(".project-remove-btn").addEventListener("click", () => {
      card.remove();
      refreshProjectBuilderLabels();
      renderLivePreview();
    });
    card.addEventListener("input", renderLivePreview);
    projectBuilder.appendChild(card);
    refreshProjectBuilderLabels();
  }

  function refreshProjectBuilderLabels() {
    const cards = [...projectBuilder.querySelectorAll(".project-input-card")];
    cards.forEach((card, index) => {
      card.querySelector(".project-input-top span").textContent = `Karya #${index + 1}`;
    });
    addProjectBtn.disabled = cards.length >= 3;
  }

  function selectSwatch(container, selector, attr, value) {
    container.querySelectorAll(selector).forEach((el) => {
      const active = el.dataset[attr] === value;
      el.classList.toggle("selected", active);
      el.setAttribute("aria-checked", String(active));
    });
  }

  function buildFormDraftProfile() {
    const formData = new FormData(submitForm);
    const rawTags = String(formData.get("tags") || "");
    const tags = rawTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 4);

    return {
      id: "preview",
      name: String(formData.get("name") || "").trim() || "Nama Lengkapmu",
      location: String(formData.get("location") || "").trim() || "Kota, Indonesia",
      availability: String(formData.get("availability") || AVAILABILITY_OPTIONS[0]),
      role: String(formData.get("role") || "").trim() || "Peran singkat atau fokus karyamu akan tampil di sini.",
      tags: tags.length > 0 ? tags : ["Keahlian 1", "Keahlian 2"],
      avatar: selectedAvatar,
      avatarUrl: uploadedAvatarData || safeImageUrl(formData.get("avatarUrl")),
      cover: selectedCover,
      coverUrl: uploadedCoverData || safeImageUrl(formData.get("coverUrl")),
      connections: "Baru bergabung",
      featured: false,
      verified: false,
      projects: collectProjectsFromForm()
    };
  }

  function renderLivePreview() {
    if (!livePreview) return;
    avatarResetBtn.hidden = !(uploadedAvatarData || submitForm.elements.avatarUrl.value.trim());
    coverResetBtn.hidden = !(uploadedCoverData || submitForm.elements.coverUrl.value.trim());
    livePreview.innerHTML = renderProfileCardHtml(buildFormDraftProfile(), 0, false, true);
  }

  function openCreateModal() {
    const session = getSession();
    if (!session) {
      window.location.href = "auth.html?mode=signin";
      return;
    }

    editingProfileId = null;
    uploadedAvatarData = "";
    uploadedCoverData = "";
    submitForm.reset();
    projectBuilder.innerHTML = "";
    addProjectInputRow();

    document.querySelector("#submit-dialog-eyebrow").textContent = "BAGIKAN KARYA";
    document.querySelector("#submit-dialog-title").textContent = "Tambahkan profil ke direktori.";
    document.querySelector("#submit-form-btn").textContent = "Tambahkan ke Direktori";

    const isGenericDemoName = session.name === "Demo Pengguna" || session.name === "RuangKarya Admin";
    submitForm.elements.name.value = isGenericDemoName ? "" : session.name;
    submitForm.elements.email.value = session.email || "";

    selectedAvatar = AVATAR_PRESETS[0];
    selectedCover = COVER_PRESETS[0];
    selectSwatch(document.querySelector("#avatar-swatches"), ".emoji-option", "avatar", selectedAvatar);
    selectSwatch(document.querySelector("#cover-swatches"), ".color-option", "cover", selectedCover);

    renderLivePreview();
    submitDialog.showModal();
  }

  function openEditModal(profileId) {
    const session = getSession();
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile || !canEditProfile(profile, session)) {
      showToast("Anda tidak memiliki akses untuk mengedit profil ini.");
      return;
    }

    editingProfileId = profile.id;
    submitForm.reset();
    projectBuilder.innerHTML = "";

    document.querySelector("#submit-dialog-eyebrow").textContent = "EDIT PORTOFOLIO";
    document.querySelector("#submit-dialog-title").textContent = "Perbarui profil & karya.";
    document.querySelector("#submit-form-btn").textContent = "Simpan Perubahan";

    submitForm.elements.name.value = profile.name || "";
    submitForm.elements.location.value = profile.location || "";
    submitForm.elements.category.value = profile.category || CATEGORIES[0];
    submitForm.elements.availability.value = profile.availability || AVAILABILITY_OPTIONS[0];
    submitForm.elements.tags.value = (profile.tags || []).join(", ");
    submitForm.elements.email.value = profile.email || "";
    submitForm.elements.role.value = profile.role || "";
    submitForm.elements.bio.value = profile.bio || "";
    submitForm.elements.website.value = profile.links?.website || "";
    submitForm.elements.social.value = profile.links?.github || profile.links?.linkedin || profile.links?.social || "";

    const existingAvatarUrl = profile.avatarUrl || "";
    if (existingAvatarUrl.startsWith("data:")) {
      uploadedAvatarData = existingAvatarUrl;
      submitForm.elements.avatarUrl.value = "";
    } else {
      uploadedAvatarData = "";
      submitForm.elements.avatarUrl.value = existingAvatarUrl;
    }

    const existingCoverUrl = profile.coverUrl || "";
    if (existingCoverUrl.startsWith("data:")) {
      uploadedCoverData = existingCoverUrl;
      submitForm.elements.coverUrl.value = "";
    } else {
      uploadedCoverData = "";
      submitForm.elements.coverUrl.value = existingCoverUrl;
    }

    (profile.projects || []).slice(0, 3).forEach((proj) => addProjectInputRow(proj));
    if ((profile.projects || []).length === 0) addProjectInputRow();

    selectedAvatar = profile.avatar || AVATAR_PRESETS[0];
    selectedCover = safeColor(profile.cover);
    selectSwatch(document.querySelector("#avatar-swatches"), ".emoji-option", "avatar", selectedAvatar);
    selectSwatch(document.querySelector("#cover-swatches"), ".color-option", "cover", selectedCover);

    renderLivePreview();
    submitDialog.showModal();
  }

  function renderSessionUI() {
    const session = renderTopbar({
      showCreateButton: true,
      onCreateClick: openCreateModal,
      onSignOut: renderSessionUI
    });
    const closingCta = document.querySelector("#closing-cta");

    if (!session) {
      adminBar.hidden = true;
      closingCta.href = "auth.html?mode=signup";
      closingCta.innerHTML = `Buat akun <span aria-hidden="true">↗</span>`;
      closingCta.onclick = null;
      renderProfiles();
      return;
    }

    adminBar.hidden = !session.isAdmin;
    closingCta.href = "#submit-dialog";
    closingCta.innerHTML = `Bagikan karyamu <span aria-hidden="true">↗</span>`;
    closingCta.onclick = (event) => {
      event.preventDefault();
      openCreateModal();
    };

    renderProfiles();
  }

  function collectProjectsFromForm() {
    const cards = [...projectBuilder.querySelectorAll(".project-input-card")];
    return cards.map((card) => ({
      title: card.querySelector('[name="project-title"]').value.trim(),
      year: card.querySelector('[name="project-year"]').value.trim(),
      stack: card.querySelector('[name="project-stack"]').value.trim(),
      summary: card.querySelector('[name="project-summary"]').value.trim(),
      image: safeImageUrl(card.querySelector('[name="project-image"]').value),
      url: safeUrl(card.querySelector('[name="project-url"]').value)
    })).filter((project) => project.title && project.summary);
  }

  function initSubmitDialog() {
    document.querySelector("#submit-category").innerHTML = CATEGORIES
      .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
      .join("");
    document.querySelector("#submit-availability").innerHTML = AVAILABILITY_OPTIONS
      .map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`)
      .join("");

    const avatarBox = document.querySelector("#avatar-swatches");
    avatarBox.innerHTML = AVATAR_PRESETS.map((emoji, idx) =>
      `<button class="emoji-option${idx === 0 ? " selected" : ""}" type="button" data-avatar="${escapeHtml(emoji)}" role="radio" aria-checked="${idx === 0}">${emoji}</button>`
    ).join("");

    const coverBox = document.querySelector("#cover-swatches");
    coverBox.innerHTML = COVER_PRESETS.map((color, idx) =>
      `<button class="color-option${idx === 0 ? " selected" : ""}" type="button" data-cover="${color}" style="background:${color}" role="radio" aria-label="Warna ${idx + 1}" aria-checked="${idx === 0}"></button>`
    ).join("");

    avatarBox.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-avatar]");
      if (!btn) return;
      selectedAvatar = btn.dataset.avatar;
      uploadedAvatarData = "";
      submitForm.elements.avatarUrl.value = "";
      selectSwatch(avatarBox, ".emoji-option", "avatar", selectedAvatar);
      renderLivePreview();
    });

    coverBox.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-cover]");
      if (!btn) return;
      selectedCover = btn.dataset.cover;
      selectSwatch(coverBox, ".color-option", "cover", selectedCover);
      renderLivePreview();
    });

    avatarFileInput.addEventListener("change", async () => {
      const file = avatarFileInput.files?.[0];
      if (!file) return;
      try {
        uploadedAvatarData = await compressImageFile(file, 256, 0.84);
        submitForm.elements.avatarUrl.value = "";
        showToast("Foto profil diunggah.");
        renderLivePreview();
      } catch (err) {
        showToast(err.message || "Gagal mengunggah foto.");
      } finally {
        avatarFileInput.value = "";
      }
    });

    avatarResetBtn.addEventListener("click", () => {
      uploadedAvatarData = "";
      submitForm.elements.avatarUrl.value = "";
      renderLivePreview();
    });

    coverFileInput.addEventListener("change", async () => {
      const file = coverFileInput.files?.[0];
      if (!file) return;
      try {
        uploadedCoverData = await compressImageFile(file, 720, 0.8);
        submitForm.elements.coverUrl.value = "";
        showToast("Gambar sampul diunggah.");
        renderLivePreview();
      } catch (err) {
        showToast(err.message || "Gagal mengunggah sampul.");
      } finally {
        coverFileInput.value = "";
      }
    });

    coverResetBtn.addEventListener("click", () => {
      uploadedCoverData = "";
      submitForm.elements.coverUrl.value = "";
      renderLivePreview();
    });

    submitForm.addEventListener("input", renderLivePreview);
    submitForm.addEventListener("change", renderLivePreview);
    addProjectBtn.addEventListener("click", () => {
      addProjectInputRow();
      renderLivePreview();
    });

    submitForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const session = getSession();
      const formData = new FormData(submitForm);
      const name = String(formData.get("name") || "").trim();
      const location = String(formData.get("location") || "").trim();
      const category = String(formData.get("category") || CATEGORIES[0]);
      const availability = String(formData.get("availability") || AVAILABILITY_OPTIONS[0]);
      const email = String(formData.get("email") || "").trim();
      const role = String(formData.get("role") || "").trim();
      const bio = String(formData.get("bio") || "").trim();
      const rawTags = String(formData.get("tags") || "");
      const tags = rawTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 4);
      const website = safeUrl(formData.get("website"));
      const social = safeUrl(formData.get("social"));
      const avatarUrl = uploadedAvatarData || safeImageUrl(formData.get("avatarUrl"));
      const coverUrl = uploadedCoverData || safeImageUrl(formData.get("coverUrl"));
      const projects = collectProjectsFromForm();

      if (!name || !location || !role || !bio || tags.length === 0) {
        showToast("Mohon lengkapi semua kolom profil utama.");
        return;
      }

      const links = {};
      if (website) links.website = website;
      if (social) links.social = social;

      const payload = {
        name,
        location,
        category,
        availability,
        email: email || session?.email || "halo@ruangkarya.id",
        role,
        bio,
        tags,
        avatar: selectedAvatar,
        avatarUrl,
        cover: selectedCover,
        coverUrl,
        links,
        projects
      };

      if (editingProfileId) {
        const target = getAllProfiles().find((item) => item.id === editingProfileId);
        if (target?.isCustom) {
          const custom = loadJson(STORAGE_KEYS.custom, []).map((item) =>
            item.id === editingProfileId ? { ...item, ...payload } : item
          );
          if (!saveJson(STORAGE_KEYS.custom, custom)) return;
        } else {
          const overrides = loadJson(STORAGE_KEYS.overrides, {});
          overrides[editingProfileId] = { ...(overrides[editingProfileId] || {}), ...payload };
          if (!saveJson(STORAGE_KEYS.overrides, overrides)) return;
        }
        editingProfileId = null;
        submitDialog.close();
        renderProfiles();
        showToast(`Profil ${name} diperbarui.`);
        return;
      }

      const newProfile = {
        id: `custom-${Date.now()}`,
        ...payload,
        connections: "Baru bergabung",
        featured: false,
        verified: false,
        ownerEmail: session?.email || ""
      };

      const custom = loadJson(STORAGE_KEYS.custom, []);
      custom.unshift(newProfile);
      if (!saveJson(STORAGE_KEYS.custom, custom)) return;

      submitForm.reset();
      submitDialog.close();
      setCategoryFilter("Semua");
      showToast(`${name} ditambahkan ke direktori.`);
    });

    document.querySelector("#submit-close").addEventListener("click", () => submitDialog.close());
    submitDialog.addEventListener("click", (event) => {
      if (event.target === submitDialog) submitDialog.close();
    });
  }

  function initNavigationHighlight() {
    const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
    const updateNav = (hash) => {
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === hash));
    };

    navLinks.forEach((link) => {
      link.addEventListener("click", () => updateNav(link.getAttribute("href")));
    });

    if ("IntersectionObserver" in window) {
      const aboutSection = document.querySelector("#tentang");
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) updateNav("#tentang");
          else if (window.scrollY < aboutSection.offsetTop - 200) updateNav("#temukan");
        });
      }, { threshold: 0.35 });
      observer.observe(aboutSection);
    }
  }

  function handleInitialUrlActions() {
    const params = new URLSearchParams(window.location.search);
    const profileId = params.get("profile");
    const editId = params.get("edit");
    const shouldCreate = params.get("create") === "1";

    if (profileId) openProfile(profileId, false);
    else if (editId) openEditModal(editId);
    else if (shouldCreate) openCreateModal();
  }

  initFilterControls();
  initSubmitDialog();
  initNavigationHighlight();

  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  document.querySelector("#search-shortcut").textContent = isMac ? "⌘ K" : "Ctrl K";

  searchInput.addEventListener("input", renderProfiles);
  searchClearBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderProfiles();
    searchInput.focus();
  });

  availabilitySelect.addEventListener("change", (event) => {
    activeAvailability = event.target.value;
    renderProfiles();
  });

  locationSelect.addEventListener("change", (event) => {
    activeLocation = event.target.value;
    renderProfiles();
  });

  sortSelect.addEventListener("change", (event) => {
    activeSort = event.target.value;
    renderProfiles();
  });

  filterContainer.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-chip");
    if (button) setCategoryFilter(button.dataset.filter);
  });

  filtersPrevBtn.addEventListener("click", () => {
    filterContainer.scrollBy({ left: -180, behavior: "smooth" });
  });
  filtersNextBtn.addEventListener("click", () => {
    filterContainer.scrollBy({ left: 180, behavior: "smooth" });
  });
  filterContainer.addEventListener("scroll", updateFilterScrollButtons, { passive: true });
  window.addEventListener("resize", updateFilterScrollButtons);

  activeFiltersBar.addEventListener("click", (event) => {
    if (event.target.id === "clear-all-filters-inline") {
      resetAllFilters();
      return;
    }
    const chip = event.target.closest("[data-clear-filter]");
    if (!chip) return;
    const key = chip.dataset.clearFilter;
    if (key === "query") searchInput.value = "";
    if (key === "category") activeCategory = "Semua";
    if (key === "availability") {
      activeAvailability = "Semua";
      availabilitySelect.value = "Semua";
    }
    if (key === "location") {
      activeLocation = "Semua";
      locationSelect.value = "Semua";
    }
    setCategoryFilter(activeCategory);
  });

  document.querySelector("#reset-search").addEventListener("click", () => {
    resetAllFilters();
    searchInput.focus();
  });

  document.querySelector("#reset-demo-data").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.custom);
    localStorage.removeItem(STORAGE_KEYS.overrides);
    localStorage.removeItem(STORAGE_KEYS.deleted);
    showToast("Data direktori dikembalikan ke bawaan demo.");
    renderProfiles();
  });

  grid.addEventListener("click", (event) => {
    const adminButton = event.target.closest("[data-admin]");
    if (adminButton) {
      event.stopPropagation();
      handleAdminAction(adminButton.dataset.admin, adminButton.dataset.id);
      return;
    }
    const saveButton = event.target.closest("[data-save]");
    if (saveButton) {
      event.stopPropagation();
      toggleBookmark(saveButton.dataset.save);
      return;
    }
    const shareButton = event.target.closest("[data-share]");
    if (shareButton) {
      event.stopPropagation();
      shareProfile(shareButton.dataset.share);
      return;
    }
    const card = event.target.closest(".profile-card");
    if (card) openProfile(card.dataset.cardId);
  });

  grid.addEventListener("keydown", (event) => {
    if (event.target.classList.contains("profile-card") && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openProfile(event.target.dataset.cardId);
    }
  });

  document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (new URLSearchParams(window.location.search).has("profile")) {
      updateProfileQueryParam(null);
    }
  });

  document.querySelector("#lightbox-close").addEventListener("click", () => lightboxDialog.close());
  lightboxDialog.addEventListener("click", (event) => {
    if (event.target === lightboxDialog) lightboxDialog.close();
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
  });

  renderSessionUI();
  handleInitialUrlActions();
  window.addEventListener("pageshow", renderSessionUI);
})();
