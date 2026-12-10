(() => {
  const {
    escapeHtml,
    safeUrl,
    safeImageUrl,
    avatarImage,
    coverStyle,
    showToast,
    getSession,
    getAllProfiles,
    getProfileById,
    getProfileByOwnerEmail,
    getPortfoliosByOwner,
    canEditProfile,
    canEditPortfolio,
    isBookmarked,
    toggleBookmark,
    renderTopbar,
    renderSocialSection,
    bindSocialSection
  } = window.RK;

  const root = document.querySelector("#profile-root");
  const lightboxDialog = document.querySelector("#lightbox-dialog");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxCaption = document.querySelector("#lightbox-caption");

  let currentProfile = null;

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("id-ID", { year: "numeric", month: "short" });
  }

  function handleFor(profile) {
    return String(profile.username || profile.id || "").replace(/^@/, "");
  }

  function renderTopbarUI() {
    renderTopbar({
      containerSelector: "#profile-topbar-right",
      onSignOut: () => {
        renderTopbarUI();
        if (currentProfile) renderProfile(currentProfile.id);
      }
    });
  }

  function renderLinks(links = {}) {
    const labels = {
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
        ${entries.map(([key, url]) => `<a class="link-pill" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels[key] || "Tautan")} ↗</a>`).join("")}
      </div>
    `;
  }

  function renderWorkCard(work, index, session) {
    const thumbUrl = safeImageUrl(work.thumbnail);
    const demoUrl = safeUrl(work.demoUrl);
    const repoUrl = safeUrl(work.repositoryUrl);
    const saved = isBookmarked(work.id, session);
    const canEdit = canEditPortfolio(work, session);
    const detailUrl = `portfolio.html?id=${encodeURIComponent(work.id)}`;
    const editUrl = `index.html?editPortfolio=${encodeURIComponent(work.id)}`;

    const techMarkup = (work.technologies || []).length
      ? `<div class="project-card-tags">${work.technologies.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join("")}</div>`
      : "";

    const bodyMarkup = `
      <div class="project-card-body">
        <div class="project-card-head">
          <h3 class="project-card-title">${escapeHtml(work.title)}</h3>
          <div class="project-card-tools">
            <span class="project-card-year">${escapeHtml(formatDate(work.publishedAt))}</span>
            <button class="bookmark-button work-bookmark${saved ? " saved" : ""}" data-bookmark="${escapeHtml(work.id)}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari" : "Simpan ke"} tersimpan" type="button">${saved ? "♥" : "♡"}</button>
          </div>
        </div>
        <p class="project-card-summary">${escapeHtml(work.description || "")}</p>
        ${techMarkup}
        <div class="project-card-actions">
          <a class="project-card-link" href="${detailUrl}">Lihat detail <span aria-hidden="true">↗</span></a>
          ${demoUrl ? `<a class="project-card-link" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ""}
          ${repoUrl ? `<a class="project-card-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">Repo ↗</a>` : ""}
          ${canEdit ? `<a class="project-card-link" href="${editUrl}">Edit</a>` : ""}
        </div>
      </div>
    `;

    if (!thumbUrl) {
      return `<article class="project-card" id="karya-${index + 1}" data-work-id="${escapeHtml(work.id)}">${bodyMarkup}</article>`;
    }

    return `
      <article class="project-card project-card-grid" id="karya-${index + 1}" data-work-id="${escapeHtml(work.id)}">
        <button class="project-thumb-btn" type="button" data-preview-src="${escapeHtml(thumbUrl)}" data-preview-title="${escapeHtml(work.title)}" aria-label="Perbesar screenshot ${escapeHtml(work.title)}">
          <img class="project-thumb" src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(work.title)}" loading="lazy">
        </button>
        ${bodyMarkup}
      </article>
    `;
  }

  function openLightbox(src, caption) {
    const validSrc = safeImageUrl(src);
    if (!validSrc) return;
    lightboxImg.src = validSrc;
    lightboxImg.alt = caption || "Pratinjau karya";
    lightboxCaption.textContent = caption || "";
    lightboxDialog.showModal();
  }

  function renderMissing() {
    document.title = "Profil tidak ditemukan — RuangKarya";
    root.innerHTML = `
      <section class="settings-card profile-missing">
        <p class="eyebrow">PROFIL TIDAK DITEMUKAN</p>
        <h1>Profil ini belum tersedia.</h1>
        <p class="settings-card-desc">Tautan yang Anda buka mungkin sudah berpindah atau profil telah dihapus. Kembali ke direktori untuk menemukan kreator lain.</p>
        <a class="button button-dark" href="index.html#direktori">Jelajahi direktori <span aria-hidden="true">↗</span></a>
      </section>
    `;
  }

  function bindContent(profile) {
    bindSocialSection(root, profile, () => renderProfile(profile.id));

    root.querySelectorAll("[data-preview-src]").forEach((button) => {
      button.addEventListener("click", () => {
        openLightbox(button.dataset.previewSrc, button.dataset.previewTitle);
      });
    });

    root.querySelectorAll("[data-bookmark]").forEach((button) => {
      button.addEventListener("click", () => {
        const session = getSession();
        if (!session) {
          window.location.href = "auth.html?mode=signin";
          return;
        }
        const result = toggleBookmark(button.dataset.bookmark, session);
        if (!result.ok) {
          showToast("Tidak dapat memperbarui daftar tersimpan.");
          return;
        }
        button.classList.toggle("saved", result.bookmarked);
        button.textContent = result.bookmarked ? "♥" : "♡";
        button.setAttribute("aria-pressed", String(result.bookmarked));
        button.setAttribute("aria-label", `${result.bookmarked ? "Hapus dari" : "Simpan ke"} tersimpan`);
        showToast(result.bookmarked ? "Portofolio disimpan." : "Portofolio dihapus dari tersimpan.");
      });
    });
  }

  function renderProfile(profileId) {
    const profile = getAllProfiles().find((item) => item.id === profileId);
    if (!profile) {
      currentProfile = null;
      renderMissing();
      return;
    }

    currentProfile = profile;
    document.title = `${profile.name} — RuangKarya`;

    const session = getSession();
    const verifiedBadge = profile.verified
      ? ` <span class="verified" title="Profil terverifikasi">✓</span>`
      : "";
    const availability = profile.availability
      ? `<span class="dialog-availability">${escapeHtml(profile.availability)}</span>`
      : "";
    const isOwner = Boolean(session && getProfileByOwnerEmail(session.email)?.id === profile.id);
    const canEdit = canEditProfile(profile, session);
    const editButton = canEdit
      ? `<a class="button button-outline button-small" href="index.html?edit=${encodeURIComponent(profile.id)}">Edit Profil</a>`
      : "";
    const addPortfolioButton = isOwner
      ? `<a class="button button-dark button-small" href="index.html?addPortfolio=1">+ Tambah Portofolio</a>`
      : "";

    const works = getPortfoliosByOwner(profile.id);
    const tags = Array.isArray(profile.tags) ? profile.tags : [];
    const worksMarkup = works.length
      ? `<div class="dialog-projects">${works.map((work, index) => renderWorkCard(work, index, session)).join("")}</div>`
      : `<p class="settings-empty">Belum ada portofolio yang dipublikasikan.</p>`;

    root.innerHTML = `
      <article class="settings-card profile-hero">
        <div class="profile-hero-cover" style="${coverStyle(profile)}"></div>
        <div class="profile-hero-body">
          <img class="profile-hero-avatar" src="${avatarImage(profile)}" alt="Foto profil ${escapeHtml(profile.name)}">
          <div class="profile-hero-top">
            <div class="profile-hero-identity">
              <h1 class="profile-page-name">${escapeHtml(profile.name)}${verifiedBadge}</h1>
              <p class="profile-handle">@${escapeHtml(handleFor(profile))} · ${escapeHtml(profile.category || "Komunitas")}</p>
              <p class="profile-page-role">${escapeHtml(profile.role || "")}</p>
              <p class="profile-page-meta">${escapeHtml(profile.location || "")}${availability ? ` · ${escapeHtml(profile.availability)}` : ""}</p>
            </div>
            <div class="profile-hero-actions">
              ${addPortfolioButton}
              ${editButton}
              <a class="button button-outline button-small" href="index.html#direktori">Direktori</a>
            </div>
          </div>
          ${renderSocialSection(profile, session)}
          <p class="profile-page-bio">${escapeHtml(profile.bio || "")}</p>
          <p class="dialog-section-title">BIDANG &amp; KEAHLIAN</p>
          <div class="dialog-tags">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
          ${renderLinks(profile.links)}
        </div>
      </article>

      <section class="settings-card profile-works">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">PORTOFOLIO</p>
            <h2>Koleksi Karya</h2>
          </div>
          <p class="member-count"><strong>${works.length}</strong> portofolio</p>
        </div>
        ${worksMarkup}
      </section>
    `;

    bindContent(profile);

    if (window.location.hash.startsWith("#karya-")) {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView({ block: "center" });
    }
  }

  function handleInitial() {
    const params = new URLSearchParams(window.location.search);
    let profileId = params.get("profile");
    const username = params.get("u");
    if (!profileId && username) {
      const match = getAllProfiles().find(
        (item) => String(item.username || item.id).toLowerCase() === String(username).replace(/^@/, "").toLowerCase()
      );
      if (match) profileId = match.id;
    }
    if (!profileId) {
      currentProfile = null;
      renderMissing();
      return;
    }
    renderProfile(profileId);
  }

  lightboxDialog.querySelector("#lightbox-close").addEventListener("click", () => lightboxDialog.close());
  lightboxDialog.addEventListener("click", (event) => {
    if (event.target === lightboxDialog) lightboxDialog.close();
  });

  renderTopbarUI();
  handleInitial();
  window.addEventListener("pageshow", () => {
    renderTopbarUI();
    if (currentProfile) renderProfile(currentProfile.id);
  });
})();
