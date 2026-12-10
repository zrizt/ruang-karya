window.RK = window.RK || {};

(() => {
  const STORAGE_KEYS = {
    role: "ruangkarya-demo-role",
    name: "ruangkarya-demo-name",
    email: "ruangkarya-demo-email",
    users: "ruangkarya-demo-users",
    saved: "ruangkarya-saved-profiles",
    custom: "ruangkarya-custom-profiles",
    overrides: "ruangkarya-profile-overrides",
    deleted: "ruangkarya-deleted-profiles",
    follows: "ruangkarya-follows",
    portfolios: "ruangkarya-portfolios",
    portfolioOverrides: "ruangkarya-portfolio-overrides",
    deletedPortfolios: "ruangkarya-deleted-portfolios",
    bookmarks: "ruangkarya-bookmarks",
    dataVersion: "ruangkarya-data-version"
  };

  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      window.RK.showToast?.("Penyimpanan browser penuh atau dibatasi.");
      return false;
    }
  }

  function escapeHtml(text) {
    return String(text ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function safeColor(color) {
    return /^#[0-9a-f]{3,8}$/i.test(String(color || "").trim()) ? color.trim() : "#929782";
  }

  function safeUrl(rawUrl) {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
    } catch {
      return "";
    }
  }

  function safeImageUrl(rawUrl) {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";
    if (/^assets\/[a-zA-Z0-9_./-]+$/.test(trimmed) && !trimmed.includes("..")) {
      return trimmed;
    }
    if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
    if (/^data:image\/svg\+xml;charset=utf-8,/.test(trimmed)) {
      return trimmed;
    }
    return safeUrl(trimmed);
  }

  function buildEmojiAvatar(icon, background) {
    const safeBg = safeColor(background);
    const safeIcon = escapeHtml(icon || "✳");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="${safeBg}"/><circle cx="64" cy="64" r="48" fill="#ffffff" fill-opacity=".28"/><text x="64" y="82" text-anchor="middle" font-size="58">${safeIcon}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function avatarImage(profileOrIcon, fallbackBg) {
    if (profileOrIcon && typeof profileOrIcon === "object") {
      const customImg = safeImageUrl(profileOrIcon.avatarUrl);
      if (customImg) return customImg;
      return buildEmojiAvatar(profileOrIcon.avatar, profileOrIcon.cover);
    }
    return buildEmojiAvatar(profileOrIcon, fallbackBg);
  }

  function coverStyle(profile) {
    const color = safeColor(profile?.cover);
    const coverImg = safeImageUrl(profile?.coverUrl);
    if (!coverImg) return `--cover:${color}`;
    const safeCssUrl = coverImg.replaceAll("'", "%27").replaceAll('"', "%22");
    return `--cover:${color};background-image:linear-gradient(rgba(41,43,37,.16),rgba(41,43,37,.36)),url('${safeCssUrl}')`;
  }

  async function compressImageFile(file, maxDimension = 640, quality = 0.82) {
    if (!file || !file.type.startsWith("image/")) {
      throw new Error("File harus berupa gambar.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Ukuran gambar terlalu besar (maks. 10 MB).");
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Gagal membaca gambar."));
      reader.readAsDataURL(file);
    });

    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Format gambar tidak didukung."));
      image.src = dataUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, width, height);

    const webp = canvas.toDataURL("image/webp", quality);
    if (webp.startsWith("data:image/webp")) return webp;
    return canvas.toDataURL("image/jpeg", quality);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      window.RK.showToast?.(successMessage);
    } catch {
      window.RK.showToast?.("Tidak dapat menyalin otomatis. Salin manual dari bilah alamat.");
    }
  }

  Object.assign(window.RK, {
    STORAGE_KEYS,
    loadJson,
    saveJson,
    escapeHtml,
    safeColor,
    safeUrl,
    safeImageUrl,
    avatarImage,
    coverStyle,
    compressImageFile,
    copyText
  });
})();
