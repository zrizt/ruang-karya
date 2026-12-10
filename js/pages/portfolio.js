(() => {
  const {
    escapeHtml,
    safeUrl,
    safeImageUrl,
    avatarImage,
    showToast,
    getSession,
    getPortfolioById,
    getProfileById,
    getPortfoliosByOwner,
    getProfileByOwnerEmail,
    canEditPortfolio,
    isBookmarked,
    toggleBookmark,
    deletePortfolioRecord,
    renderTopbar,
    renderSocialSection,
    bindSocialSection
  } = window.RK;

  const root = document.querySelector("#portfolio-root");
  const lightboxDialog = document.querySelector("#lightbox-dialog");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxCaption = document.querySelector("#lightbox-caption");

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric" });
  }

  function renderTopbarUI() {
    renderTopbar({ containerSelector: "#portfolio-topbar-right", onSignOut: () => renderTopbarUI() });
  }

  function renderMissing() {
    document.title = "Portofolio tidak ditemukan — RuangKarya";
    root.innerHTML = `
      <section class="settings-card profile-missing">
        <p class="eyebrow">PORTOFOLIO TIDAK DITEMUKAN</p>
        <h1>Karya ini belum tersedia.</h1>
        <p class="settings-card-desc">Tautan mungkin sudah berpindah atau portofolio telah dihapus. Kembali ke direktori untuk menemukan karya lain.</p>
        <a class="button button-dark" href="index.html#direktori">Jelajahi direktori <span aria-hidden="true">↗</span></a>
      </section>
    `;
  }

  function renderRelated(ownerId, currentId, session) {
    const works = getPortfoliosByOwner(ownerId).filter((work) => work.id !== currentId).slice(0, 4);
    if (works.length === 0) return "";
    return `
      <section class="settings-card">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">KARYA LAIN</p>
            <h2>Dari kreator yang sama</h2>
          </div>
          <a class="button button-outline button-small" href="profile.html?profile=${encodeURIComponent(ownerId)}">Semua karya</a>
        </div>
        <div class="dialog-projects">
          ${works.map((work) => {
            const thumbUrl = safeImageUrl(work.thumbnail);
            const saved = isBookmarked(work.id, session);
            const inner = `
              <div class="project-card-body">
                <div class="project-card-head">
                  <h3 class="project-card-title">${escapeHtml(work.title)}</h3>
                  <div class="project-card-tools">
                    <span class="project-card-year">${escapeHtml(formatDate(work.publishedAt))}</span>
                    <button class="bookmark-button work-bookmark${saved ? " saved" : ""}" data-bookmark="${escapeHtml(work.id)}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari" : "Simpan ke"} tersimpan" type="button">${saved ? "♥" : "♡"}</button>
                  </div>
                </div>
                <p class="project-card-summary">${escapeHtml(work.description || "")}</p>
                <div class="project-card-actions">
                  <a class="project-card-link" href="portfolio.html?id=${encodeURIComponent(work.id)}">Lihat detail <span aria-hidden="true">↗</span></a>
                </div>
              </div>
            `;
            return thumbUrl
              ? `<article class="project-card project-card-grid" data-work-id="${escapeHtml(work.id)}"><button class="project-thumb-btn" type="button" data-preview-src="${escapeHtml(thumbUrl)}" data-preview-title="${escapeHtml(work.title)}" aria-label="Perbesar ${escapeHtml(work.title)}"><img class="project-thumb" src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(work.title)}" loading="lazy"></button>${inner}</article>`
              : `<article class="project-card" data-work-id="${escapeHtml(work.id)}">${inner}</article>`;
          }).join("")}
        </div>
      </section>
    `;
  }

  function bindBookmarks() {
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
        if (button.classList.contains("button")) {
          button.classList.toggle("button-dark", !result.bookmarked);
          button.classList.toggle("button-outline", result.bookmarked);
        }
        button.textContent = button.classList.contains("button")
          ? (result.bookmarked ? "♥ Tersimpan" : "♡ Simpan")
          : (result.bookmarked ? "♥" : "♡");
        button.setAttribute("aria-pressed", String(result.bookmarked));
        button.setAttribute("aria-label", `${result.bookmarked ? "Hapus dari" : "Simpan ke"} tersimpan`);
        showToast(result.bookmarked ? "Portofolio disimpan." : "Portofolio dihapus dari tersimpan.");
      });
    });
  }

  function renderPortfolio(portfolioId) {
    const work = getPortfolioById(portfolioId);
    if (!work) {
      renderMissing();
      return;
    }

    const owner = getProfileById(work.ownerId);
    const session = getSession();
    const canEdit = canEditPortfolio(work, session);
    const isOwner = Boolean(session && getProfileByOwnerEmail(session.email)?.id === work.ownerId);
    const saved = isBookmarked(work.id, session);

    document.title = `${work.title} — RuangKarya`;

    const thumbUrl = safeImageUrl(work.thumbnail);
    const demoUrl = safeUrl(work.demoUrl);
    const repoUrl = safeUrl(work.repositoryUrl);
    const techMarkup = (work.technologies || []).length
      ? `<div class="portfolio-detail-tags">${work.technologies.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join("")}</div>`
      : "";

    const coverMarkup = thumbUrl
      ? `<div class="portfolio-detail-cover"><button class="portfolio-detail-thumb" type="button" data-preview-src="${escapeHtml(thumbUrl)}" data-preview-title="${escapeHtml(work.title)}" aria-label="Perbesar ${escapeHtml(work.title)}"><img src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(work.title)}"></button></div>`
      : `<div class="portfolio-detail-cover portfolio-detail-cover-empty"><span>${escapeHtml(work.category)}</span></div>`;

    const ownerMarkup = owner ? `
      <a class="portfolio-owner" href="profile.html?profile=${encodeURIComponent(owner.id)}">
        <img class="portfolio-owner-avatar" src="${avatarImage(owner)}" alt="Foto ${escapeHtml(owner.name)}">
        <span class="portfolio-owner-text">
          <strong>${escapeHtml(owner.name)}</strong>
          <small>${escapeHtml(owner.role || owner.category || "Kreator RuangKarya")}</small>
        </span>
        <span class="portfolio-owner-arrow" aria-hidden="true">↗</span>
      </a>
    ` : "";

    root.innerHTML = `
      <div class="portfolio-detail-top">
        <a class="text-button" href="${owner ? `profile.html?profile=${encodeURIComponent(owner.id)}` : "index.html#direktori"}">← ${owner ? "Kembali ke profil" : "Kembali ke direktori"}</a>
      </div>

      <article class="settings-card portfolio-detail">
        <p class="eyebrow">${escapeHtml(work.category)}</p>
        <h1 class="portfolio-detail-title">${escapeHtml(work.title)}</h1>
        <p class="portfolio-detail-meta">Dipublikasikan ${escapeHtml(formatDate(work.publishedAt))}</p>
        ${coverMarkup}
        <div class="portfolio-detail-actions">
          <button class="button ${saved ? "button-outline" : "button-dark"} button-small" data-bookmark="${escapeHtml(work.id)}" type="button" aria-pressed="${saved}">${saved ? "♥ Tersimpan" : "♡ Simpan"}</button>
          ${demoUrl ? `<a class="button button-outline button-small" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Lihat Demo ↗</a>` : ""}
          ${repoUrl ? `<a class="button button-outline button-small" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">Repository ↗</a>` : ""}
          ${canEdit ? `<a class="button button-outline button-small" href="index.html?editPortfolio=${encodeURIComponent(work.id)}">Edit Portofolio</a>` : ""}
          ${canEdit ? `<button class="button button-outline button-small admin-chip danger" id="portfolio-delete-btn" type="button">Hapus</button>` : ""}
        </div>
        <p class="portfolio-detail-desc">${escapeHtml(work.description || "")}</p>
        ${techMarkup}
        ${ownerMarkup}
      </article>

      ${owner ? `
      <section class="settings-card">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">KREATOR</p>
            <h2>Kenali pembuatnya</h2>
          </div>
          ${isOwner ? `<a class="button button-outline button-small" href="index.html?addPortfolio=1">+ Tambah Portofolio</a>` : ""}
        </div>
        ${renderSocialSection(owner, session)}
      </section>` : ""}

      ${owner ? renderRelated(owner.id, work.id, session) : ""}
    `;

    root.querySelectorAll("[data-preview-src]").forEach((button) => {
      button.addEventListener("click", () => {
        const src = safeImageUrl(button.dataset.previewSrc);
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = button.dataset.previewTitle || "Pratinjau karya";
        lightboxCaption.textContent = button.dataset.previewTitle || "";
        lightboxDialog.showModal();
      });
    });

    bindBookmarks();

    if (owner) {
      bindSocialSection(root, owner, () => renderPortfolio(work.id));
    }

    const deleteBtn = root.querySelector("#portfolio-delete-btn");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        if (!window.confirm(`Hapus portofolio "${work.title}"? Tindakan ini tidak dapat dibatalkan.`)) {
          return;
        }
        if (!deletePortfolioRecord(work.id)) {
          showToast("Gagal menghapus portofolio.");
          return;
        }
        showToast("Portofolio dihapus.");
        if (owner) window.location.href = `profile.html?profile=${encodeURIComponent(owner.id)}`;
        else window.location.href = "index.html#direktori";
      });
    }
  }

  lightboxDialog.querySelector("#lightbox-close").addEventListener("click", () => lightboxDialog.close());
  lightboxDialog.addEventListener("click", (event) => {
    if (event.target === lightboxDialog) lightboxDialog.close();
  });

  renderTopbarUI();
  const portfolioId = new URLSearchParams(window.location.search).get("id");
  if (portfolioId) renderPortfolio(portfolioId);
  else renderMissing();

  window.addEventListener("pageshow", renderTopbarUI);
})();
