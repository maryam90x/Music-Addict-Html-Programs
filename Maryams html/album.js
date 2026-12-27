const bookmarkKey = "music_addict_bookmarks";

const featuredAlbum = {
  id: "album-of-the-week",
  badge: "FEATURED REVIEW · ALBUM OF THE WEEK",
  title: "Album Name",
  author: "Author Name",
  meta: "Alternative Pop · 2024 · 10 Tracks · 43 min",
  score: 9.5,
  criticsPick: true,
  description: "Display Albums Description — full review summary loaded from database.",
  coverUrl: ""
};

const albums = [];
for (let i = 0; i < 9; i++) {
  albums.push({
    id: "album-" + (i + 1),
    title: "ALBUM TITLE",
    artist: "Artist Name",
    score: 8.4,
    genre: "Pop / Indie",
    tracks: 16,
    year: 2024 + (i % 3),
    trendingRank: i + 1,
    criticsPick: i % 2 === 0,
    coverUrl: ""
  });
}

let currentFilter = "trending";
let currentGenre = "all";
let currentSort = "popular";
let searchText = "";
let shownCount = 6;

function getBookmarks() {
  const saved = localStorage.getItem(bookmarkKey);
  if (!saved) return [];
  return JSON.parse(saved);
}

function isBookmarked(id) {
  const list = getBookmarks();
  return list.indexOf(id) !== -1;
}

function toggleBookmark(id) {
  const list = getBookmarks();
  const index = list.indexOf(id);

  if (index !== -1) {
    list.splice(index, 1);
  } else {
    list.push(id);
  }

  localStorage.setItem(bookmarkKey, JSON.stringify(list));
  showFeaturedAlbum();
  showAlbums();
}

function showFeaturedAlbum() {
  const container = document.getElementById("featured-album-container");
  if (!container) return;

  const saved = isBookmarked(featuredAlbum.id);
  let coverHtml = `<div class="featured-cover-placeholder">ALBUM COVER</div>`;
  if (featuredAlbum.coverUrl) {
    coverHtml = `<img src="${featuredAlbum.coverUrl}" alt="${featuredAlbum.title}" class="featured-cover-img" />`;
  }

  let pickHtml = "";
  if (featuredAlbum.criticsPick) {
    pickHtml = `<span class="critics-tag">CRITICS&apos; PICK</span>`;
  }

  const btnClass = saved ? "btn-secondary-light is-bookmarked" : "btn-secondary-light";
  const btnText = saved ? "Bookmarked" : "Bookmark";

  container.innerHTML = `
    <div class="featured-media">
      <div class="featured-cover-wrap">
        ${coverHtml}
        <span class="vinyl-disc"></span>
      </div>
    </div>

    <div class="featured-details">
      <p class="featured-kicker">${featuredAlbum.badge}</p>
      <h1 class="featured-title">${featuredAlbum.title}</h1>
      <p class="featured-author">${featuredAlbum.author}</p>
      <p class="featured-meta">${featuredAlbum.meta}</p>

      <div class="featured-score-row">
        <span class="featured-rating">&#9733; <strong>${featuredAlbum.score.toFixed(1)}</strong> / 10</span>
        ${pickHtml}
      </div>

      <p class="featured-desc">${featuredAlbum.description}</p>

      <div class="card-actions">
        <a href="album-detail.html?id=${encodeURIComponent(featuredAlbum.id)}" class="btn-primary-purple">Read Review</a>
        <button type="button" class="${btnClass}" data-bookmark="${featuredAlbum.id}">${btnText}</button>
      </div>
    </div>
  `;
}

function getFilteredAlbums() {
  const list = [];
  const query = searchText.trim().toLowerCase();

  for (let i = 0; i < albums.length; i++) {
    const album = albums[i];

    if (currentGenre !== "all" && album.genre !== currentGenre) {
      continue;
    }

    if (query) {
      const titleMatch = album.title.toLowerCase().indexOf(query) !== -1;
      const artistMatch = album.artist.toLowerCase().indexOf(query) !== -1;
      if (!titleMatch && !artistMatch) {
        continue;
      }
    }

    list.push(album);
  }

  list.sort(function (a, b) {
    if (currentFilter === "recent") {
      return b.year - a.year;
    }
    if (currentFilter === "top-rated" || currentSort === "rating-desc") {
      return b.score - a.score;
    }
    if (currentSort === "year-desc") {
      return b.year - a.year;
    }
    if (currentSort === "title-asc") {
      return a.title.localeCompare(b.title);
    }
    return a.trendingRank - b.trendingRank;
  });

  return list;
}

function showAlbums() {
  const grid = document.getElementById("albums-grid-container");
  const viewMoreBtn = document.getElementById("view-more-btn");
  if (!grid) return;

  const filtered = getFilteredAlbums();
  const limit = Math.min(shownCount, filtered.length);

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-catalog">No albums match your current filter.</p>`;
  } else {
    let html = "";

    for (let i = 0; i < limit; i++) {
      const album = filtered[i];
      const saved = isBookmarked(album.id);

      let coverHtml = `<div class="catalog-cover-placeholder">COVER</div>`;
      if (album.coverUrl) {
        coverHtml = `<img src="${album.coverUrl}" alt="${album.title}" class="catalog-cover-img" />`;
      }

      let pickHtml = "";
      if (album.criticsPick) {
        pickHtml = `<span class="critics-tag is-small">Critics&apos; Pick</span>`;
      }

      const btnClass = saved
        ? "btn-secondary-light is-compact is-bookmarked"
        : "btn-secondary-light is-compact";
      const btnText = saved ? "Saved" : "Bookmark";

      html += `
        <article class="catalog-card">
          ${coverHtml}
          <div class="catalog-card-body">
            <h2 class="catalog-title">${album.title}</h2>
            <p class="catalog-artist">${album.artist}</p>
            <p class="catalog-score">&#9733; <strong>${album.score.toFixed(1)}</strong>/10</p>
            <p class="catalog-submeta">${album.genre} · ${album.tracks} Tracks</p>
            ${pickHtml}
            <div class="card-actions">
              <a href="album-detail.html?id=${encodeURIComponent(album.id)}" class="btn-primary-purple is-compact">Read Review</a>
              <button type="button" class="${btnClass}" data-bookmark="${album.id}">${btnText}</button>
            </div>
          </div>
        </article>
      `;
    }

    grid.innerHTML = html;
  }

  if (viewMoreBtn) {
    viewMoreBtn.hidden = shownCount >= filtered.length;
  }
}

document.addEventListener("DOMContentLoaded", function () {
  showFeaturedAlbum();
  showAlbums();

  const pills = document.querySelectorAll(".filter-pill");
  for (let i = 0; i < pills.length; i++) {
    pills[i].addEventListener("click", function () {
      for (let j = 0; j < pills.length; j++) {
        pills[j].classList.remove("is-active");
      }
      this.classList.add("is-active");
      currentFilter = this.dataset.filter;
      shownCount = 6;
      showAlbums();
    });
  }

  const genreSelect = document.getElementById("genre-select");
  if (genreSelect) {
    genreSelect.addEventListener("change", function (e) {
      currentGenre = e.target.value;
      shownCount = 6;
      showAlbums();
    });
  }

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", function (e) {
      currentSort = e.target.value;
      showAlbums();
    });
  }

  const searchInput = document.getElementById("album-search");
  if (searchInput) {
    searchInput.addEventListener("input", function (e) {
      searchText = e.target.value;
      shownCount = 6;
      showAlbums();
    });
  }

  const viewMoreBtn = document.getElementById("view-more-btn");
  if (viewMoreBtn) {
    viewMoreBtn.addEventListener("click", function () {
      shownCount += 12;
      showAlbums();
    });
  }

  document.addEventListener("click", function (e) {
    const bookmarkBtn = e.target.closest("[data-bookmark]");
    if (bookmarkBtn) {
      toggleBookmark(bookmarkBtn.dataset.bookmark);
    }
  });
});