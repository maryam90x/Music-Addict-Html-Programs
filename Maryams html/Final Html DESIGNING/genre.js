// stores genres built from the albums database and the genre currently open in the lightbox.
let genres = [];
let visibleCount = 8;
let selectedGenre = null;

// Frontend-only saved genres (can optionally sync with a backend later if required).
let savedGenres = JSON.parse(localStorage.getItem("musicAddictSavedGenres")) || [];

const $ = id => document.getElementById(id);

const grid = $("genresGrid");
const savedGrid = $("savedGenresGrid");
const search = $("searchInput");
const sort = $("sortSelect");
const count = $("genreCount");
const more = $("viewMoreBtn");
const genreLightbox = $("genreLightbox");

function escapeHTML(text) {
  const box = document.createElement("div");
  box.textContent = text ?? "";
  return box.innerHTML;
}

function isSaved(name) {
  return savedGenres.some(item => item.name === name);
}

// BACKEND REQUIRED: Reuses GET /api/albums so all genre stats come from the albums database.
async function loadGenres() {
  try {
    const response = await fetch("/api/albums");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const albums = Array.isArray(data) ? data : (data.albums || []);
    genres = buildGenresFromAlbums(albums);
  } catch (error) {
    console.warn(error);
  }

  showGenres();
  showSavedGenres();
}

function buildGenresFromAlbums(albums) {
  const grouped = new Map();

  albums.forEach(album => {
    const name = (album.genre || "Other").trim();
    if (!grouped.has(name)) {
      // album cover fallback
      grouped.set(name, { name, albums: [], totalScore: 0, cover: album.cover || "" });
    }
    const entry = grouped.get(name);
    entry.albums.push(album);
    entry.totalScore += Number(album.rating) || 0;
    if (!entry.cover && album.cover) entry.cover = album.cover;
  });

  return [...grouped.values()].map(entry => {
    const topAlbum = [...entry.albums].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))[0];
    return {
      name: entry.name,
      count: entry.albums.length,
      avgScore: entry.albums.length ? (entry.totalScore / entry.albums.length).toFixed(1) : "0.0",
      topAlbum: topAlbum?.title || "Album Name",
      artist: topAlbum?.artist || "Artist Name",
      cover: entry.cover
    };
  });
}

function showGenres() {
  const text = search.value.trim().toLowerCase();
  let results = genres.filter(g => (g.name ?? "").toLowerCase().includes(text));

  if (sort.value === "name-asc") {
    results = [...results].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort.value === "count-desc") {
    results = [...results].sort((a, b) => b.count - a.count);
  } else if (sort.value === "score-desc") {
    results = [...results].sort((a, b) => Number(b.avgScore) - Number(a.avgScore));
  }

  count.textContent = `${results.length} of ${genres.length} genres`;
  grid.innerHTML = "";

  if (!results.length) {
    grid.innerHTML = "<p>No genres loaded.</p>";
  }
//genre cards are built here with buttons
  results.slice(0, visibleCount).forEach(genre => {
    const saved = isSaved(genre.name);
    const card = document.createElement("article");
    card.className = "genre-card";
    card.innerHTML = `
      <div class="genre-thumb">${genre.cover ? `<img src="${escapeHTML(genre.cover)}" alt="">` : "GENRE COVER"}</div>
      <div class="genre-name">${escapeHTML(genre.name)}</div>
      <div class="genre-count">${genre.count} Total Albums</div>
      <div class="card-actions">
        <button type="button" class="btn-primary explore-btn">Explore →</button>
        <button type="button" class="btn-secondary save-btn ${saved ? "saved" : ""}">${saved ? "★ Saved" : "Save"}</button>
      </div>
    `;

    card.querySelector(".explore-btn").onclick = () => openLightbox(genre);
    card.querySelector(".save-btn").onclick = () => toggleSave(genre);
    grid.appendChild(card);
  });

  more.classList.toggle("hidden", results.length <= visibleCount);
  more.textContent = `View more (${results.length - visibleCount} more)`;
}

function toggleSave(genre) {
  // BACKEND OPTIONAL: saved genres
  savedGenres = isSaved(genre.name)
    ? savedGenres.filter(item => item.name !== genre.name)
    : [...savedGenres, genre];

  localStorage.setItem("musicAddictSavedGenres", JSON.stringify(savedGenres));
  showGenres();
  showSavedGenres();
  updateSaveButton();
}

function showSavedGenres() {
  savedGrid.innerHTML = "";
// When there are no saved genres, this displays a message
  savedGenres.forEach(genre => {
    const card = document.createElement("article");
    card.className = "genre-card";
    card.innerHTML = `
      <div class="genre-thumb">${genre.cover ? `<img src="${escapeHTML(genre.cover)}" alt="">` : "GENRE COVER"}</div>
      <div class="genre-name">${escapeHTML(genre.name)}</div>
      <div class="genre-count">${genre.count} Total Albums</div>
      <div class="card-actions">
        <button type="button" class="btn-primary saved">★ Saved</button>
        <button type="button" class="btn-secondary remove-btn">✕ Remove</button>
      </div>
    `;
    card.querySelector(".remove-btn").onclick = () => toggleSave(genre);
    savedGrid.appendChild(card);
  });

  const slot = document.createElement("div");
  slot.className = "empty-slot";
  slot.innerHTML = `
    <div>☆</div>
    <strong>No more saved genres?</strong>
    <span>Click "Save" on any genre to pin it here.</span>
  `;
  savedGrid.appendChild(slot);
}
// Opens the genre lightbox with details about the selected genre
function openLightbox(genre) {
  selectedGenre = genre;
  $("LightboxCoverBox").innerHTML = genre.cover
    ? `<img src="${escapeHTML(genre.cover)}" alt="">`
    : "GENRE COVER";
  $("LightboxTitle").textContent = genre.name;
  $("LightboxCount").textContent = `Count: ${genre.count} ${genre.count === 1 ? "Album" : "Albums"}`;
  $("LightboxTopAlbum").textContent = genre.topAlbum;
  $("LightboxArtist").textContent = genre.artist;
  $("LightboxScore").textContent = `★ ${genre.avgScore}`;
  updateSaveButton();
  genreLightbox.classList.remove("hidden");
}

function closeLightbox() {
  genreLightbox.classList.add("hidden");
  selectedGenre = null;
}

function updateSaveButton() {
  if (!selectedGenre) return;
  const saved = isSaved(selectedGenre.name);
  $("LightboxSaveBtn").textContent = saved ? "★ Saved Genre" : "☆ Save Genre";
  $("LightboxSaveBtn").classList.toggle("saved", saved);
}

$("viewGenreAlbumsBtn").onclick = () => {
  if (selectedGenre) {
    window.location.href = `album.html?genre=${encodeURIComponent(selectedGenre.name)}`;
  }
};
$("LightboxSaveBtn").onclick = () => {
  if (selectedGenre) toggleSave(selectedGenre);
};
$("closeLightboxX").onclick = closeLightbox;
$("LightboxCloseBtn").onclick = closeLightbox;
genreLightbox.onclick = event => {
  if (event.target === genreLightbox) closeLightbox();
};

more.onclick = () => {
  visibleCount += 8;
  showGenres();
};
search.oninput = () => {
  visibleCount = 8;
  showGenres();
};
sort.onchange = showGenres;
// Load genres when the page is ready
loadGenres();