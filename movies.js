/**
 * LUMIÈRE — Your Movie Library
 * =====================================================================
 * HOW TO ADD OR EDIT A MOVIE:
 * 1. Upload your movie to YouTube and set Visibility to "Unlisted"
 *    (NOT "Private" — Private videos cannot play on your website).
 * 2. Copy the YouTube link (e.g. https://youtu.be/AbCdEf12345).
 * 3. Add a new object to window.MOVIES below, or open studio.html
 *    on your website to generate the entry automatically!
 * 4. Commit the change to GitHub — your live site updates in ~1 minute.
 * =====================================================================
 */

window.SITE_CONFIG = {
  brandName: "LUMIÈRE",
  tagline: "Original Cinema",
  subtitle: "A curated screening room for independent, self-generated films.",
  creatorName: "LUMIÈRE Studios",
  footerNote: "All films presented directly from the creator's private archive.",
  copyrightYear: 2026
};

window.MOVIES = [
  {
    id: "salt-horizon",
    catalogNumber: "001",
    title: "Salt Horizon",
    year: 2026,
    runtime: "18 min",
    runtimeMinutes: 18,
    genre: "Sci-Fi",
    tags: ["Atmospheric", "Drama", "Original"],
    director: "LUMIÈRE Studios",
    rating: "NR",
    format: "4K · 2.39:1",
    featured: true,
    // Paste your Unlisted YouTube link here once uploaded:
    youtubeUrl: "",
    poster: "assets/poster-salt-horizon.jpg",
    backdrop: "assets/hero-salt-horizon.jpg",
    logline: "At the edge of a vanished sea, a solitary traveler discovers a weathered monolith that hums with memories of an older sky.",
    synopsis: "Across mirror-still tidal flats bathed in blue-hour dusk, an unnamed traveler follows a recurring acoustic signal to a colossal stone ring emerging from the fog. Shot as a quiet meditation on distance, memory, and wonder, Salt Horizon pairs monumental vistas with intimate sound design."
  },
  {
    id: "amber-station",
    catalogNumber: "002",
    title: "Amber Station",
    year: 2026,
    runtime: "24 min",
    runtimeMinutes: 24,
    genre: "Noir",
    tags: ["Mystery", "Night", "Thriller"],
    director: "LUMIÈRE Studios",
    rating: "NR",
    format: "4K · 1.85:1",
    featured: true,
    // Paste your Unlisted YouTube link here once uploaded:
    youtubeUrl: "",
    poster: "assets/poster-amber-station.jpg",
    backdrop: "assets/hero-amber-station.jpg",
    logline: "On a rain-drenched midnight platform, a courier waits for an unscheduled train carrying a letter never meant to arrive.",
    synopsis: "Sodium lamps bleed gold across wet concrete as midnight passes at the city's last elevated stop. A quiet neo-noir unfolding in real time, Amber Station follows a sleepless watcher piecing together echoes from passengers who vanished before the storm began."
  },
  {
    id: "paper-astronomer",
    catalogNumber: "003",
    title: "The Paper Astronomer",
    year: 2026,
    runtime: "14 min",
    runtimeMinutes: 14,
    genre: "Fantasy",
    tags: ["Short Film", "Poetic", "Drama"],
    director: "LUMIÈRE Studios",
    rating: "NR",
    format: "4K · 2.00:1",
    featured: true,
    // Paste your Unlisted YouTube link here once uploaded:
    youtubeUrl: "",
    poster: "assets/poster-paper-astronomer.jpg",
    backdrop: "assets/hero-paper-astronomer.jpg",
    logline: "Beneath a shuttered brass dome, an aging cartographer folds star charts that briefly drift upward to meet the constellations.",
    synopsis: "By candlelight inside an observatory forgotten by the city below, a nocturnal astronomer maps stars that haven't yet appeared in the glass lenses. A tactile fable about imagination, craft, and keeping light alive after dark."
  },
  {
    id: "laila-and-bibo",
    catalogNumber: "004",
    title: "Laila and Bibo",
    year: 2026,
    runtime: "Short",
    runtimeMinutes: 1,
    genre: "Short Film",
    tags: ["Original", "Short Film"],
    director: "LUMIÈRE Studios",
    rating: "NR",
    format: "HD · Short",
    featured: true,
    youtubeUrl: "https://youtube.com/shorts/Ja92wzGqyTo?si=9xU16Vnm4WIxx8OG",
    poster: "https://img.youtube.com/vi/Ja92wzGqyTo/hqdefault.jpg",
    backdrop: "https://img.youtube.com/vi/Ja92wzGqyTo/hqdefault.jpg",
    logline: "An original short film from the LUMIÈRE archive.",
    synopsis: "Stream Laila and Bibo directly in full theater mode."
  }
];
