# AGENTS.md — Panduan Proyek RuangKarya

Dokumen ini menjadi acuan arsitektur, gaya visual, dan konvensi kode bagi kontributor maupun coding agent yang bekerja di repository **RuangKarya**.

## 1. Ikhtisar & Batasan Teknis

- **Stack:** 100% website statis (**HTML5 + CSS3 + Vanilla JavaScript**).
- **Zero Build Tool:** Tidak menggunakan bundler, preprocessor, framework JS, atau backend server. Semua perubahan harus langsung berjalan saat dibuka lewat static server (mis. `python -m http.server`) maupun hosting statis (**Vercel Free** / **Cloudflare Pages Free**).
- **Persistensi:** Seluruh state pengguna (profil tersimpan, akun demo lokal, profil buatan pengguna, override admin) disimpan di `localStorage` browser melalui helper di `js/core/storage.js`.
- **Kompatibilitas Script:** Gunakan tag `<script defer src="...">` berurutan dengan namespace bersama `window.RK` (tanpa `type="module"`), sehingga tetap aman dijalankan baik lewat HTTP maupun `file://`.

## 2. Struktur Repository

```text
RuangKarya/
├── index.html                 # Halaman utama direktori & modal portofolio
├── auth.html                  # Halaman Sign In & Sign Up demo
├── settings.html              # Halaman pengaturan akun, Portofolio Saya, & Backup JSON
├── 404.html                   # Halaman error 404 statis
├── AGENTS.md                  # Panduan proyek ini
├── README.md                  # Dokumentasi pengguna & deployment
├── assets/
│   ├── favicon.svg            # Ikon brand "r." terpusat
│   └── samples/               # Gambar contoh karya statis (.svg/.webp)
├── css/
│   ├── tokens.css             # Variabel warna, tipografi, & base reset
│   └── styles.css             # Komponen UI, layout responsif, modal, & @media print
└── js/
    ├── core/
    │   ├── storage.js         # localStorage JSON, escapeHtml, safeUrl, safeImageUrl, kompresi gambar Canvas
    │   └── session.js         # Sesi login lokal, render topbar konsisten, & toast
    ├── data/
    │   └── profiles.js        # Kategori, preset, status ketersediaan, & data 12 profil awal
    └── pages/
        ├── directory.js       # Logika direktori, multi-filter, modal portofolio, share/deep-link, & edit
        ├── auth.js            # Logika autentikasi & pendaftaran lokal
        └── settings.js        # Logika pengaturan akun, manajemen portofolio, & ekspor/impor JSON
```

## 3. Aturan Gaya Visual (Jangan Mengubah Style)

Pertahankan identitas editorial hangat **RuangKarya** di `css/tokens.css` dan `css/styles.css`:

- **Palet Warna:**
  - `--paper: #f7f5f0` (latar utama)
  - `--cream: #eeeadf` (hero & permukaan aksen)
  - `--sand: #e7dfd0` (latar avatar/aksen hangat)
  - `--ink: #292b25` (teks utama & tombol gelap)
  - `--olive: #626c4c` (aksen utama, badge aktif, link aksi)
  - `--muted: #7b7c72` (teks sekunder)
  - `--line: #e6e2d9` (garis batas tipis `1px`)
- **Tipografi:** `Playfair Display` (`--serif`) untuk judul/nama editorial dan `DM Sans` (`--sans`) untuk teks UI.
- **Larangan Style:** Jangan mengubah ke dark-theme default, jangan memakai warna neon/gradien mencolok, dan jangan menambahkan framework CSS eksternal (Tailwind, Bootstrap, dll.).

## 4. Konvensi Kode & Keamanan Statis

1. **Sanitasi XSS Wajib:**
   - Setiap teks dinamis yang masuk ke template HTML (`innerHTML`) wajib dibersihkan dengan `RK.escapeHtml(...)`.
   - Setiap URL eksternal (`website`, `social`, `project.url`) wajib melewati `RK.safeUrl(...)` (hanya `http:` / `https:`) dan link eksternal memakai `target="_blank" rel="noopener noreferrer"`.
   - Sumber gambar (`avatarImage`, `project.image`) wajib divalidasi lewat `RK.safeImageUrl(...)` (hanya path relatif aman `assets/...`, `http(s):`, atau `data:image/(png|jpeg|webp|svg+xml)...`).
2. **Batas Ukuran Gambar di `localStorage`:**
   - Setiap upload gambar lokal (foto profil / screenshot karya) wajib dikompres lewat `RK.compressImageFile(...)` menggunakan `<canvas>` agar ukuran tetap ringan dan tidak memenuhi kuota `localStorage`.
3. **Aksesibilitas & Responsivitas:**
   - Kartu profil yang dapat diklik harus mendukung keyboard (`tabindex="0"`, `Enter`/`Space`) tanpa membuat nested interactive button yang tidak valid.
   - Modal menggunakan elemen native `<dialog>` dengan penutupan via tombol `×`, klik backdrop, dan `Escape`.
   - Hormati `@media (prefers-reduced-motion: reduce)` dan pastikan nol horizontal overflow pada `375px`, `768px`, serta `1280px`.

## 5. Checklist Verifikasi Sebelum Selesai

Setiap perubahan wajib diuji melalui server statis lokal (mis. `python -m http.server`):
- [ ] **0 console errors** dan **0 failed network requests (404)** di `index.html`, `auth.html`, `settings.html`, dan `404.html`.
- [ ] Alur inti berjalan: pencarian, filter kategori + ketersediaan + lokasi, bar filter aktif, buka modal lewat klik kartu, lightbox screenshot karya, tombol `Bagikan ↗` & deep-link `?profile=<id>`, buat/edit portofolio dengan upload/URL gambar, pengaturan & ekspor/impor JSON, serta mode admin.
- [ ] Tata letak responsif bersih di `1280px`, `768px`, dan `375px` tanpa overflow horizontal.
