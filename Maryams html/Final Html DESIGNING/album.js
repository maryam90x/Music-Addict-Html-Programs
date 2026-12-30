// This stores the album data and the lightbox card currently being viewed.
let albums = [];
let visibleCount = 6;
let selectedAlbum = null;
// Local storage lets saved bookmarks remain after the page is refreshed.//frontend-only feature, but can be synced with backend...
let bookmarks = JSON.parse(localStorage.getItem("musicAddictBookmarks")) || [];

// This function makes getting an HTML element easier.
const $ = id => document.getElementById(id);

const grid = $("albumsGrid");
const bookmarkGrid = $("bookmarksGrid");
const search = $("searchInput");
const sort = $("sortSelect");
const count = $("albumCount");
const more = $("viewMoreBtn");
const albumLightbox = $("albumLightbox");

function escapeHTML(text) {
  // Convert special characters so album names cannot accidentally add HTML.
  const box = document.createElement("div");
  box.textContent = text ?? "";
  return box.innerHTML;
}

function isSaved(id) {
  return bookmarks.some(album => String(album.id) === String(id));
}

async function loadAlbums() {
  try {
    // BACKEND REQUIRED: GET /api/albums
    const response = await fetch("/api/albums");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    albums = Array.isArray(data) ? data : data.albums || [];
  } catch (error) {
    console.warn(error);
  }

  showAlbums();
  showBookmarks();
}

function showAlbums() {
  const text = search.value.toLowerCase();
  // Keep only albums whose title, artist, or genre contains the search text.
  let results = albums.filter(album =>
    `${album.title} ${album.artist} ${album.genre}`.toLowerCase().includes(text)
  );

  // Sort a copy of the results so the original album list is not changed.
  if (sort.value === "rating-desc") {
    results = [...results].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  } else if (sort.value === "title-asc") {
    results = [...results].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  } else if (sort.value === "year-desc") {
    results = [...results].sort((a, b) => (b.released || "").localeCompare(a.released || ""));
  }

  count.textContent = `${results.length} of ${albums.length} albums`;
  grid.innerHTML = "";
 // When there are no albums to show, this displays a message 
  if (!results.length) {
    grid.innerHTML = '<p>No albums loaded.</p>';
  }

  results.slice(0, visibleCount).forEach(album => {
    const saved = isSaved(album.id);
    const card = document.createElement("article");
    card.className = "album-card";
    card.innerHTML = `
      <div class="cover-box">${album.cover ? `<img src="${escapeHTML(album.cover)}" alt="">` : "COVER"}</div>
      <div class="card-meta">
        <h3>${escapeHTML(album.title || "Album Title")}</h3>
        <p class="card-artist">${escapeHTML(album.artist || "Artist")}</p>
        <p class="card-rating">★ ${escapeHTML(album.rating ?? "0.0")}/10</p>
        <p class="card-genre">${escapeHTML(album.genre || "Genre")}</p>
        <div class="card-actions">
          <button type="button" class="btn-primary review-btn">Read Review</button>
          <button type="button" class="btn-secondary bookmark-btn ${saved ? "bookmarked" : ""}">
            ${saved ? "★ Bookmarked" : "Bookmark"}
          </button>
        </div>
      </div>
    `;

    card.querySelector(".review-btn").onclick = event => {
      event.stopPropagation();
      openLightbox(album);
    };
    card.querySelector(".bookmark-btn").onclick = event => {
      event.stopPropagation();
      toggleBookmark(album);
    };
    card.onclick = () => openLightbox(album);
    grid.appendChild(card);
  });

  more.classList.toggle("hidden", results.length <= visibleCount);
  more.textContent = `View more (${results.length - visibleCount} more)`;
}

function toggleBookmark(album) {
  // BACKEND optional (this feature is mostly frontend): sync bookmarks with GET/POST/DELETE /api/bookmarks
  bookmarks = isSaved(album.id)
    ? bookmarks.filter(item => String(item.id) !== String(album.id))
    : [...bookmarks, album];

  localStorage.setItem("musicAddictBookmarks", JSON.stringify(bookmarks));
  showAlbums();
  showBookmarks();
  updateBookmarkButton();
}

function showBookmarks() {
  bookmarkGrid.innerHTML = "";

  bookmarks.forEach(album => {
    const card = document.createElement("article");
    card.className = "album-card";
    card.innerHTML = `
      <div class="cover-box">${album.cover ? `<img src="${escapeHTML(album.cover)}" alt="">` : "COVER"}</div>
      <div class="card-meta">
        <h3>${escapeHTML(album.title || "Album Title")}</h3>
        <p class="card-artist">${escapeHTML(album.artist || "Artist")}</p>
        <p class="card-rating">★ ${escapeHTML(album.rating ?? "0.0")}/10</p>
        <p class="card-genre">${escapeHTML(album.genre || "Genre")}</p>
        <button type="button" class="btn-secondary remove-btn">✕ Remove</button>
      </div>
    `;
    card.querySelector(".remove-btn").onclick = () => toggleBookmark(album);
    bookmarkGrid.appendChild(card);
  });

  const slot = document.createElement("div");
  slot.className = "empty-slot";
  slot.innerHTML = `
    <div>🔖</div>
    <strong>No more bookmarks?</strong>
    <span>Click "Bookmark" on an album to save it.</span>
  `;
  bookmarkGrid.appendChild(slot);
}

function openLightbox(album) {
  selectedAlbum = album;
  // Fill the lightbox with the clicked album's details.
  $("LightboxCoverBox").innerHTML = album.cover
    ? `<img src="${escapeHTML(album.cover)}" alt="">`
    : "COVER";
  $("LightboxTitle").textContent = album.title || "Album Title";
  $("LightboxArtist").textContent = album.artist || "Artist";
  $("LightboxRating").textContent = `${album.rating ?? "0.0"} (${album.reviewCount ?? 0} reviews)`;
  $("LightboxType").textContent = album.type || "Album";
  $("LightboxGenre").textContent = album.genre || "Genre";
  $("LightboxReleased").textContent = album.released || "YYYY-MM-DD";
  updateSpotifyButton();
  updateBookmarkButton();
  albumLightbox.classList.remove("hidden");
}

function closeLightbox() {
  albumLightbox.classList.add("hidden");
  selectedAlbum = null;
  updateSpotifyButton();
}

function updateSpotifyButton() {
  // Show a clear status and disable the button if this album has no spotify link.
  const spotifyUrl = typeof selectedAlbum?.spotifyUrl === "string"
    ? selectedAlbum.spotifyUrl.trim()
    : "";
  const spotifyText = $("spotifyBtn").querySelector("span:last-child");
  $("spotifyBtn").disabled = !spotifyUrl;
  spotifyText.textContent = spotifyUrl
    ? "Listen on Spotify ↗"
    : "Spotify link unavailable";
}

function updateBookmarkButton() {
  if (selectedAlbum) {
    $("LightboxBookmarkBtn").textContent =
      isSaved(selectedAlbum.id) ? "★ Bookmarked" : "Bookmark Album";
  }
}

$("closeLightboxX").onclick = closeLightbox;
$("LightboxCloseBtn").onclick = closeLightbox;
$("LightboxBookmarkBtn").onclick = () => {
  if (selectedAlbum) toggleBookmark(selectedAlbum);
};
$("spotifyBtn").onclick = () => {
  const spotifyUrl = typeof selectedAlbum?.spotifyUrl === "string"
    ? selectedAlbum.spotifyUrl.trim()
    : "";
  if (spotifyUrl) {
    window.open(
      spotifyUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }
};
albumLightbox.onclick = event => {
  if (event.target === albumLightbox) closeLightbox();
};

more.onclick = () => {
  visibleCount += 6;
  showAlbums();
};
search.oninput = () => {
  visibleCount = 6;
  showAlbums();
};
sort.onchange = showAlbums;

// BACKEND OPTIONAL: logout session endpoint, if the app uses sessions or cookies.
loadAlbums();