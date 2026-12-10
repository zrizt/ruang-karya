(() => {
  const {
    CATEGORIES,
    escapeHtml,
    getAllProfiles,
    getAllPortfolios,
    renderTopbar
  } = window.RK;

  const root = document.querySelector("#categories-root");

  function renderTopbarUI() {
    renderTopbar({ containerSelector: "#categories-topbar-right", onSignOut: () => renderTopbarUI() });
  }

  function countByCategory(list) {
    const map = new Map();
    list.forEach((item) => {
      const key = item.category || "Lainnya";
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }

  function renderCategories() {
    renderTopbarUI();
    const profiles = getAllProfiles();
    const portfolios = getAllPortfolios();
    const profileCounts = countByCategory(profiles);
    const portfolioCounts = countByCategory(portfolios);

    const cards = CATEGORIES.map((category) => {
      const profileTotal = profileCounts.get(category) || 0;
      const portfolioTotal = portfolioCounts.get(category) || 0;
      return `
        <a class="category-card" href="index.html?category=${encodeURIComponent(category)}">
          <span class="category-card-name">${escapeHtml(category)}</span>
          <span class="category-card-meta">${profileTotal} kreator · ${portfolioTotal} portofolio</span>
          <span class="category-card-arrow" aria-hidden="true">↗</span>
        </a>
      `;
    }).join("");

    root.innerHTML = `
      <section class="settings-card">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">SEMUA BIDANG</p>
            <h2>${CATEGORIES.length} kategori</h2>
          </div>
          <a class="button button-outline button-small" href="index.html#direktori">Lihat seluruh direktori</a>
        </div>
        <div class="category-grid">${cards}</div>
      </section>
      <section class="settings-card">
        <div class="settings-card-head">
          <div>
            <p class="eyebrow">RINGKASAN</p>
            <h2>Komunitas dalam angka</h2>
          </div>
        </div>
        <div class="settings-stats">
          <div class="settings-stat"><strong>${profiles.length}</strong><span>Kreator</span></div>
          <div class="settings-stat"><strong>${portfolios.length}</strong><span>Portofolio</span></div>
          <div class="settings-stat"><strong>${CATEGORIES.length}</strong><span>Kategori</span></div>
        </div>
      </section>
    `;
  }

  window.addEventListener("pageshow", renderCategories);
  renderCategories();
})();
