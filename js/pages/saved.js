(() => {
  const {
    escapeHtml,
    safeUrl,
    safeImageUrl,
    avatarImage,
    showToast,
    getSession,
    getProfileById,
    getBookmarkedPortfolios,
    toggleBookmark,
    renderTopbar
  } = window.RK;

  const root = document.querySelector("#saved-root");

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("id-ID", { year: "numeric", month: "short" });
  }

  function renderTopbarUI() {
    renderTopbar({ containerSelector: "#saved-topbar-right", onSignOut: () => renderSaved() });
  }

  function renderSavedCard(work, session) {
    const owner = getProfileById(work.ownerId);
    const thumbUrl = safeImageUrl(work.thumbnail);
    const demoUrl = safeUrl(work.demoUrl);
    const ownerMarkup = owner
      ? `<a class="saved-owner" href="profile.html?profile=${encodeURIComponent(owner.id)}"><img src="${avatarImage(owner)}" alt="Foto ${escapeHtml(owner.name)}" loading="lazy"><span>${escapeHtml(owner.name)}</span></a>`
      : "";

    const thumbMarkup = thumbUrl
      ? `<a class="saved-thumb" href="portfolio.html?id=${encodeURIComponent(work.id)}"><img src="${escapeHtml(thumbUrl)}" alt="Screenshot ${escapeHtml(work.title)}" loading="lazy"></a>`
      : `<a class="saved-thumb saved-thumb-empty" href="portfolio.html?id=${encodeURIComponent(work.id)}"><span>${escapeHtml(work.category)}</span></a>`;

    return `
      <article class="saved-card" data-work-id="${escapeHtml(work.id)}">
        ${thumbMarkup}
        <div class="saved-card-body">
          <div class="saved-card-head">
            <p class="eyebrow">${escapeHtml(work.category)}</p>
            <span class="project-card-year">${escapeHtml(formatDate(work.publishedAt))}</span>
          </div>
          <h3 class="saved-card-title"><a href="portfolio.html?id=${encodeURIComponent(work.id)}">${escapeHtml(work.title)}</a></h3>
          <p class="saved-card-desc">${escapeHtml(work.description || "")}</p>
          <div class="saved-card-foot">
            ${ownerMarkup}
            <div class="saved-card-actions">
              ${demoUrl ? `<a class="project-card-link" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ""}
              <button class="bookmark-button work-bookmark saved" data-bookmark="${escapeHtml(work.id)}" aria-pressed="true" aria-label="Hapus dari tersimpan" type="button">♥</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderSaved() {
    renderTopbarUI();
    const session = getSession();

    if (!session) {
      root.innerHTML = `
        <section class="settings-card profile-missing">
          <p class="eyebrow">MASUK DIPERLUKAN</p>
          <h2>Masuk untuk melihat tersimpan.</h2>
          <p class="settings-card-desc">Daftar portofolio tersimpan terikat pada akun Anda. Masuk atau buat akun untuk mulai menyimpan karya.</p>
          <div class="settings-actions-row">
            <a class="button button-dark" href="auth.html?mode=signin">Sign In</a>
            <a class="button button-outline" href="auth.html?mode=signup">Buat Akun</a>
          </div>
        </section>
      `;
      return;
    }

    const works = getBookmarkedPortfolios(session);
    if (works.length === 0) {
      root.innerHTML = `
        <section class="settings-card profile-missing">
          <p class="eyebrow">BELUM ADA</p>
          <h2>Belum ada portofolio tersimpan.</h2>
          <p class="settings-card-desc">Tekan ikon hati (♡) pada karya kreator di direktori atau profil untuk menyimpannya ke sini.</p>
          <a class="button button-dark" href="index.html#direktori">Jelajahi direktori <span aria-hidden="true">↗</span></a>
        </section>
      `;
      return;
    }

    root.innerHTML = `
      <section class="settings-card">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">KOLEKSI ANDA</p>
            <h2>${works.length} portofolio tersimpan</h2>
          </div>
          <a class="button button-outline button-small" href="index.html#direktori">Tambah dari direktori</a>
        </div>
        <div class="saved-grid">${works.map((work) => renderSavedCard(work, session)).join("")}</div>
      </section>
    `;

    root.querySelectorAll("[data-bookmark]").forEach((button) => {
      button.addEventListener("click", () => {
        const result = toggleBookmark(button.dataset.bookmark, session);
        if (!result.ok) {
          showToast("Tidak dapat memperbarui daftar tersimpan.");
          return;
        }
        showToast("Portofolio dihapus dari tersimpan.");
        renderSaved();
      });
    });
  }

  window.addEventListener("pageshow", renderSaved);
  renderSaved();
})();
