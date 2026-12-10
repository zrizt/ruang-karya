# RuangKarya

**RuangKarya** adalah website statis direktori komunitas dan etalase portofolio kreatif untuk menemukan talenta, melihat karya pilihan beserta screenshot-nya, dan membagikan profil. Proyek ini dibuat untuk tugas mata kuliah **Pemrograman Website** menggunakan HTML, CSS, dan Vanilla JavaScript tanpa framework atau backend server.

## Fitur Utama

- **Kartu Profil Interaktif & Deep-Link:** Klik area mana saja pada kartu (atau tekan `Enter` saat fokus) untuk membuka modal portofolio, dan bagikan tautan langsung (`?profile=<id>`) lewat tombol **Bagikan ↗**.
- **Halaman Profil Khusus (`profile.html?profile=<id>`):** Setiap kreator memiliki halaman profil dengan cover, avatar, bio, keahlian, tautan sosial, statistik, dan seluruh koleksi portofolionya.
- **Portofolio sebagai Entitas Terpisah:** Setiap karya punya halaman detail (`portfolio.html?id=<id>`) dengan thumbnail lightbox, teknologi, tautan demo/repo, kreator, dan karya terkait. Portofolio dibuat/diedit lewat dialog di direktori (`?addPortfolio=1` / `?editPortfolio=<id>`).
- **Satu Akun = Satu Identitas:** Username unik (3–20 karakter, huruf/angka/titik/garis bawah) dan pembuatan profil kedua dicegah. Data lama dengan profil ganda digabung secara non-destruktif saat pertama dimuat.
- **Sistem Mengikuti (Follow):** Tombol **Ikuti / Mengikuti** dengan hitungan pengikut & mengikuti yang dihitung dinamis, daftar identitas yang dapat diperiksa, pencegahan mengikuti diri sendiri, dan data yang tersimpan di browser.
- **Portofolio Tersimpan per Akun:** Tekan ikon hati (♡) pada karya untuk menyimpannya; halaman `saved.html` menampilkan daftar tersimpan milik akun yang sedang masuk.
- **Jelajah Kategori:** Halaman `categories.html` menampilkan jumlah kreator dan portofolio per bidang, lalu menautkan ke direktori yang sudah tersaring (`?category=<nama>`).
- **Kustomisasi Foto Profil, Cover & Screenshot Karya:** Unggah foto profil, gambar cover, dan thumbnail karya dari perangkat (dikompres otomatis via `<canvas>`) atau tempel URL gambar, lengkap dengan **Pratinjau Kartu Real-time** dan lightbox screenshot.
- **Filter Multi-Kriteria yang Jelas:** Pencarian kata kunci (`Ctrl + K` / `⌘ + K`) dengan tombol hapus cepat (`×`), filter **Bidang** & **Tersimpan**, filter **Status Ketersediaan**, filter **Lokasi/Kota**, pengurutan (**Pilihan Utama**, **Terbaru**, **Terlama**, **Nama A–Z**, **Paling Relevan**), serta bar **Filter Aktif**.
- **Cetak / Simpan Portofolio PDF:** Tombol **Cetak / PDF** di modal portofolio memakai `@media print` untuk mencetak ringkasan profil dan karya secara rapi.
- **Autentikasi Demo, Buat & Edit Portofolio:** Halaman `auth.html` mendukung **Sign Up**, **Sign In**, dan akun demo (**User** & **Admin**). Pengguna yang masuk dapat membuat identitas serta menambah dan mengedit portofolio miliknya.
- **Halaman Pengaturan (`settings.html`):** Kelola akun lokal, identitas & portofolio (Lihat, Edit, Salin Link, Hapus), statistik, serta **Ekspor / Impor Data (.json)** yang mencakup profil, portofolio, bookmark, dan relasi mengikuti.

## Struktur Repository

```text
RuangKarya/
├── index.html                 # Halaman utama direktori, modal profil, & dialog portofolio
├── auth.html                  # Halaman Sign In & Sign Up
├── settings.html              # Halaman Pengaturan akun, identitas & portofolio, & Backup JSON
├── profile.html               # Halaman profil kreator & koleksi portofolio
├── portfolio.html             # Halaman detail satu portofolio
├── saved.html                 # Portofolio tersimpan milik akun
├── categories.html            # Jelajah kategori bidang
├── 404.html                   # Halaman error 404 statis
├── AGENTS.md                  # Panduan arsitektur, aturan UI, & konvensi kode
├── README.md                  # Dokumentasi proyek & panduan deployment
├── assets/
│   ├── favicon.svg            # Ikon brand "r." terpusat
│   └── samples/               # Contoh screenshot karya statis (.svg)
├── css/
│   ├── tokens.css             # Variabel warna, tipografi, & base reset
│   └── styles.css             # Styling UI, direktori, modal, halaman baru, & @media print
└── js/
    ├── core/
    │   ├── storage.js         # localStorage, sanitasi HTML/URL, & kompresi gambar Canvas
    │   ├── session.js         # Sesi, identitas/portofolio/bookmark, migrasi, topbar, & toast
    │   └── social.js          # Relasi mengikuti, hitungan, & komponen sosial
    ├── data/
    │   └── profiles.js        # Kategori, preset, 12 profil awal, portofolio, & follow awal
    └── pages/
        ├── directory.js       # Direktori, filter, modal, dialog portofolio, admin, & share
        ├── auth.js            # Logika autentikasi & pendaftaran demo
        ├── profile.js         # Halaman profil kreator & koleksi portofolio
        ├── portfolio.js       # Detail portofolio, bookmark, edit/hapus
        ├── saved.js           # Daftar portofolio tersimpan per akun
        ├── categories.js      # Jelajah kategori & hitungan
        └── settings.js        # Pengaturan akun, portofolio, statistik, & ekspor/impor JSON
```

## Akun Demo

| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| User | `pengguna@ruangkarya.id` | `pengguna123` |
| Admin | `admin@ruangkarya.id` | `admin12345` |

> **Catatan:** Semua akun baru, foto/thumbnail unggahan, pengaturan, portofolio, bookmark, dan relasi mengikuti disimpan di `localStorage` browser (dapat dicadangkan lewat Ekspor/Impor JSON di `settings.html`).

## Batasan (Simulasi Statis)

RuangKarya adalah **website statis untuk tujuan pembelajaran**, bukan platform sosial produksi. Konsekuensi yang perlu dipahami:

- Data bersifat **per-browser dan per-perangkat**; tidak tersinkronisasi antar browser/perangkat.
- Autentikasi adalah **simulasi lokal** dan kata sandi tersimpan di `localStorage` tanpa enkripsi — jangan gunakan kata sandi pribadi.
- Pengguna lain tidak dapat melihat data yang Anda buat di perangkat mereka secara otomatis; berbagi hanya melalui deep-link lokal atau ekspor/impor JSON.
- Pemeriksaan kepemilikan data berjalan di sisi klien sehingga bukan batas keamanan nyata (data dapat diubah lewat DevTools).
- Kapasitas gambar dibatasi kuota `localStorage`; unggahan dikompres di browser (maks. 10 MB per file).
- Penanda "tersimpan" bersifat **per-akun** (berdasarkan email), sehingga akun berbeda memiliki daftar tersimpan masing-masing di perangkat yang sama.
- Username unik dan aturan satu identitas per akun dijalankan di sisi klien, bukan validasi server.
