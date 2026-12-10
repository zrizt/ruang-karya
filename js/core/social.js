window.RK = window.RK || {};

(() => {
  const ACCOUNT_PREFIX = "account:";

  function rk() {
    return window.RK;
  }

  function getFollows() {
    return sanitizeFollows(rk().loadJson(rk().STORAGE_KEYS.follows, []));
  }

  function saveFollows(list) {
    return rk().saveJson(rk().STORAGE_KEYS.follows, sanitizeFollows(list));
  }

  function normalizeFollow(record) {
    if (!record || typeof record !== "object") return null;
    const followerId = String(record.followerId || "").trim();
    const followingId = String(record.followingId || "").trim();
    if (!followerId || !followingId || followerId === followingId) return null;
    return {
      followerId,
      followingId,
      createdAt: record.createdAt || new Date().toISOString()
    };
  }

  function sanitizeFollows(list) {
    const seen = new Set();
    const clean = [];
    (Array.isArray(list) ? list : []).forEach((record) => {
      const follow = normalizeFollow(record);
      if (!follow) return;
      const key = `${follow.followerId}=>${follow.followingId}`;
      if (seen.has(key)) return;
      seen.add(key);
      clean.push(follow);
    });
    return clean;
  }

  function seedFollows() {
    const seed = sanitizeFollows(
      (rk().INITIAL_FOLLOWS || []).map((follow, index) => ({
        ...follow,
        createdAt: new Date(Date.now() - (index + 1) * 86400000).toISOString()
      }))
    );
    saveFollows(seed);
    return seed;
  }

  function initializeFollows() {
    let raw = null;
    try {
      raw = localStorage.getItem(rk().STORAGE_KEYS.follows);
    } catch {
      raw = null;
    }

    if (raw === null) return seedFollows();

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    if (!Array.isArray(parsed)) return seedFollows();

    const clean = sanitizeFollows(parsed);
    if (clean.length !== parsed.length) saveFollows(clean);
    return clean;
  }

  function getOwnedProfileIds(email) {
    if (!email) return [];
    return rk()
      .loadJson(rk().STORAGE_KEYS.custom, [])
      .filter((profile) => profile && profile.ownerEmail === email && !profile.archived)
      .map((profile) => profile.id);
  }

  function isOwnProfile(profileId, session = rk().getSession()) {
    if (!session || !profileId) return false;
    return getOwnedProfileIds(session.email).includes(profileId);
  }

  function getActorId(session = rk().getSession()) {
    if (!session || !session.email) return null;
    const owned = getOwnedProfileIds(session.email);
    if (owned.length > 0) return owned[0];
    return ACCOUNT_PREFIX + session.email;
  }

  function isFollowing(profileId, session = rk().getSession()) {
    const actorId = getActorId(session);
    if (!actorId) return false;
    return getFollows().some(
      (follow) => follow.followerId === actorId && follow.followingId === profileId
    );
  }

  function toggleFollow(profileId, session = rk().getSession()) {
    if (!session) return { ok: false, requiresAuth: true, following: false };
    if (!profileId) return { ok: false, following: false };
    if (isOwnProfile(profileId, session)) return { ok: false, self: true, following: false };

    const actorId = getActorId(session);
    if (!actorId) return { ok: false, following: false };

    const follows = getFollows();
    const index = follows.findIndex(
      (follow) => follow.followerId === actorId && follow.followingId === profileId
    );

    if (index >= 0) {
      follows.splice(index, 1);
      if (!saveFollows(follows)) return { ok: false, following: true };
      return { ok: true, following: false };
    }

    follows.push({
      followerId: actorId,
      followingId: profileId,
      createdAt: new Date().toISOString()
    });
    if (!saveFollows(follows)) return { ok: false, following: false };
    return { ok: true, following: true };
  }

  function countFollowers(profileId) {
    return getFollows().filter((follow) => follow.followingId === profileId).length;
  }

  function countFollowing(profileId) {
    return getFollows().filter((follow) => follow.followerId === profileId).length;
  }

  function getFollowState(profileId, session = rk().getSession()) {
    return {
      followers: countFollowers(profileId),
      following: countFollowing(profileId),
      isFollowing: isFollowing(profileId, session),
      isSelf: Boolean(session && isOwnProfile(profileId, session)),
      hasSession: Boolean(session)
    };
  }

  function findProfile(profileId) {
    if (!profileId) return null;
    return (rk().getAllProfiles() || []).find((profile) => profile.id === profileId) || null;
  }

  function accountDisplayName(email) {
    if (!email) return "User";
    const stored = (rk().getStoredUsers() || []).find((user) => user.email === email);
    if (stored && stored.name) return stored.name;
    const session = rk().getSession();
    if (session && session.email === email && session.name) return session.name;
    return email;
  }

  function fallbackAvatar() {
    return rk().avatarImage("👤", "#e7dfd0");
  }

  function resolveIdentity(identityId) {
    if (!identityId) return null;

    if (identityId.startsWith(ACCOUNT_PREFIX)) {
      const email = identityId.slice(ACCOUNT_PREFIX.length);
      return {
        id: identityId,
        type: "account",
        name: accountDisplayName(email),
        meta: "Akun lokal",
        avatar: fallbackAvatar(),
        url: ""
      };
    }

    const profile = findProfile(identityId);
    if (!profile) return null;
    return {
      id: profile.id,
      type: "profile",
      name: profile.name,
      meta: [profile.role, profile.location].filter(Boolean).join(" · "),
      avatar: rk().avatarImage(profile),
      url: `profile.html?profile=${encodeURIComponent(profile.id)}`
    };
  }

  function collectIdentities(ids) {
    const seen = new Set();
    return ids
      .map(resolveIdentity)
      .filter((identity) => {
        if (!identity || seen.has(identity.id)) return false;
        seen.add(identity.id);
        return true;
      });
  }

  function getFollowerEntries(profileId) {
    return collectIdentities(
      getFollows()
        .filter((follow) => follow.followingId === profileId)
        .map((follow) => follow.followerId)
    );
  }

  function getFollowingEntries(profileId) {
    return collectIdentities(
      getFollows()
        .filter((follow) => follow.followerId === profileId)
        .map((follow) => follow.followingId)
    );
  }

  function claimAccountFollows(email, profileId) {
    if (!email || !profileId) return;
    const accountId = ACCOUNT_PREFIX + email;
    const follows = getFollows();
    let changed = false;
    follows.forEach((follow) => {
      if (follow.followerId === accountId) {
        follow.followerId = profileId;
        changed = true;
      }
    });
    if (changed) saveFollows(follows);
  }

  function pruneFollows(validProfileIds) {
    const valid = validProfileIds instanceof Set ? validProfileIds : new Set(validProfileIds || []);
    const follows = getFollows().filter((follow) => {
      if (!valid.has(follow.followingId)) return false;
      if (follow.followerId.startsWith(ACCOUNT_PREFIX)) return true;
      return valid.has(follow.followerId);
    });
    return saveFollows(follows);
  }

  function renderIdentityRow(identity) {
    const name = rk().escapeHtml(identity.name);
    const meta = rk().escapeHtml(identity.meta || "");
    const avatar = rk().escapeHtml(identity.avatar);
    const body = `<img class="follow-avatar" src="${avatar}" alt="Foto ${name}" loading="lazy"><span class="follow-text"><strong>${name}</strong><small>${meta}</small></span>`;
    if (identity.url) {
      return `<a class="follow-item" href="${identity.url}">${body}</a>`;
    }
    return `<div class="follow-item">${body}</div>`;
  }

  function renderFollowPanel(kind, entries) {
    const isFollowers = kind === "followers";
    const title = isFollowers ? "Pengikut" : "Mengikuti";
    const empty = isFollowers ? "Belum ada pengikut." : "Belum mengikuti siapa pun.";
    const body = entries.length
      ? entries.map(renderIdentityRow).join("")
      : `<p class="follow-empty">${empty}</p>`;
    return `
      <div class="follow-panel-head">
        <strong>${title}</strong>
        <button class="admin-chip" type="button" data-follow-panel-close>Tutup</button>
      </div>
      <div class="follow-list">${body}</div>
    `;
  }

  function followButtonMarkup(state) {
    if (!state.hasSession) {
      return `<button class="button button-dark button-small" type="button" data-follow-action>Ikuti</button>`;
    }
    if (state.isSelf) {
      return `<span class="follow-self">Ini profil Anda</span>`;
    }
    return `<button class="button ${state.isFollowing ? "button-outline" : "button-dark"} button-small" type="button" data-follow-action aria-pressed="${state.isFollowing}">${state.isFollowing ? "Mengikuti" : "Ikuti"}</button>`;
  }

  function renderSocialSection(profile, session = rk().getSession()) {
    const state = getFollowState(profile.id, session);
    return `
      <div class="social-section" data-social-profile="${rk().escapeHtml(profile.id)}">
        <div class="social-stats">
          <button class="social-stat" type="button" data-follow-list="followers" aria-label="Lihat pengikut ${rk().escapeHtml(profile.name)}">
            <strong>${state.followers}</strong><span>Pengikut</span>
          </button>
          <button class="social-stat" type="button" data-follow-list="following" aria-label="Lihat akun yang diikuti ${rk().escapeHtml(profile.name)}">
            <strong>${state.following}</strong><span>Mengikuti</span>
          </button>
          <div class="social-action">${followButtonMarkup(state)}</div>
        </div>
        <div class="follow-panel" data-follow-panel hidden></div>
      </div>
    `;
  }

  function bindSocialSection(scope, profile, rerender) {
    if (!scope) return;

    const action = scope.querySelector("[data-follow-action]");
    if (action) {
      action.addEventListener("click", () => {
        const session = rk().getSession();
        if (!session) {
          window.location.href = "auth.html?mode=signin";
          return;
        }
        const result = toggleFollow(profile.id, session);
        if (result.self) {
          rk().showToast("Anda tidak dapat mengikuti profil sendiri.");
          return;
        }
        if (!result.ok) {
          rk().showToast("Tidak dapat memperbarui status mengikuti.");
          return;
        }
        rk().showToast(
          result.following
            ? `Anda sekarang mengikuti ${profile.name}.`
            : `Anda berhenti mengikuti ${profile.name}.`
        );
        if (typeof rerender === "function") rerender();
      });
    }

    const panel = scope.querySelector("[data-follow-panel]");
    scope.querySelectorAll("[data-follow-list]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!panel) return;
        const kind = button.dataset.followList;
        if (panel.dataset.kind === kind && !panel.hidden) {
          panel.hidden = true;
          panel.dataset.kind = "";
          return;
        }
        const entries = kind === "followers"
          ? getFollowerEntries(profile.id)
          : getFollowingEntries(profile.id);
        panel.dataset.kind = kind;
        panel.innerHTML = renderFollowPanel(kind, entries);
        panel.hidden = false;
        const close = panel.querySelector("[data-follow-panel-close]");
        if (close) {
          close.addEventListener("click", () => {
            panel.hidden = true;
            panel.dataset.kind = "";
          });
        }
      });
    });
  }

  initializeFollows();

  Object.assign(window.RK, {
    getFollows,
    saveFollows,
    initializeFollows,
    getOwnedProfileIds,
    getActorId,
    isOwnProfile,
    isFollowing,
    toggleFollow,
    countFollowers,
    countFollowing,
    getFollowState,
    getFollowerEntries,
    getFollowingEntries,
    claimAccountFollows,
    pruneFollows,
    renderSocialSection,
    bindSocialSection
  });
})();
