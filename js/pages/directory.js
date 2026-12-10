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
    getProfileByOwnerEmail,
    isUsernameTaken,
    isValidUsername,
    normalizeUsername,
    canEditProfile,
    getAllPortfolios,
    getPortfolioById,
    getPortfoliosByOwner,
    createPortfolio,
    updatePortfolio,
    deletePortfolioRecord,
    canEditPortfolio,
    isBookmarked,
    toggleBookmark,
    getBookmarks,
    getBookmarkedPortfolios,
    pruneBookmarks,
    renderTopbar,
    initializeFollows,
    pruneFollows,
    claimAccountFollows,
    countFollowers,
    renderSocialSection,
    bindSocialSection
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
  const projectBuilderSection = document.querySelector("#project-builder-section");
  const addProjectBtn = document.querySelector("#add-project-btn");
  const livePreview = document.querySelector("#submit-live-preview");
  const avatarFileInput = document.querySelector("#avatar-file-input");
  const avatarResetBtn = document.querySelector("#avatar-reset-btn");
  const coverFileInput = document.querySelector("#cover-file-input");
  const coverResetBtn = document.querySelector("#cover-reset-btn");
  const adminBar = document.querySelector("#admin-bar");
  const adminSummary = document.querySelector("#admin-summary");
  const portfolioDialog = document.querySelector("#portfolio-dialog");
  const portfolioForm = document.querySelector("#portfolio-form");
  const portfolioFileInput = document.querySelector("#portfolio-file-input");

  let activeCategory = "Semua";
  let activeAvailability = "Semua";
  let activeLocation = "Semua";
  let activeSort = "featured";
  let selectedAvatar = AVATAR_PRESETS[0];
  let selectedCover = COVER_PRESETS[0];
  let uploadedAvatarData = "";
  let uploadedCoverData = "";
  let editingProfileId = null;
  let editingPortfolioId = null;

  function extractCity(location) {
    return String(location || "").split(",")[0].trim();
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("id-ID", { year: "numeric", month: "short" });
  }

  function buildPortfolioMap() {
    const map = new Map();
    getAllPortfolios().forEach((portfolio) => {
      if (!map.has(portfolio.ownerId)) map.set(portfolio.ownerId, []);
      map.get(portfolio.ownerId).push(portfolio);
    });
    map.forEach((list) => {
      list.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
    });
    return map;
  }

  function populateDynamicFilterOptions(allProfiles) {
    const previousLocation = activeLocation;
    const cities = [...new Set(allProfiles.map((profile) => extractCity(profile.location)).filter(Boolean))]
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

  function relevanceScore(profile, works, query) {
    if (!query) return 0;
    const tokens = query.split(/\s+/).filter(Boolean);
    const name = String(profile.name || "").toLocaleLowerCase("id");
    const username = String(profile.username || "").toLocaleLowerCase("id");
    let score = 0;
    tokens.forEach((token) => {
      const workText = works
        .map((work) => `${work.title} ${work.description} ${work.category} ${(work.technologies || []).join(" ")}`)
        .join(" ")
        .toLocaleLowerCase("id");
      const haystack = `${name} ${username} ${profile.role || ""} ${profile.category || ""} ${(profile.tags || []).join(" ")} ${workText}`.toLocaleLowerCase("id");
      if (!haystack.includes(token)) return;
      score += 1;
      if (name.includes(token)) score += 3;
      if (username.includes(token)) score += 3;
      works.forEach((work) => {
        if (String(work.title || "").toLocaleLowerCase("id").includes(token)) score += 2;
        if (String(work.category || "").toLocaleLowerCase("id").includes(token)) score += 1;
        if ((work.technologies || []).some((tech) => String(tech).toLocaleLowerCase("id").includes(token))) score += 1;
      });
    });
    return score;
  }

  function latestWorkDate(works) {
    return works.reduce((max, work) => {
      const value = String(work.publishedAt || "");
      return value > max ? value : max;
    }, "");
  }

  function earliestWorkDate(works) {
    return works.reduce((min, work) => {
      const value = String(work.publishedAt || "");
      if (!value) return min;
      return !min || value < min ? value : min;
    }, "");
  }

  function getVisibleProfiles(allProfiles, portfolioMap, session) {
    const query = searchInput.value.trim().toLocaleLowerCase("id");
    const bookmarkIds = new Set(session && session.email ? getBookmarks(session.email) : []);

    const filtered = allProfiles.filter((profile) => {
      const works = portfolioMap.get(profile.id) || [];
      const searchable = [
        profile.name,
        profile.username || "",
        profile.location,
        profile.role,
        profile.category,
        profile.availability || "",
        ...(Array.isArray(profile.tags) ? profile.tags : []),
        ...works.map((work) => `${work.title} ${work.description} ${work.category} ${(work.technologies || []).join(" ")}`)
      ].join(" ").toLocaleLowerCase("id");

      const matchesQuery = !query || searchable.includes(query);
      const matchesCategory = activeCategory === "Semua"
        || (activeCategory === "Tersimpan" && works.some((work) => bookmarkIds.has(work.id)))
        || profile.category === activeCategory
        || works.some((work) => work.category === activeCategory);
      const matchesAvailability = activeAvailability === "Semua" || profile.availability === activeAvailability;
      const matchesLocation = activeLocation === "Semua" || extractCity(profile.location) === activeLocation;

      return matchesQuery && matchesCategory && matchesAvailability && matchesLocation;
    });

    return filtered.sort((first, second) => {
      const firstWorks = portfolioMap.get(first.id) || [];
      const secondWorks = portfolioMap.get(second.id) || [];

      if (activeSort === "name") return first.name.localeCompare(second.name, "id");

      if (activeSort === "newest") {
        const diff = latestWorkDate(secondWorks).localeCompare(latestWorkDate(firstWorks));
        return diff !== 0 ? diff : first.name.localeCompare(second.name, "id");
      }

      if (activeSort === "oldest") {
        const diff = earliestWorkDate(firstWorks).localeCompare(earliestWorkDate(secondWorks));
        return diff !== 0 ? diff : first.name.localeCompare(second.name, "id");
      }

      if (activeSort === "relevance") {
        const diff = relevanceScore(second, secondWorks, query) - relevanceScore(first, firstWorks, query);
        if (diff !== 0) return diff;
        return latestWorkDate(secondWorks).localeCompare(latestWorkDate(firstWorks))
          || first.name.localeCompare(second.name, "id");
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

  function renderProfileCardHtml(profile, index, isAdmin, isPreview = false, portfolioMap = new Map()) {
    const verifiedBadge = profile.verified ? `<span class="verified" title="Profil terverifikasi">✓</span>` : "";
    const featuredPill = profile.featured ? `<span class="cover-featured">PILIHAN</span>` : "";
    const hasCoverImg = Boolean(safeImageUrl(profile.coverUrl));
    const projectCount = isPreview
      ? (profile.projects || []).length
      : (portfolioMap.get(profile.id) || []).length;
    const followerCount = isPreview ? 0 : countFollowers(profile.id);
    const footerMeta = isPreview
      ? (projectCount > 0 ? `${projectCount} karya` : "Pratinjau profil")
      : (projectCount > 0 ? `${projectCount} karya · ${followerCount} pengikut` : `${followerCount} pengikut`);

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
      <article class="profile-card" ${isPreview ? "" : `data-card-id="${escapeHtml(profile.id)}" tabindex="0" aria-label="Lihat profil ${escapeHtml(profile.name)}"`} style="animation-delay:${Math.min(index, 11) * 45}ms">
        <div class="card-cover${hasCoverImg ? " has-cover-image" : ""}" style="${coverStyle(profile)}">
          <span class="cover-number">${String(index + 1).padStart(2, "0")}</span>
          ${featuredPill}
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
    const portfolioMap = buildPortfolioMap();
    populateDynamicFilterOptions(allProfiles);
    const visibleProfiles = getVisibleProfiles(allProfiles, portfolioMap, session);

    searchClearBtn.hidden = searchInput.value.trim().length === 0;
    renderActiveFiltersBar();

    grid.innerHTML = visibleProfiles.map((profile, index) =>
      renderProfileCardHtml(profile, index, isAdmin, false, portfolioMap)
    ).join("");

    const visibleCount = visibleProfiles.length;
    const totalCount = allProfiles.length;
    const bookmarkCount = session && session.email ? getBookmarkedPortfolios(session).length : 0;
    document.querySelector("#result-count").textContent = `${visibleCount} ditemukan`;
    document.querySelector("#member-count").textContent = String(totalCount).padStart(2, "0");
    document.querySelector("#hero-total").textContent = `01 / ${String(totalCount).padStart(2, "0")}`;
    document.querySelector("#saved-filter").textContent = `Tersimpan (${bookmarkCount})`;
    document.querySelector(".directory-footer span:first-child").innerHTML =
      `MENAMPILKAN <strong id="footer-count">${String(visibleCount).padStart(2, "0")}</strong> DARI ${totalCount} PROFIL`;

    emptyState.hidden = visibleCount > 0;
    grid.hidden = visibleCount === 0;

    if (visibleCount === 0) {
      if (activeCategory === "Tersimpan") {
        if (!session) {
          emptyTitle.textContent = "Masuk untuk melihat tersimpan.";
          emptyCopy.textContent = "Masuk ke akun Anda untuk melihat portofolio yang telah disimpan.";
        } else {
          emptyTitle.textContent = "Belum ada portofolio tersimpan.";
          emptyCopy.textContent = "Klik ikon hati (♡) pada karya kreator untuk menyimpannya ke daftar tersimpan.";
        }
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
      const portfolioCount = getAllPortfolios().length;
      adminSummary.textContent = `${totalCount} profil · ${portfolioCount} portofolio · ${verifiedCount} terverifikasi · ${featuredCount} pilihan.`;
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

  function toggleWorkBookmark(portfolioId) {
    const session = getSession();
    if (!session) {
      window.location.href = "auth.html?mode=signin";
      return null;
    }
    const result = toggleBookmark(portfolioId, session);
    if (!result.ok) {
      showToast(result.requiresAuth ? "Masuk untuk menyimpan portofolio." : "Tidak dapat memperbarui daftar tersimpan.");
      return null;
    }
    const work = getPortfolioById(portfolioId);
    showToast(result.bookmarked
      ? `${work ? work.title : "Portofolio"} disimpan.`
      : `${work ? work.title : "Portofolio"} dihapus dari tersimpan.`);
    return result.bookmarked;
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
      if (!window.confirm(`Hapus ${profile.name} dari direktori? Portofolio dan relasinya juga akan dihapus.`)) {
        return;
      }
      const ownedPortfolioIds = getPortfoliosByOwner(profileId).map((work) => work.id);
      if (profile.isCustom) {
        const custom = loadJson(STORAGE_KEYS.custom, []).filter((item) => item.id !== profileId);
        saveJson(STORAGE_KEYS.custom, custom);
      } else {
        const deleted = loadJson(STORAGE_KEYS.deleted, []);
        if (!deleted.includes(profileId)) deleted.push(profileId);
        saveJson(STORAGE_KEYS.deleted, deleted);
      }
      ownedPortfolioIds.forEach((id) => deletePortfolioRecord(id));
      pruneFollows(new Set(getAllProfiles().map((item) => item.id)));
      pruneBookmarks();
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

  function renderWorkCard(work, session) {
    const thumbUrl = safeImageUrl(work.thumbnail);
    const demoUrl = safeUrl(work.demoUrl);
    const repoUrl = safeUrl(work.repositoryUrl);
    const saved = isBookmarked(work.id, session);
    const canEdit = canEditPortfolio(work, session);
    const detailUrl = `portfolio.html?id=${encodeURIComponent(work.id)}`;
    const editUrl = `index.html?editPortfolio=${encodeURIComponent(work.id)}`;

    const tools = `
      <div class="project-card-tools">
        <span class="project-card-year">${escapeHtml(formatDate(work.publishedAt))}</span>
        <button class="bookmark-button work-bookmark${saved ? " saved" : ""}" data-bookmark="${escapeHtml(work.id)}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari" : "Simpan ke"} tersimpan" type="button">${saved ? "♥" : "♡"}</button>
      </div>
    `;

    const body = `
      <div class="project-card-body">
        <div class="project-card-head">
          <h3 class="project-card-title">${escapeHtml(work.title)}</h3>
          ${tools}
        </div>
        <p class="project-card-summary">${escapeHtml(work.description)}</p>
        ${(work.technologies || []).length ? `<div class="project-card-tags">${work.technologies.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join("")}</div>` : ""}
        <div class="project-card-actions">
          <a class="project-card-link" href="${detailUrl}">Lihat detail <span aria-hidden="true">↗</span></a>
          ${demoUrl ? `<a class="project-card-link" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ""}
          ${repoUrl ? `<a class="project-card-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">Repo ↗</a>` : ""}
          ${canEdit ? `<a class="project-card-link" href="${editUrl}">Edit</a>` : ""}
        </div>
      </div>
    `;

    if (!thumbUrl) {
      return `<article class="project-card" data-work-id="${escapeHtml(work.id)}">${body}</article>`;
    }

    return `
      <article class="project-card project-card-grid" data-work-id="${escapeHtml(work.id)}">
        <button class="project-thumb-btn" type="button" data-preview-src="${escapeHtml(thumbUrl)}" data-preview-title="${escapeHtml(work.title)}" aria-label="Perbesar screenshot ${escapeHtml(work.title)}">
          <img class="project-thumb" src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(work.title)}" loading="lazy">
        </button>
        ${body}
      </article>
    `;
  }

  function renderPortfoliosSection(works, session) {
    if (!works || works.length === 0) {
      return `
        <p class="dialog-section-title">PORTOFOLIO</p>
        <p class="settings-empty">Belum ada portofolio yang dipublikasikan.</p>
      `;
    }
    return `
      <p class="dialog-section-title">PORTOFOLIO (${works.length})</p>
      <div class="dialog-projects">
        ${works.map((work) => renderWorkCard(work, session)).join("")}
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
    url.searchParams.delete("addPortfolio");
    url.searchParams.delete("editPortfolio");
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
    const verifiedBadge = profile.verified ? ` <span class="verified" title="Profil terverifikasi">✓</span>` : "";
    const availabilityMarkup = profile.availability
      ? `<span class="dialog-availability">${escapeHtml(profile.availability)}</span>`
      : "";
    const contactEmail = profile.email || "halo@ruangkarya.id";
    const works = getPortfoliosByOwner(profile.id);
    const canEdit = canEditProfile(profile, session);
    const owner = session ? getProfileByOwnerEmail(session.email) : null;
    const canAddPortfolio = Boolean(owner && owner.id === profile.id);
    const editButtonMarkup = canEdit
      ? `<button class="button button-outline" id="dialog-edit-btn" type="button">Edit Profil</button>`
      : "";
    const addPortfolioMarkup = canAddPortfolio
      ? `<a class="button button-outline" href="index.html?addPortfolio=1">+ Tambah Portofolio</a>`
      : "";

    dialogContent.innerHTML = `
      <div class="dialog-cover" style="${coverStyle(profile)}"></div>
      <div class="dialog-body">
        <img class="dialog-avatar" src="${avatarImage(profile)}" alt="Foto profil ${escapeHtml(profile.name)}">
        <h2 id="dialog-name">${escapeHtml(profile.name)}${verifiedBadge}</h2>
        <p class="dialog-handle">@${escapeHtml(profile.username || profile.id)}</p>
        <p class="dialog-meta">${escapeHtml(profile.role)}<br>${escapeHtml(profile.location)} · ${escapeHtml(profile.category)}</p>
        ${availabilityMarkup}
        ${renderSocialSection(profile, session)}
        <p class="dialog-bio">${escapeHtml(profile.bio)}</p>
        <p class="dialog-section-title">BIDANG &amp; KEAHLIAN</p>
        <div class="dialog-tags">${(profile.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
        ${renderPortfoliosSection(works, session)}
        ${renderLinkPills(profile.links)}
        <div class="dialog-actions">
          <a class="button button-dark" href="mailto:${encodeURIComponent(contactEmail)}?subject=Terhubung%20dengan%20${encodeURIComponent(profile.name)}">Terhubung <span aria-hidden="true">↗</span></a>
          <a class="button button-outline" href="profile.html?profile=${encodeURIComponent(profile.id)}">Halaman Profil</a>
          <button class="button button-outline" id="dialog-copy-email" type="button">Salin Email</button>
          <button class="button button-outline" id="dialog-share-btn" type="button">Bagikan ↗</button>
          <button class="button button-outline" id="dialog-print-btn" type="button">Cetak / PDF</button>
          ${addPortfolioMarkup}
          ${editButtonMarkup}
        </div>
      </div>
    `;

    dialogContent.querySelectorAll("[data-preview-src]").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn.dataset.previewSrc, btn.dataset.previewTitle));
    });

    dialogContent.querySelectorAll("[data-bookmark]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bookmarked = toggleWorkBookmark(btn.dataset.bookmark);
        if (bookmarked === null) return;
        btn.classList.toggle("saved", bookmarked);
        btn.textContent = bookmarked ? "♥" : "♡";
        btn.setAttribute("aria-pressed", String(bookmarked));
        btn.setAttribute("aria-label", `${bookmarked ? "Hapus dari" : "Simpan ke"} tersimpan`);
      });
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

    const editBtn = dialogContent.querySelector("#dialog-edit-btn");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        dialog.close();
        openEditModal(profile.id);
      });
    }

    bindSocialSection(dialogContent, profile, () => {
      if (dialog.open) openProfile(profile.id, false);
    });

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
      username: normalizeUsername(formData.get("username")) || "username",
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

    const existing = getProfileByOwnerEmail(session.email);
    if (existing) {
      showToast("Anda sudah memiliki profil. Tambahkan portofolio baru di profil Anda.");
      openPortfolioModal();
      return;
    }

    editingProfileId = null;
    uploadedAvatarData = "";
    uploadedCoverData = "";
    submitForm.reset();
    projectBuilder.innerHTML = "";
    projectBuilderSection.hidden = false;
    addProjectInputRow();

    document.querySelector("#submit-dialog-eyebrow").textContent = "BAGIKAN KARYA";
    document.querySelector("#submit-dialog-title").textContent = "Buat profil & karya pertamamu.";
    document.querySelector("#submit-form-btn").textContent = "Simpan Profil & Karya";

    const isGenericDemoName = session.name === "Demo User" || session.name === "Demo Pengguna" || session.name === "RuangKarya Admin";
    submitForm.elements.name.value = isGenericDemoName ? "" : session.name;
    submitForm.elements.email.value = session.email || "";
    submitForm.elements.username.value = "";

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
    projectBuilderSection.hidden = true;

    document.querySelector("#submit-dialog-eyebrow").textContent = "EDIT PROFIL";
    document.querySelector("#submit-dialog-title").textContent = "Perbarui identitas profil.";
    document.querySelector("#submit-form-btn").textContent = "Simpan Perubahan";

    submitForm.elements.name.value = profile.name || "";
    submitForm.elements.username.value = profile.username || profile.id || "";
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

    selectedAvatar = profile.avatar || AVATAR_PRESETS[0];
    selectedCover = safeColor(profile.cover);
    selectSwatch(document.querySelector("#avatar-swatches"), ".emoji-option", "avatar", selectedAvatar);
    selectSwatch(document.querySelector("#cover-swatches"), ".color-option", "cover", selectedCover);

    renderLivePreview();
    submitDialog.showModal();
  }

  function openPortfolioModal(portfolioId = null) {
    const session = getSession();
    if (!session) {
      window.location.href = "auth.html?mode=signin";
      return;
    }

    editingPortfolioId = null;
    portfolioForm.reset();
    portfolioForm.elements.thumbnailUrl.value = "";

    if (portfolioId) {
      const work = getPortfolioById(portfolioId);
      if (!work || !canEditPortfolio(work, session)) {
        showToast("Anda tidak memiliki akses untuk mengedit portofolio ini.");
        return;
      }
      editingPortfolioId = portfolioId;
      document.querySelector("#portfolio-dialog-eyebrow").textContent = "EDIT PORTOFOLIO";
      document.querySelector("#portfolio-dialog-title").textContent = "Perbarui portofolio.";
      document.querySelector("#portfolio-submit-btn").textContent = "Simpan Perubahan";
      portfolioForm.elements.title.value = work.title || "";
      portfolioForm.elements.description.value = work.description || "";
      portfolioForm.elements.category.value = work.category || CATEGORIES[0];
      portfolioForm.elements.technologies.value = (work.technologies || []).join(", ");
      portfolioForm.elements.thumbnailUrl.value = work.thumbnail || "";
      portfolioForm.elements.demoUrl.value = work.demoUrl || "";
      portfolioForm.elements.repositoryUrl.value = work.repositoryUrl || "";
      portfolioForm.elements.publishedAt.value = String(work.publishedAt || "").slice(0, 10);
    } else {
      const owner = getProfileByOwnerEmail(session.email);
      if (!owner) {
        showToast("Buat profil terlebih dahulu sebelum menambah portofolio.");
        openCreateModal();
        return;
      }
      document.querySelector("#portfolio-dialog-eyebrow").textContent = "PORTOFOLIO";
      document.querySelector("#portfolio-dialog-title").textContent = "Tambah portofolio.";
      document.querySelector("#portfolio-submit-btn").textContent = "Simpan Portofolio";
      portfolioForm.elements.category.value = CATEGORIES[0];
      portfolioForm.elements.publishedAt.value = new Date().toISOString().slice(0, 10);
    }

    portfolioDialog.showModal();
  }

  function renderSessionUI() {
    const session = renderTopbar({
      showCreateButton: true,
      onCreateClick: handleShareClick,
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
      handleShareClick();
    };

    renderProfiles();
  }

  function handleShareClick() {
    const session = getSession();
    if (!session) {
      window.location.href = "auth.html?mode=signin";
      return;
    }
    if (getProfileByOwnerEmail(session.email)) openPortfolioModal();
    else openCreateModal();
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
        showToast("Gambar cover diunggah.");
        renderLivePreview();
      } catch (err) {
        showToast(err.message || "Gagal mengunggah cover.");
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
      if (!session) {
        window.location.href = "auth.html?mode=signin";
        return;
      }

      const formData = new FormData(submitForm);
      const name = String(formData.get("name") || "").trim();
      const username = normalizeUsername(formData.get("username"));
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

      if (!name || !location || !role || !bio || tags.length === 0) {
        showToast("Mohon lengkapi semua kolom profil utama.");
        return;
      }
      if (!isValidUsername(username)) {
        showToast("Username 3–20 karakter, hanya huruf, angka, titik, atau garis bawah.");
        return;
      }
      if (isUsernameTaken(username, editingProfileId)) {
        showToast(`Username @${username} sudah digunakan.`);
        return;
      }

      const links = {};
      if (website) links.website = website;
      if (social) links.social = social;

      if (editingProfileId) {
        const payload = {
          name,
          username,
          location,
          category,
          availability,
          email: email || session.email || "halo@ruangkarya.id",
          role,
          bio,
          tags,
          avatar: selectedAvatar,
          avatarUrl,
          cover: selectedCover,
          coverUrl,
          links
        };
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

      const existing = getProfileByOwnerEmail(session.email);
      if (existing) {
        showToast("Satu akun hanya boleh memiliki satu profil.");
        submitDialog.close();
        openPortfolioModal();
        return;
      }

      const newProfile = {
        id: `custom-${Date.now()}`,
        name,
        username,
        location,
        category,
        availability,
        email: email || session.email || "halo@ruangkarya.id",
        role,
        bio,
        tags,
        avatar: selectedAvatar,
        avatarUrl,
        cover: selectedCover,
        coverUrl,
        links,
        connections: "Baru bergabung",
        featured: false,
        verified: false,
        ownerEmail: session.email || "",
        createdAt: new Date().toISOString(),
        projectsMigrated: true
      };

      const custom = loadJson(STORAGE_KEYS.custom, []);
      custom.unshift(newProfile);
      if (!saveJson(STORAGE_KEYS.custom, custom)) return;

      collectProjectsFromForm().forEach((project) => {
        createPortfolio({
          ownerId: newProfile.id,
          title: project.title,
          description: project.summary,
          category,
          thumbnail: project.image,
          technologies: project.stack,
          demoUrl: project.url,
          repositoryUrl: "",
          publishedAt: new Date().toISOString()
        });
      });

      claimAccountFollows(newProfile.ownerEmail, newProfile.id);
      submitForm.reset();
      submitDialog.close();
      renderProfiles();
      openProfile(newProfile.id);
      showToast(`${name} ditambahkan ke direktori.`);
    });

    document.querySelector("#submit-close").addEventListener("click", () => submitDialog.close());
    submitDialog.addEventListener("click", (event) => {
      if (event.target === submitDialog) submitDialog.close();
    });
  }

  function initPortfolioDialog() {
    document.querySelector("#portfolio-category").innerHTML = CATEGORIES
      .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
      .join("");

    portfolioFileInput.addEventListener("change", async () => {
      const file = portfolioFileInput.files?.[0];
      if (!file) return;
      try {
        portfolioForm.elements.thumbnailUrl.value = await compressImageFile(file, 720, 0.8);
        showToast("Thumbnail karya siap disimpan.");
      } catch (err) {
        showToast(err.message || "Gagal mengunggah thumbnail.");
      } finally {
        portfolioFileInput.value = "";
      }
    });

    portfolioForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const session = getSession();
      if (!session) {
        window.location.href = "auth.html?mode=signin";
        return;
      }

      const formData = new FormData(portfolioForm);
      const title = String(formData.get("title") || "").trim();
      const description = String(formData.get("description") || "").trim();
      const category = String(formData.get("category") || CATEGORIES[0]);
      const technologies = String(formData.get("technologies") || "");
      const thumbnail = safeImageUrl(formData.get("thumbnailUrl"));
      const demoUrl = safeUrl(formData.get("demoUrl"));
      const repositoryUrl = safeUrl(formData.get("repositoryUrl"));
      const publishedAt = String(formData.get("publishedAt") || "") || new Date().toISOString();

      if (!title || !description) {
        showToast("Judul dan deskripsi portofolio wajib diisi.");
        return;
      }

      const payload = {
        title,
        description,
        category,
        technologies,
        thumbnail,
        demoUrl,
        repositoryUrl,
        publishedAt
      };

      if (editingPortfolioId) {
        if (!updatePortfolio(editingPortfolioId, payload)) {
          showToast("Gagal memperbarui portofolio.");
          return;
        }
        showToast(`Portofolio ${title} diperbarui.`);
      } else {
        const owner = getProfileByOwnerEmail(session.email);
        if (!owner) {
          showToast("Buat profil terlebih dahulu sebelum menambah portofolio.");
          return;
        }
        const created = createPortfolio({ ...payload, ownerId: owner.id });
        if (!created) {
          showToast("Gagal menyimpan portofolio.");
          return;
        }
        showToast(`Portofolio ${title} berhasil dipublikasikan.`);
      }

      portfolioForm.reset();
      portfolioDialog.close();
      renderProfiles();
      const owner = getProfileByOwnerEmail(session.email);
      if (owner) openProfile(owner.id, false);
    });

    document.querySelector("#portfolio-close").addEventListener("click", () => portfolioDialog.close());
    portfolioDialog.addEventListener("click", (event) => {
      if (event.target === portfolioDialog) portfolioDialog.close();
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
    const editPortfolioIdFromUrl = params.get("editPortfolio");
    const shouldCreate = params.get("create") === "1";
    const shouldAddPortfolio = params.get("addPortfolio") === "1";

    if (profileId) {
      const exists = getAllProfiles().some((profile) => profile.id === profileId);
      if (exists) {
        openProfile(profileId, false);
      } else {
        showToast("Profil tidak ditemukan. Menampilkan direktori lengkap.");
      }
    } else if (editPortfolioIdFromUrl) {
      openPortfolioModal(editPortfolioIdFromUrl);
    } else if (editId) {
      openEditModal(editId);
    } else if (shouldAddPortfolio) {
      openPortfolioModal();
    } else if (shouldCreate) {
      openCreateModal();
    }
  }

  function applyInitialCategoryFilter() {
    const category = new URLSearchParams(window.location.search).get("category");
    if (!category) return;
    if (category === "Tersimpan" || CATEGORIES.includes(category)) {
      setCategoryFilter(category);
    }
  }

  initFilterControls();
  initSubmitDialog();
  initPortfolioDialog();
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
    if (!window.confirm("Kembalikan seluruh data direktori ke bawaan demo? Profil dan portofolio buatan user akan dihapus.")) {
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
      STORAGE_KEYS.bookmarks
    ].forEach((key) => localStorage.removeItem(key));
    initializeFollows();
    window.RK.migrateData();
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

  applyInitialCategoryFilter();
  renderSessionUI();
  handleInitialUrlActions();
  window.addEventListener("pageshow", renderSessionUI);
})();
