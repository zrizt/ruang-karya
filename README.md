# RuangKarya

**RuangKarya** adalah website statis direktori komunitas dan etalase portofolio kreatif untuk menemukan talenta, melihat karya pilihan beserta screenshot-nya, dan membagikan profil. Proyek ini dibuat untuk tugas mata kuliah **Pemrograman Website** menggunakan HTML, CSS, dan Vanilla JavaScript tanpa framework atau backend server.

## Fitur Utama

- **Kartu Profil Interaktif & Deep-Link:** Klik area mana saja pada kartu (atau tekan `Enter` saat fokus) untuk membuka modal portofolio, dan bagikan tautan langsung (`?profile=<id>`) lewat tombol **Bagikan ↗**.
- **Kustomisasi Foto Profil, Sampul & Screenshot Karya:** Unggah foto profil, gambar sampul, dan screenshot karya dari perangkat (dikompres otomatis via `<canvas>`) atau tempel URL gambar, lengkap dengan **Pratinjau Kartu Real-time** dan lightbox screenshot.
- **Filter Multi-Kriteria yang Jelas:** Pencarian kata kunci (`Ctrl + K` / `⌘ + K`) dengan tombol hapus cepat (`×`), filter **Bidang** & **Tersimpan**, filter **Status Ketersediaan**, filter **Lokasi/Kota**, pengurutan (**Pilihan Utama**, **Nama A–Z**, **Karya Terbanyak**, **Terbaru**), serta bar **Filter Aktif**.
- **Cetak / Simpan Portofolio PDF:** Tombol **Cetak / PDF** di modal portofolio memakai `@media print` untuk mencetak ringkasan profil dan karya secara rapi.
- **Autentikasi Demo, Buat & Edit Portofolio:** Halaman `auth.html` mendukung **Sign Up**, **Sign In**, dan akun demo (**Pengguna** & **Admin**). Pengguna yang masuk dapat menambah dan mengedit portofolio miliknya.
- **Halaman Pengaturan (`settings.html`):** Kelola akun lokal, **Portofolio Saya** (Lihat, Edit, Salin Link, Hapus), serta **Ekspor / Impor Data (.json)**.

## Struktur Repository

```text
RuangKarya/
├── index.html                 # Halaman utama direktori & modal portofolio
├── auth.html                  # Halaman Sign In & Sign Up
├── settings.html              # Halaman Pengaturan akun, Portofolio Saya, & Backup JSON
├── 404.html                   # Halaman error 404 statis
├── AGENTS.md                  # Panduan arsitektur, aturan UI, & konvensi kode
├── README.md                  # Dokumentasi proyek & panduan deployment
├── assets/
│   ├── favicon.svg            # Ikon brand "r." terpusat
│   └── samples/               # Contoh screenshot karya statis (.svg)
├── css/
│   ├── tokens.css             # Variabel warna, tipografi, & base reset
│   └── styles.css             # Styling UI, direktori, modal, preview, & @media print
└── js/
    ├── core/
    │   ├── storage.js         # localStorage, sanitasi HTML/URL, & kompresi gambar Canvas
    │   └── session.js         # Sesi demo, render topbar konsisten, & toast
    ├── data/
    │   └── profiles.js        # Kategori, preset, status ketersediaan, & 12 profil awal
    └── pages/
        ├── directory.js       # Direktori, multi-filter, modal portofolio, share, & edit
        ├── auth.js            # Logika autentikasi & pendaftaran demo
        └── settings.js        # Logika pengaturan akun, portofolio saya, & ekspor/impor JSON
```

## Akun Demo

| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| Pengguna | `pengguna@ruangkarya.id` | `pengguna123` |
| Admin | `admin@ruangkarya.id` | `admin12345` |

> **Catatan:** Semua akun baru, foto/screenshot unggahan, dan pengaturan disimpan di `localStorage` browser (dapat dicadangkan lewat Ekspor/Impor JSON di `settings.html`).

## Menjalankan Secara Lokal

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Deployment Gratis via GitHub

### Vercel (Free Hobby Plan)
1. Push repository ini ke GitHub.
2. Di [Vercel](https://vercel.com), pilih **Add New Project** → import repository.
3. **Framework Preset:** `Other` | **Build Command:** *(kosongkan)* | **Output Directory:** `.`.
4. Klik **Deploy**.

### Cloudflare Pages (Free Plan)
1. Push repository ini ke GitHub.
2. Di **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, pilih repository.
3. **Framework preset:** `None` | **Build command:** *(kosongkan)* | **Build output directory:** `/`.
4. Klik **Save and Deploy**.
