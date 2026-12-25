(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const existingMovies = Array.isArray(window.MOVIES) ? window.MOVIES : [];
  let activeMode = "new"; // "new" or existing movie id
  let toastTimer = null;

  const el = {
    brandWordmark: document.getElementById("studioBrandWordmark"),
    modeBar: document.getElementById("modeBar"),
    ytUrl: document.getElementById("ytUrl"),
    ytStatus: document.getElementById("ytStatus"),
    title: document.getElementById("movieTitle"),
    genre: document.getElementById("movieGenre"),
    year: document.getElementById("movieYear"),
    runtime: document.getElementById("movieRuntime"),
    director: document.getElementById("movieDirector"),
    poster: document.getElementById("moviePoster"),
    backdrop: document.getElementById("movieBackdrop"),
    logline: document.getElementById("movieLogline"),
    synopsis: document.getElementById("movieSynopsis"),
    tags: document.getElementById("movieTags"),
    featured: document.getElementById("movieFeatured"),
    useYtThumbBtn: document.getElementById("useYtThumbBtn"),
    playerPreview: document.getElementById("studioPlayerPreview"),
    codeOutput: document.getElementById("codeOutput"),
    copyEntryBtn: document.getElementById("copyEntryBtn"),
    downloadMoviesBtn: document.getElementById("downloadMoviesBtn"),
    toast: document.getElementById("toast")
  };

  if (config.brandName) {
    el.brandWordmark.textContent = config.brandName;
    document.title = `Movie Studio — ${config.brandName}`;
  }
  el.director.value = config.creatorName || "LUMIÈRE Studios";

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("is-visible"), 2400);
  }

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
      // Regex fallback
    }
    const match = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  }

  function slugify(text) {
    return (
      String(text || "untitled-film")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "untitled-film"
    );
  }

  function parseRuntimeMinutes(str) {
    const num = parseInt(String(str || "").replace(/[^0-9]/g, ""), 10);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }

  function buildModeBar() {
    existingMovies.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "genre-tab";
      btn.dataset.mode = m.id;
      btn.textContent = `Edit: ${m.title}`;
      el.modeBar.appendChild(btn);
    });

    el.modeBar.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.mode;
        el.modeBar.querySelectorAll("[data-mode]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        loadMode(activeMode);
      });
    });
  }

  function loadMode(mode) {
    if (mode === "new") {
      el.ytUrl.value = "";
      el.title.value = "";
      el.genre.value = "Sci-Fi";
      el.year.value = "2026";
      el.runtime.value = "15 min";
      el.director.value = config.creatorName || "LUMIÈRE Studios";
      el.poster.value = "";
      el.backdrop.value = "";
      el.logline.value = "";
      el.synopsis.value = "";
      el.tags.value = "";
      el.featured.checked = true;
    } else {
      const movie = existingMovies.find((m) => m.id === mode);
      if (!movie) return;
      el.ytUrl.value = movie.youtubeUrl || "";
      el.title.value = movie.title || "";
      el.genre.value = movie.genre || "";
      el.year.value = movie.year || 2026;
      el.runtime.value = movie.runtime || "";
      el.director.value = movie.director || config.creatorName || "";
      el.poster.value = movie.poster || "";
      el.backdrop.value = movie.backdrop || "";
      el.logline.value = movie.logline || "";
      el.synopsis.value = movie.synopsis || "";
      el.tags.value = Array.isArray(movie.tags) ? movie.tags.join(", ") : "";
      el.featured.checked = Boolean(movie.featured);
    }
    updatePreview();
  }

  function buildCurrentMovieObject() {
    const existing = activeMode !== "new" ? existingMovies.find((m) => m.id === activeMode) : null;
    const title = el.title.value.trim() || "Untitled Film";
    const ytId = extractYouTubeId(el.ytUrl.value);
    const thumbFallback = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "assets/poster-salt-horizon.jpg";
    const poster = el.poster.value.trim() || thumbFallback;
    const backdrop = el.backdrop.value.trim() || poster;
    const tags = el.tags.value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    return {
      id: existing ? existing.id : slugify(title),
      catalogNumber: existing
        ? existing.catalogNumber
        : String(existingMovies.length + 1).padStart(3, "0"),
      title,
      year: Number(el.year.value) || 2026,
      runtime: el.runtime.value.trim() || "15 min",
      runtimeMinutes: parseRuntimeMinutes(el.runtime.value),
      genre: el.genre.value.trim() || "Original",
      tags: tags.length ? tags : ["Original"],
      director: el.director.value.trim() || config.creatorName || "LUMIÈRE Studios",
      rating: "NR",
      format: existing?.format || "4K · 16:9",
      featured: el.featured.checked,
      youtubeUrl: el.ytUrl.value.trim(),
      poster,
      backdrop,
      logline: el.logline.value.trim(),
      synopsis: el.synopsis.value.trim() || el.logline.value.trim()
    };
  }

  function updatePreview() {
    const rawUrl = el.ytUrl.value.trim();
    const ytId = extractYouTubeId(rawUrl);

    if (!rawUrl) {
      el.ytStatus.textContent = "Remember: set visibility to Unlisted (not Private) on YouTube.";
      el.ytStatus.className = "yt-status";
      el.playerPreview.innerHTML = `
        <div class="preview-stage-empty">
          <strong>Waiting for YouTube link</strong>
          <span>Paste an Unlisted YouTube link to verify it plays right here.</span>
        </div>
      `;
    } else if (!ytId) {
      el.ytStatus.textContent = "Could not detect a valid YouTube video ID yet.";
      el.ytStatus.className = "yt-status is-err";
      el.playerPreview.innerHTML = `
        <div class="preview-stage-empty">
          <strong>Check link format</strong>
          <span>Try a link like https://youtu.be/AbCdEf12345</span>
        </div>
      `;
    } else {
      el.ytStatus.textContent = `Ready · Video ID detected: ${ytId}`;
      el.ytStatus.className = "yt-status is-ok";
      el.playerPreview.innerHTML = `
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0&modestbranding=1"
          title="YouTube preview player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      `;
    }

    const entry = buildCurrentMovieObject();
    el.codeOutput.textContent = JSON.stringify(entry, null, 2);
  }

  function generateFullMoviesFile() {
    const entry = buildCurrentMovieObject();
    let updatedList;
    if (activeMode === "new") {
      updatedList = [...existingMovies, entry];
    } else {
      updatedList = existingMovies.map((m) => (m.id === activeMode ? entry : m));
    }

    return `/**
 * ${config.brandName || "LUMIÈRE"} — Your Movie Library
 * =====================================================================
 * HOW TO ADD OR EDIT A MOVIE:
 * 1. Upload your movie to YouTube with Visibility set to "Unlisted".
 * 2. Open studio.html on your site to add/edit entries & download movies.js.
 * 3. Replace movies.js in your GitHub repository — live in ~1 minute!
 * =====================================================================
 */

window.SITE_CONFIG = ${JSON.stringify(config, null, 2)};

window.MOVIES = ${JSON.stringify(updatedList, null, 2)};
`;
  }

  el.useYtThumbBtn.addEventListener("click", () => {
    const ytId = extractYouTubeId(el.ytUrl.value);
    if (!ytId) {
      showToast("Paste a valid YouTube link first");
      return;
    }
    el.poster.value = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    el.backdrop.value = `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`;
    updatePreview();
    showToast("YouTube thumbnail applied");
  });

  el.copyEntryBtn.addEventListener("click", () => {
    const snippet = el.codeOutput.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(snippet)
        .then(() => showToast("Entry snippet copied"))
        .catch(() => showToast("Select and copy the snippet box"));
    } else {
      showToast("Select and copy the snippet box");
    }
  });

  el.downloadMoviesBtn.addEventListener("click", () => {
    const content = generateFullMoviesFile();
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "movies.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Downloaded updated movies.js");
  });

  document
    .getElementById("studioForm")
    .querySelectorAll("input, textarea, select")
    .forEach((field) => {
      field.addEventListener("input", updatePreview);
      field.addEventListener("change", updatePreview);
    });

  buildModeBar();
  updatePreview();
})();
