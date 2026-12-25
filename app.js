(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const movies = Array.isArray(window.MOVIES) ? window.MOVIES : [];
  const WATCHLIST_KEY = "lumiere_watchlist_v1";
  const RECENT_KEY = "lumiere_recent_v1";

  const state = {
    heroIndex: 0,
    heroTimer: null,
    heroPaused: false,
    genre: "All",
    search: "",
    sort: "featured",
    activeMovieId: null,
    watchlist: readStorageArray(WATCHLIST_KEY),
    recent: readStorageArray(RECENT_KEY),
    toastTimer: null
  };

  // DOM refs
  const el = {
    header: document.getElementById("siteHeader"),
    brandWordmark: document.getElementById("brandWordmark"),
    footerBrandName: document.getElementById("footerBrandName"),
    footerNote: document.getElementById("footerNote"),
    librarySubtitle: document.getElementById("librarySubtitle"),
    navWatchlist: document.getElementById("navWatchlist"),
    navWatchlistCount: document.getElementById("navWatchlistCount"),
    searchInput: document.getElementById("searchInput"),
    heroSection: document.getElementById("heroSection"),
    heroSlides: document.getElementById("heroSlides"),
    heroEyebrowText: document.getElementById("heroEyebrowText"),
    heroTitle: document.getElementById("heroTitle"),
    heroMeta: document.getElementById("heroMeta"),
    heroLogline: document.getElementById("heroLogline"),
    heroWatchBtn: document.getElementById("heroWatchBtn"),
    heroSaveBtn: document.getElementById("heroSaveBtn"),
    heroDetailsBtn: document.getElementById("heroDetailsBtn"),
    heroCounter: document.getElementById("heroCounter"),
    heroDots: document.getElementById("heroDots"),
    heroPrevBtn: document.getElementById("heroPrevBtn"),
    heroNextBtn: document.getElementById("heroNextBtn"),
    heroControls: document.getElementById("heroControls"),
    watchlistSection: document.getElementById("watchlistSection"),
    watchlistStrip: document.getElementById("watchlistStrip"),
    clearWatchlistBtn: document.getElementById("clearWatchlistBtn"),
    genreTabs: document.getElementById("genreTabs"),
    sortSelect: document.getElementById("sortSelect"),
    resultCount: document.getElementById("resultCount"),
    movieGrid: document.getElementById("movieGrid"),
    theaterModal: document.getElementById("theaterModal"),
    theaterBackdrop: document.getElementById("theaterBackdrop"),
    theaterCloseBtn: document.getElementById("theaterCloseBtn"),
    playerStage: document.getElementById("playerStage"),
    theaterKicker: document.getElementById("theaterKicker"),
    theaterTitle: document.getElementById("theaterTitle"),
    theaterSynopsis: document.getElementById("theaterSynopsis"),
    theaterSaveBtn: document.getElementById("theaterSaveBtn"),
    theaterShareBtn: document.getElementById("theaterShareBtn"),
    theaterSpecs: document.getElementById("theaterSpecs"),
    theaterRelatedWrap: document.getElementById("theaterRelatedWrap"),
    theaterRelatedGrid: document.getElementById("theaterRelatedGrid"),
    toast: document.getElementById("toast")
  };

  function readStorageArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeStorageArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {
      // Storage disabled or full
    }
  }

  /**
   * Extracts an 11-character YouTube video ID from any standard link or ID.
   */
  function extractYouTubeId(input) {
    if (!input || typeof input !== "string") return "";
    const raw = input.trim();
    if (!raw) return "";
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

    try {
      const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
      const host = url.hostname.replace(/^www\./, "");
      if (host === "youtu.be") {
        const id = url.pathname.split("/").filter(Boolean)[0] || "";
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
      }
      if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
        const vParam = url.searchParams.get("v");
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
        const parts = url.pathname.split("/").filter(Boolean);
        const marker = parts.findIndex((p) => ["embed", "shorts", "live", "v"].includes(p));
        if (marker !== -1 && parts[marker + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[marker + 1])) {
          return parts[marker + 1];
        }
      }
    } catch {
      // Fall through to regex fallback
    }

    const match = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  }

  function getYouTubeEmbedUrl(videoId) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1&color=white`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.toast.classList.remove("is-visible");
    }, 2400);
  }

  function applyBranding() {
    if (config.brandName) {
      el.brandWordmark.textContent = config.brandName;
      el.footerBrandName.textContent = config.brandName;
      document.title = `${config.brandName} — ${config.tagline || "Original Cinema"}`;
    }
    if (config.footerNote) {
      el.footerNote.textContent = config.footerNote;
    }
    if (config.subtitle) {
      el.librarySubtitle.textContent = config.subtitle;
    }
  }

  function getFeaturedMovies() {
    const featured = movies.filter((m) => m.featured);
    return featured.length ? featured : movies.slice(0, 3);
  }

  function getGenres() {
    const set = new Set(["All"]);
    movies.forEach((m) => {
      if (m.genre) set.add(m.genre);
    });
    return Array.from(set);
  }

  function isSaved(id) {
    return state.watchlist.includes(id);
  }

  function toggleWatchlist(id) {
    const movie = movies.find((m) => m.id === id);
    if (!movie) return;

    if (isSaved(id)) {
      state.watchlist = state.watchlist.filter((item) => item !== id);
      showToast(`Removed “${movie.title}” from Watchlist`);
    } else {
      state.watchlist = [id, ...state.watchlist];
      showToast(`Saved “${movie.title}” to Watchlist`);
    }
    writeStorageArray(WATCHLIST_KEY, state.watchlist);
    updateWatchlistUI();
    renderHeroContent(getFeaturedMovies()[state.heroIndex]);
    renderCatalog();
    if (state.activeMovieId === id) {
      updateTheaterSaveButton(movie);
    }
  }

  function markWatched(id) {
    state.recent = [id, ...state.recent.filter((item) => item !== id)].slice(0, 8);
    writeStorageArray(RECENT_KEY, state.recent);
  }

  function updateWatchlistUI() {
    const validSaved = state.watchlist
      .map((id) => movies.find((m) => m.id === id))
      .filter(Boolean);

    el.navWatchlistCount.textContent = String(validSaved.length);
    el.navWatchlistCount.classList.toggle("has-items", validSaved.length > 0);

    if (validSaved.length === 0) {
      el.watchlistSection.hidden = true;
      el.watchlistStrip.innerHTML = "";
      return;
    }

    el.watchlistSection.hidden = false;
    el.watchlistStrip.innerHTML = validSaved.map((movie) => renderMovieCardHTML(movie)).join("");
    bindCardInteractions(el.watchlistStrip);
  }

  /* -------------------------------------------------------------------
     Hero Carousel
     ------------------------------------------------------------------- */
  function buildHero() {
    const featured = getFeaturedMovies();
    if (!featured.length) {
      el.heroSection.style.display = "none";
      return;
    }

    el.heroSlides.innerHTML = featured
      .map(
        (movie, idx) => `
          <div class="hero-slide ${idx === 0 ? "is-active" : ""}" data-slide="${idx}">
            <img
              src="${escapeHtml(movie.backdrop || movie.poster)}"
              alt="${escapeHtml(movie.title)} backdrop"
              loading="${idx === 0 ? "eager" : "lazy"}"
            />
          </div>
        `
      )
      .join("");

    el.heroDots.innerHTML = featured
      .map(
        (movie, idx) => `
          <button
            type="button"
            class="hero-dot ${idx === 0 ? "is-active" : ""}"
            data-slide="${idx}"
            role="tab"
            aria-selected="${idx === 0 ? "true" : "false"}"
            aria-label="Show ${escapeHtml(movie.title)}"
          ></button>
        `
      )
      .join("");

    el.heroDots.querySelectorAll(".hero-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        goToHeroSlide(Number(dot.dataset.slide));
      });
    });

    if (featured.length <= 1) {
      el.heroControls.style.display = "none";
    }

    renderHeroContent(featured[0]);
    startHeroTimer();
  }

  function renderHeroContent(movie) {
    if (!movie) return;
    const featured = getFeaturedMovies();
    const num = movie.catalogNumber || String(state.heroIndex + 1).padStart(3, "0");
    const hasVideo = Boolean(extractYouTubeId(movie.youtubeUrl));

    el.heroEyebrowText.textContent = hasVideo
      ? `Now Screening · No. ${num}`
      : `Preview Slot · No. ${num}`;
    el.heroTitle.textContent = movie.title;

    const metaParts = [
      movie.year,
      movie.genre,
      movie.runtime,
      movie.format
    ].filter(Boolean);

    el.heroMeta.innerHTML = metaParts
      .map((part, i) =>
        i === 0
          ? `<span>${escapeHtml(part)}</span>`
          : `<span class="hero-meta-dot" aria-hidden="true"></span><span>${escapeHtml(part)}</span>`
      )
      .join("");

    el.heroLogline.textContent = movie.logline || movie.synopsis || "";
    el.heroWatchBtn.querySelector("span").textContent = hasVideo ? "Watch Film" : "Open Preview";

    const saved = isSaved(movie.id);
    el.heroSaveBtn.classList.toggle("is-saved", saved);
    el.heroSaveBtn.innerHTML = saved
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg><span>In Watchlist</span>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg><span>Watchlist</span>`;

    const currentStr = String(state.heroIndex + 1).padStart(2, "0");
    const totalStr = String(featured.length).padStart(2, "0");
    el.heroCounter.innerHTML = `<strong>${currentStr}</strong> / ${totalStr}`;
  }

  function goToHeroSlide(index) {
    const featured = getFeaturedMovies();
    if (!featured.length) return;
    state.heroIndex = (index + featured.length) % featured.length;

    el.heroSlides.querySelectorAll(".hero-slide").forEach((slide, i) => {
      slide.classList.toggle("is-active", i === state.heroIndex);
    });
    el.heroDots.querySelectorAll(".hero-dot").forEach((dot, i) => {
      const active = i === state.heroIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    renderHeroContent(featured[state.heroIndex]);
    startHeroTimer();
  }

  function startHeroTimer() {
    clearInterval(state.heroTimer);
    if (getFeaturedMovies().length <= 1) return;
    state.heroTimer = setInterval(() => {
      if (!state.heroPaused && !state.activeMovieId) {
        goToHeroSlide(state.heroIndex + 1);
      }
    }, 8500);
  }

  /* -------------------------------------------------------------------
     Genre Tabs & Catalog Rendering
     ------------------------------------------------------------------- */
  function renderGenreTabs() {
    const genres = getGenres();
    el.genreTabs.innerHTML = genres
      .map(
        (genre) => `
          <button
            type="button"
            class="genre-tab ${state.genre === genre ? "is-active" : ""}"
            role="tab"
            aria-selected="${state.genre === genre ? "true" : "false"}"
            data-genre="${escapeHtml(genre)}"
          >${escapeHtml(genre === "All" ? "All Films" : genre)}</button>
        `
      )
      .join("");

    el.genreTabs.querySelectorAll(".genre-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.genre = btn.dataset.genre;
        renderGenreTabs();
        renderCatalog();
      });
    });
  }

  function getFilteredMovies() {
    const query = state.search.trim().toLowerCase();
    let list = movies.filter((m) => {
      if (state.genre !== "All" && m.genre !== state.genre) return false;
      if (!query) return true;
      const haystack = [
        m.title,
        m.genre,
        m.year,
        m.director,
        m.logline,
        m.synopsis,
        ...(Array.isArray(m.tags) ? m.tags : [])
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    if (state.sort === "newest") {
      list = [...list].sort((a, b) => (b.year || 0) - (a.year || 0));
    } else if (state.sort === "title") {
      list = [...list].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    } else if (state.sort === "longest") {
      list = [...list].sort((a, b) => (b.runtimeMinutes || 0) - (a.runtimeMinutes || 0));
    }

    return list;
  }

  function renderMovieCardHTML(movie) {
    const num = movie.catalogNumber || "—";
    const saved = isSaved(movie.id);
    const hasVideo = Boolean(extractYouTubeId(movie.youtubeUrl));

    return `
      <article class="movie-card" data-movie-id="${escapeHtml(movie.id)}">
        <div
          class="poster-frame"
          role="button"
          tabindex="0"
          aria-label="Open ${escapeHtml(movie.title)}"
          data-open-movie="${escapeHtml(movie.id)}"
        >
          <img src="${escapeHtml(movie.poster)}" alt="${escapeHtml(movie.title)} poster" loading="lazy" />
          ${!hasVideo ? `<span class="poster-status-flag">Ready for link</span>` : ""}
          <div class="poster-overlay">
            <div class="poster-top-bar">
              <span class="catalog-num">${escapeHtml(num)}</span>
              <button
                type="button"
                class="poster-save-btn ${saved ? "is-saved" : ""}"
                data-save-movie="${escapeHtml(movie.id)}"
                aria-label="${saved ? "Remove from watchlist" : "Add to watchlist"}"
                title="${saved ? "Remove from watchlist" : "Save to watchlist"}"
              >
                ${
                  saved
                    ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`
                    : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
                }
              </button>
            </div>
            <div class="poster-play-cue">
              <span class="play-circle" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6,4 20,12 6,20"></polygon>
                </svg>
              </span>
              <span>${hasVideo ? "Play Film" : "Preview Slot"}</span>
            </div>
          </div>
        </div>
        <div class="card-info">
          <div class="card-title-row">
            <h3 class="card-title" data-open-movie="${escapeHtml(movie.id)}">${escapeHtml(movie.title)}</h3>
            <span class="card-year">${escapeHtml(movie.year || "")}</span>
          </div>
          <div class="card-meta">
            <span>${escapeHtml(movie.genre || "Film")}</span>
            ${movie.runtime ? `<span class="card-meta-sep" aria-hidden="true">·</span><span>${escapeHtml(movie.runtime)}</span>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function renderAddSlotCardHTML() {
    const nextNum = String(movies.length + 1).padStart(3, "0");
    return `
      <a href="studio.html" class="slot-card" aria-label="Add your next film in Movie Studio">
        <div class="slot-frame">
          <span class="slot-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </span>
          <span class="slot-num">Catalog No. ${escapeHtml(nextNum)}</span>
          <h3 class="slot-heading">Add Your Next Film</h3>
          <p class="slot-copy">Paste an Unlisted YouTube link in Movie Studio to publish here.</p>
        </div>
      </a>
    `;
  }

  function bindCardInteractions(root) {
    root.querySelectorAll("[data-save-movie]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleWatchlist(btn.dataset.saveMovie);
      });
    });

    root.querySelectorAll("[data-open-movie]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        openTheater(trigger.dataset.openMovie);
      });
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTheater(trigger.dataset.openMovie);
        }
      });
    });
  }

  function renderCatalog() {
    const list = getFilteredMovies();
    el.resultCount.textContent = `${list.length} ${list.length === 1 ? "film" : "films"}`;

    if (list.length === 0) {
      el.movieGrid.innerHTML = `
        <div class="empty-state">
          <h3>No matching screenings</h3>
          <p>Try a different title, genre, or clear your search filter.</p>
          <button type="button" class="btn btn-secondary" id="resetFiltersBtn">Reset filters</button>
        </div>
      `;
      document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        state.genre = "All";
        state.search = "";
        el.searchInput.value = "";
        renderGenreTabs();
        renderCatalog();
      });
      return;
    }

    const showSlot = state.genre === "All" && !state.search.trim();
    el.movieGrid.innerHTML =
      list.map((movie) => renderMovieCardHTML(movie)).join("") +
      (showSlot ? renderAddSlotCardHTML() : "");

    bindCardInteractions(el.movieGrid);
  }

  /* -------------------------------------------------------------------
     Theater Modal Player
     ------------------------------------------------------------------- */
  function renderPlayerEmbed(videoId, title) {
    el.playerStage.innerHTML = `
      <iframe
        src="${getYouTubeEmbedUrl(videoId)}"
        title="${escapeHtml(title)} video player"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    `;
  }

  function renderPreviewStage(movie) {
    const backdrop = movie.backdrop || movie.poster;
    el.playerStage.innerHTML = `
      <div class="player-preview-stage">
        <img src="${escapeHtml(backdrop)}" alt="" aria-hidden="true" />
        <div class="player-preview-card">
          <span class="preview-label">Ready for Your Video</span>
          <h3>${escapeHtml(movie.title)}</h3>
          <p>
            This slot doesn’t have a YouTube link saved yet. Paste an
            <strong>Unlisted</strong> YouTube URL below to test playback live,
            or save it permanently in <code>movies.js</code>.
          </p>
          <form class="quick-preview-form" id="quickPreviewForm">
            <input
              type="text"
              class="quick-preview-input"
              id="quickPreviewInput"
              placeholder="Paste YouTube URL (e.g. youtu.be/…)"
              aria-label="YouTube URL to preview"
            />
            <button type="submit" class="btn btn-accent">Preview</button>
          </form>
          <div class="quick-preview-error" id="quickPreviewError" role="alert"></div>
          <a href="studio.html" class="preview-hint-link">Open Movie Studio to save permanently →</a>
        </div>
      </div>
    `;

    const form = document.getElementById("quickPreviewForm");
    const input = document.getElementById("quickPreviewInput");
    const err = document.getElementById("quickPreviewError");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = extractYouTubeId(input.value);
      if (!id) {
        err.textContent = "Please paste a valid YouTube link or 11-character video ID.";
        return;
      }
      err.textContent = "";
      renderPlayerEmbed(id, movie.title);
    });
  }

  function updateTheaterSaveButton(movie) {
    const saved = isSaved(movie.id);
    el.theaterSaveBtn.classList.toggle("is-saved", saved);
    el.theaterSaveBtn.innerHTML = saved
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Saved in Watchlist</span>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg><span>Add to Watchlist</span>`;
  }

  function openTheater(id, updateUrl = true) {
    const movie = movies.find((m) => m.id === id);
    if (!movie) return;

    state.activeMovieId = id;
    markWatched(id);

    const ytId = extractYouTubeId(movie.youtubeUrl);
    if (ytId) {
      renderPlayerEmbed(ytId, movie.title);
    } else {
      renderPreviewStage(movie);
    }

    el.theaterKicker.textContent = `No. ${movie.catalogNumber || "—"} · ${movie.genre || "Film"} · ${movie.year || ""}`;
    el.theaterTitle.textContent = movie.title;
    el.theaterSynopsis.textContent = movie.synopsis || movie.logline || "";
    updateTheaterSaveButton(movie);

    const specs = [
      ["Director", movie.director || config.creatorName || "Independent"],
      ["Release", movie.year || "—"],
      ["Runtime", movie.runtime || "—"],
      ["Format", movie.format || "HD · 16:9"]
    ];

    const tags = Array.isArray(movie.tags) ? movie.tags : [];
    el.theaterSpecs.innerHTML =
      specs
        .map(
          ([label, val]) => `
            <div class="spec-row">
              <span class="spec-label">${escapeHtml(label)}</span>
              <span class="spec-value">${escapeHtml(val)}</span>
            </div>
          `
        )
        .join("") +
      (tags.length
        ? `<div class="theater-tags">${tags.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>`
        : "");

    const related = movies.filter((m) => m.id !== movie.id).slice(0, 3);
    if (related.length === 0) {
      el.theaterRelatedWrap.style.display = "none";
    } else {
      el.theaterRelatedWrap.style.display = "block";
      el.theaterRelatedGrid.innerHTML = related
        .map(
          (item) => `
            <button type="button" class="related-item" data-related-id="${escapeHtml(item.id)}">
              <img class="related-thumb" src="${escapeHtml(item.poster)}" alt="" />
              <span>
                <span class="related-title">${escapeHtml(item.title)}</span>
                <span class="related-meta">${escapeHtml(item.genre || "Film")} · ${escapeHtml(item.runtime || item.year || "")}</span>
              </span>
            </button>
          `
        )
        .join("");

      el.theaterRelatedGrid.querySelectorAll("[data-related-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openTheater(btn.dataset.relatedId);
        });
      });
    }

    el.theaterModal.classList.add("is-open");
    el.theaterModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    el.theaterCloseBtn.focus();

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("watch", movie.id);
      window.history.replaceState({}, "", url.toString());
    }
  }

  function closeTheater() {
    if (!state.activeMovieId) return;
    state.activeMovieId = null;
    el.theaterModal.classList.remove("is-open");
    el.theaterModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    // Destroy iframe so audio stops immediately
    el.playerStage.innerHTML = "";

    const url = new URL(window.location.href);
    if (url.searchParams.has("watch")) {
      url.searchParams.delete("watch");
      window.history.replaceState({}, "", url.toString());
    }
  }

  function shareActiveMovie() {
    if (!state.activeMovieId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("watch", state.activeMovieId);
    const shareUrl = url.toString();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast("Share link copied to clipboard"))
        .catch(() => showToast("Link ready in address bar"));
    } else {
      showToast("Link ready in address bar");
    }
  }

  /* -------------------------------------------------------------------
     Event Bindings & Init
     ------------------------------------------------------------------- */
  function bindEvents() {
    window.addEventListener(
      "scroll",
      () => {
        el.header.classList.toggle("is-scrolled", window.scrollY > 36);
      },
      { passive: true }
    );

    el.heroSection.addEventListener("mouseenter", () => (state.heroPaused = true));
    el.heroSection.addEventListener("mouseleave", () => (state.heroPaused = false));

    el.heroPrevBtn.addEventListener("click", () => goToHeroSlide(state.heroIndex - 1));
    el.heroNextBtn.addEventListener("click", () => goToHeroSlide(state.heroIndex + 1));

    el.heroWatchBtn.addEventListener("click", () => {
      const m = getFeaturedMovies()[state.heroIndex];
      if (m) openTheater(m.id);
    });
    el.heroDetailsBtn.addEventListener("click", () => {
      const m = getFeaturedMovies()[state.heroIndex];
      if (m) openTheater(m.id);
    });
    el.heroSaveBtn.addEventListener("click", () => {
      const m = getFeaturedMovies()[state.heroIndex];
      if (m) toggleWatchlist(m.id);
    });

    el.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    el.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    el.navWatchlist.addEventListener("click", () => {
      if (!el.watchlistSection.hidden) {
        el.watchlistSection.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        showToast("No saved films yet — click + on any poster");
      }
    });

    el.clearWatchlistBtn.addEventListener("click", () => {
      state.watchlist = [];
      writeStorageArray(WATCHLIST_KEY, []);
      updateWatchlistUI();
      renderHeroContent(getFeaturedMovies()[state.heroIndex]);
      renderCatalog();
      showToast("Watchlist cleared");
    });

    el.theaterCloseBtn.addEventListener("click", closeTheater);
    el.theaterBackdrop.addEventListener("click", closeTheater);
    el.theaterSaveBtn.addEventListener("click", () => {
      if (state.activeMovieId) toggleWatchlist(state.activeMovieId);
    });
    el.theaterShareBtn.addEventListener("click", shareActiveMovie);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (state.activeMovieId) {
          closeTheater();
        } else if (document.activeElement === el.searchInput && el.searchInput.value) {
          el.searchInput.value = "";
          state.search = "";
          renderCatalog();
        }
      } else if (
        e.key === "/" &&
        !state.activeMovieId &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        el.searchInput.focus();
      }
    });
  }

  function init() {
    applyBranding();
    buildHero();
    renderGenreTabs();
    renderCatalog();
    updateWatchlistUI();
    bindEvents();

    // Open deep-linked film (?watch=id) automatically
    const params = new URLSearchParams(window.location.search);
    const watchParam = params.get("watch");
    if (watchParam && movies.some((m) => m.id === watchParam)) {
      openTheater(watchParam, false);
    }
  }

  init();
})();
