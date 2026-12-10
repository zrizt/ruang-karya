window.RK = window.RK || {};

(() => {
  const CATEGORIES = [
    "Desain",
    "Teknologi",
    "Kreatif",
    "Bisnis",
    "Pendidikan",
    "Kesehatan",
    "Lingkungan",
    "Kuliner"
  ];

  const AVAILABILITY_OPTIONS = [
    "Terbuka untuk kolaborasi",
    "Tersedia untuk proyek",
    "Menerima konsultasi",
    "Sedang fokus proyek"
  ];

  const COVER_PRESETS = [
    "#929782",
    "#7e8b83",
    "#b89579",
    "#9a8c79",
    "#ad9a79",
    "#8c9a83",
    "#b78273",
    "#728978",
    "#91a078",
    "#a88791"
  ];

  const AVATAR_PRESETS = [
    "🐱", "🦊", "🍊", "🐻", "🐝", "📚", "🍓", "🐢",
    "🥑", "🦉", "🧩", "🦋", "🎨", "💻", "🌿", "☕"
  ];

  const INITIAL_PROFILES = [
    {
      id: "azka",
      name: "Azka Insan Rabbani",
      location: "Jakarta, Indonesia",
      role: "Product Designer yang merancang pengalaman digital lebih manusiawi.",
      category: "Desain",
      tags: ["Product Design", "Figma", "UX Research"],
      avatar: "🐱",
      avatarUrl: "",
      cover: "#929782",
      coverUrl: "",
      connections: "128 koneksi",
      featured: true,
      verified: true,
      availability: "Terbuka untuk kolaborasi",
      email: "azka@ruangkarya.id",
      links: {
        website: "https://nosera.web.id",
        linkedin: "https://linkedin.com"
      },
      projects: [
        {
          title: "Sistem Desain Koperasi Digital",
          year: "2026 · UI/UX",
          stack: "Figma · Design Tokens",
          summary: "Merancang komponen antarmuka aksesibel untuk 40+ koperasi lokal.",
          image: "assets/samples/karya-sistem-desain.svg",
          url: "https://nosera.web.id"
        },
        {
          title: "Alur Onboarding Edukasi Finansial",
          year: "2025 · Riset Produk",
          stack: "UX Research · Prototyping",
          summary: "Menyederhanakan pendaftaran pengguna baru sehingga tingkat selesai naik 34%.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya percaya desain yang baik dimulai dengan mendengarkan. Selama 6 tahun, saya membantu tim produk mengubah kebutuhan kompleks menjadi pengalaman digital yang terasa sederhana dan dekat."
    },
    {
      id: "irpan",
      name: "Ahmad Irfan",
      location: "Jakarta Barat, Indonesia",
      role: "Software Engineer membangun produk yang berdampak dan mudah digunakan.",
      category: "Teknologi",
      tags: ["Frontend", "React", "Accessibility"],
      avatar: "🦊",
      avatarUrl: "",
      cover: "#7e8b83",
      coverUrl: "",
      connections: "96 koneksi",
      featured: true,
      verified: true,
      availability: "Tersedia untuk proyek",
      email: "irfan@ruangkarya.id",
      links: {
        github: "https://github.com",
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Katalog UMKM Tanpa Kode",
          year: "2026 · Web App",
          stack: "HTML · Vanilla JS · PWA",
          summary: "Membangun etalase toko ringan yang cepat diakses di jaringan seluler.",
          image: "assets/samples/karya-katalog-umkm.svg",
          url: "https://github.com"
        },
        {
          title: "Audit Aksesibilitas Web Kampus",
          year: "2025 · Frontend",
          stack: "WCAG 2.1 · ARIA",
          summary: "Memperbaiki navigasi keyboard dan kontras warna di portal mahasiswa.",
          image: "",
          url: ""
        }
      ],
      bio: "Engineer yang senang merawat detail — dari aksesibilitas sampai performa. Saat ini saya membangun produk web untuk membantu bisnis kecil berkembang."
    },
    {
      id: "rafli",
      name: "Muhammad Rafli",
      location: "BSD, Indonesia",
      role: "Brand Strategist merangkai cerita yang membuat sebuah brand diingat.",
      category: "Kreatif",
      tags: ["Branding", "Storytelling", "Strategy"],
      avatar: "🍊",
      avatarUrl: "",
      cover: "#b89579",
      coverUrl: "",
      connections: "214 koneksi",
      featured: true,
      verified: true,
      availability: "Menerima konsultasi",
      email: "rafli@ruangkarya.id",
      links: {
        linkedin: "https://linkedin.com"
      },
      projects: [
        {
          title: "Identitas Brand Kopi Nusantara",
          year: "2026 · Brand Strategy",
          stack: "Brand Guidelines · Packaging",
          summary: "Menyusun narasi merek dan panduan komunikasi kemasan untuk ekspor.",
          image: "assets/samples/karya-kopi-nusantara.svg",
          url: "https://nosera.web.id"
        }
      ],
      bio: "Saya membantu brand menemukan suaranya dan bercerita dengan jujur. Kolaborasi terbaik bagi saya selalu dimulai dari rasa ingin tahu dan secangkir kopi."
    },
    {
      id: "rizki",
      name: "Rizki Ramadani",
      location: "Jakarta, Indonesia",
      role: "Fotografer dan art director dengan perhatian pada cerita sehari-hari.",
      category: "Kreatif",
      tags: ["Fotografi", "Art Direction", "Visual"],
      avatar: "🐻",
      avatarUrl: "",
      cover: "#9a8c79",
      coverUrl: "",
      connections: "87 koneksi",
      featured: false,
      verified: true,
      availability: "Tersedia untuk proyek",
      email: "rizki@ruangkarya.id",
      links: {
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Seri Foto Pengrajin Kota",
          year: "2026 · Editorial",
          stack: "Documentary · Art Direction",
          summary: "Dokumentasi visual keseharian bengkel kerja dan studio kreatif independen.",
          image: "",
          url: ""
        }
      ],
      bio: "Fotografer yang tertarik pada manusia, ruang, dan hal-hal kecil yang sering luput. Saya bekerja bersama tim kreatif untuk membuat visual yang punya rasa."
    },
    {
      id: "nabila",
      name: "Nabila Putri",
      location: "Bandung, Indonesia",
      role: "Wirausaha sosial membantu usaha lokal tumbuh dengan strategi yang berkelanjutan.",
      category: "Bisnis",
      tags: ["Kewirausahaan", "Strategi Bisnis", "UMKM"],
      avatar: "🐝",
      avatarUrl: "",
      cover: "#ad9a79",
      coverUrl: "",
      connections: "153 koneksi",
      featured: true,
      verified: true,
      availability: "Terbuka untuk kolaborasi",
      email: "nabila@ruangkarya.id",
      links: {
        linkedin: "https://linkedin.com"
      },
      projects: [
        {
          title: "Program Inkubasi Pengrajin Tekstil",
          year: "2025 · Pendampingan",
          stack: "Business Model · Mentorship",
          summary: "Membantu 25 usaha rumahan menyusun harga pokok dan pemasaran digital.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya mendampingi usaha kecil membangun model bisnis yang sehat sekaligus memberi dampak baik bagi komunitas."
    },
    {
      id: "dimas",
      name: "Dimas Pratama",
      location: "Yogyakarta, Indonesia",
      role: "Pendidik dan perancang pengalaman belajar yang menyenangkan.",
      category: "Pendidikan",
      tags: ["Pendidikan", "Kurikulum", "EdTech"],
      avatar: "📚",
      avatarUrl: "",
      cover: "#8c9a83",
      coverUrl: "",
      connections: "102 koneksi",
      featured: false,
      verified: true,
      availability: "Terbuka untuk kolaborasi",
      email: "dimas@ruangkarya.id",
      links: {
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Modul Literasi Web Dasar",
          year: "2026 · Kurikulum",
          stack: "HTML · CSS · Workshop",
          summary: "Panduan belajar interaktif HTML & CSS untuk siswa SMK dan pemula.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya merancang materi dan pengalaman belajar yang inklusif, praktis, dan mudah diakses oleh semua orang."
    },
    {
      id: "salma",
      name: "Salma Azzahra",
      location: "Surabaya, Indonesia",
      role: "Ahli gizi mengubah informasi kesehatan menjadi kebiasaan sehari-hari.",
      category: "Kesehatan",
      tags: ["Nutrisi", "Wellness", "Edukasi Kesehatan"],
      avatar: "🍓",
      avatarUrl: "",
      cover: "#b78273",
      coverUrl: "",
      connections: "119 koneksi",
      featured: true,
      verified: true,
      availability: "Menerima konsultasi",
      email: "salma@ruangkarya.id",
      links: {
        linkedin: "https://linkedin.com"
      },
      projects: [
        {
          title: "Panduan Bekal Sehat Pekerja",
          year: "2026 · Publikasi",
          stack: "Nutrition · Infografis",
          summary: "Seri infografis dan rencana menu mingguan dengan bahan pasar tradisional.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya percaya hidup sehat berawal dari langkah sederhana. Senang berbagi pengetahuan gizi yang berbasis bukti dan mudah dipraktikkan."
    },
    {
      id: "bagas",
      name: "Bagas Wicaksono",
      location: "Denpasar, Indonesia",
      role: "Penggerak komunitas lingkungan untuk kota dan pesisir yang lebih lestari.",
      category: "Lingkungan",
      tags: ["Konservasi", "Ekonomi Sirkular", "Komunitas"],
      avatar: "🐢",
      avatarUrl: "",
      cover: "#728978",
      coverUrl: "",
      connections: "76 koneksi",
      featured: false,
      verified: true,
      availability: "Terbuka untuk kolaborasi",
      email: "bagas@ruangkarya.id",
      links: {
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Peta Bank Sampah Komunitas",
          year: "2025 · Inisiatif Warga",
          stack: "Community Mapping · GIS",
          summary: "Mengumpulkan data titik daur ulang aktif bersama relawan daerah.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya bekerja bersama warga dan relawan untuk membangun kebiasaan ramah lingkungan yang berdampak jangka panjang."
    },
    {
      id: "maya",
      name: "Maya Lestari",
      location: "Semarang, Indonesia",
      role: "Koki dan pemilik usaha kuliner yang mengangkat bahan pangan lokal.",
      category: "Kuliner",
      tags: ["Kuliner", "Pangan Lokal", "Pengembangan Produk"],
      avatar: "🥑",
      avatarUrl: "",
      cover: "#91a078",
      coverUrl: "",
      connections: "134 koneksi",
      featured: true,
      verified: true,
      availability: "Sedang fokus proyek",
      email: "maya@ruangkarya.id",
      links: {
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Menu Musim Panen Jawa Tengah",
          year: "2026 · Riset Kuliner",
          stack: "Local Sourcing · Menu R&D",
          summary: "Kolaborasi menu musiman bersama petani rempah dan umbi lokal.",
          image: "",
          url: ""
        }
      ],
      bio: "Dapur saya menjadi tempat bereksperimen dengan resep, cerita, dan bahan lokal. Saya ingin kuliner Indonesia semakin dikenal."
    },
    {
      id: "arya",
      name: "Arya Mahendra",
      location: "Jakarta, Indonesia",
      role: "Peneliti UX menyatukan kebutuhan pengguna dan keputusan produk.",
      category: "Desain",
      tags: ["UX Research", "Usability", "Figma"],
      avatar: "🦉",
      avatarUrl: "",
      cover: "#8a8b77",
      coverUrl: "",
      connections: "91 koneksi",
      featured: false,
      verified: true,
      availability: "Tersedia untuk proyek",
      email: "arya@ruangkarya.id",
      links: {
        linkedin: "https://linkedin.com"
      },
      projects: [
        {
          title: "Studi Kegunaan Layanan Publik",
          year: "2025 · Usability Testing",
          stack: "User Interview · Heuristic Audit",
          summary: "Pengujian alur formulir digital bersama 18 responden lintas usia.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya membantu tim memahami masalah pengguna sebelum merancang solusi, melalui riset yang terukur dan kolaboratif."
    },
    {
      id: "kevin",
      name: "Kevin Santoso",
      location: "Malang, Indonesia",
      role: "Data analyst mengubah data menjadi keputusan yang lebih jelas.",
      category: "Teknologi",
      tags: ["Analitik Data", "Python", "Visualisasi"],
      avatar: "🧩",
      avatarUrl: "",
      cover: "#81928e",
      coverUrl: "",
      connections: "112 koneksi",
      featured: false,
      verified: true,
      availability: "Menerima konsultasi",
      email: "kevin@ruangkarya.id",
      links: {
        github: "https://github.com"
      },
      projects: [
        {
          title: "Dasbor Retensi Komunitas Belajar",
          year: "2026 · Data Viz",
          stack: "Python · SQL · Charts",
          summary: "Memetakan pola keaktifan peserta kelas daring agar mentor lebih sigap.",
          image: "",
          url: "https://github.com"
        }
      ],
      bio: "Saya senang menyederhanakan data yang rumit menjadi insight yang bisa digunakan oleh tim produk dan bisnis."
    },
    {
      id: "putri",
      name: "Putri Anindya",
      location: "Bogor, Indonesia",
      role: "Ilustrator editorial yang bercerita lewat bentuk dan warna.",
      category: "Kreatif",
      tags: ["Ilustrasi", "Editorial", "Procreate"],
      avatar: "🦋",
      avatarUrl: "",
      cover: "#a88791",
      coverUrl: "",
      connections: "167 koneksi",
      featured: true,
      verified: true,
      availability: "Tersedia untuk proyek",
      email: "putri@ruangkarya.id",
      links: {
        website: "https://nosera.web.id"
      },
      projects: [
        {
          title: "Sampul Antologi Cerita Pendek",
          year: "2026 · Ilustrasi",
          stack: "Procreate · Editorial Print",
          summary: "Rangkaian ilustrasi botani dan karakter untuk penerbit independen.",
          image: "",
          url: ""
        }
      ],
      bio: "Saya membuat ilustrasi untuk publikasi, kampanye, dan brand yang ingin menyampaikan cerita dengan hangat."
    }
  ];

  INITIAL_PROFILES.forEach((profile) => {
    if (!profile.username) profile.username = profile.id;
  });

  function yearToDate(label, fallbackYear = 2025) {
    const match = String(label || "").match(/(\d{4})/);
    const year = match ? Number(match[1]) : fallbackYear;
    return `${year}-01-01T00:00:00.000Z`;
  }

  const INITIAL_PORTFOLIOS = INITIAL_PROFILES.flatMap((profile) =>
    (profile.projects || []).map((project, index) => ({
      id: `${profile.id}-w${index + 1}`,
      ownerId: profile.id,
      title: project.title,
      description: project.summary,
      category: profile.category,
      thumbnail: project.image || "",
      technologies: String(project.stack || "")
        .split(/[·|,]/)
        .map((item) => item.trim())
        .filter(Boolean),
      demoUrl: project.url || "",
      repositoryUrl: "",
      publishedAt: yearToDate(project.year),
      createdAt: yearToDate(project.year),
      updatedAt: yearToDate(project.year)
    }))
  );

  const INITIAL_FOLLOWS = [
    { followerId: "azka", followingId: "rafli" },
    { followerId: "azka", followingId: "putri" },
    { followerId: "azka", followingId: "nabila" },
    { followerId: "irfan", followingId: "azka" },
    { followerId: "irfan", followingId: "nabila" },
    { followerId: "irfan", followingId: "kevin" },
    { followerId: "rafli", followingId: "azka" },
    { followerId: "rafli", followingId: "maya" },
    { followerId: "rizki", followingId: "azka" },
    { followerId: "rizki", followingId: "putri" },
    { followerId: "rizki", followingId: "rafli" },
    { followerId: "nabila", followingId: "azka" },
    { followerId: "nabila", followingId: "irfan" },
    { followerId: "nabila", followingId: "salma" },
    { followerId: "dimas", followingId: "irfan" },
    { followerId: "dimas", followingId: "arya" },
    { followerId: "salma", followingId: "nabila" },
    { followerId: "salma", followingId: "maya" },
    { followerId: "salma", followingId: "dimas" },
    { followerId: "bagas", followingId: "nabila" },
    { followerId: "bagas", followingId: "maya" },
    { followerId: "maya", followingId: "rafli" },
    { followerId: "maya", followingId: "salma" },
    { followerId: "maya", followingId: "bagas" },
    { followerId: "arya", followingId: "azka" },
    { followerId: "arya", followingId: "irfan" },
    { followerId: "kevin", followingId: "irfan" },
    { followerId: "kevin", followingId: "arya" },
    { followerId: "kevin", followingId: "dimas" },
    { followerId: "putri", followingId: "azka" },
    { followerId: "putri", followingId: "rizki" },
    { followerId: "putri", followingId: "rafli" },
    { followerId: "putri", followingId: "maya" }
  ];

  Object.assign(window.RK, {
    CATEGORIES,
    AVAILABILITY_OPTIONS,
    COVER_PRESETS,
    AVATAR_PRESETS,
    INITIAL_PROFILES,
    INITIAL_PORTFOLIOS,
    INITIAL_FOLLOWS,
    yearToDate
  });
})();
