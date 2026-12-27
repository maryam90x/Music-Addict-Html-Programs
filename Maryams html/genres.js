const genres = [
  { id: "hip-hop-rap", name: "Hip-Hop & Rap", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "rock-alt", name: "Rock & Alternative", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "pop", name: "Pop", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "electronic-dance", name: "Electronic & Dance", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "rnb-soul", name: "R&B & Soul", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "indie-folk", name: "Indie & Folk", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "jazz-blues", name: "Jazz & Blues", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "metal-heavy", name: "Metal & Heavy", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "classical", name: "Classical & Score", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "ambient-lofi", name: "Ambient & Lo-Fi", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "latin", name: "Latin & Urbano", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "k-pop", name: "K-Pop", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "country", name: "Country & Americana", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "punk", name: "Punk & Post-Punk", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "reggae-dub", name: "Reggae & Dub", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" },
  { id: "world", name: "World & Fusion", totalReviews: "0", totalAlbums: "0", trending: "Album Name", imageUrl: "" }
];

let searchText = "";
let itemsToShow = 12;

function filterGenres() {
  const query = searchText.trim().toLowerCase();
  if (!query) {
    return genres;
  }

  const matches = [];
  for (let i = 0; i < genres.length; i++) {
    const genre = genres[i];
    const nameMatch = genre.name.toLowerCase().includes(query);
    const trendMatch = genre.trending.toLowerCase().includes(query);

    if (nameMatch || trendMatch) {
      matches.push(genre);
    }
  }
  return matches;
}

function showGenres() {
  const grid = document.getElementById("genres-grid-container");
  const showMoreBtn = document.getElementById("genre-view-more-btn");
  if (!grid) return;

  const filtered = filterGenres();
  const limit = Math.min(itemsToShow, filtered.length);

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-catalog">No genres match your search.</p>`;
  } else {
    let html = "";

    for (let i = 0; i < limit; i++) {
      const genre = filtered[i];
      let imageBox = `<div class="genre-cover-placeholder"></div>`;

      if (genre.imageUrl) {
        imageBox = `<img src="${genre.imageUrl}" alt="${genre.name}" class="genre-cover-img" />`;
      }

      html += `
        <a href="album.html?genre=${encodeURIComponent(genre.name)}" class="genre-card">
          ${imageBox}
          <div class="genre-card-body">
            <h2 class="genre-title">${genre.name}</h2>
            <p class="genre-stats">${genre.totalReviews} Reviews &middot; ${genre.totalAlbums} Albums</p>
            <p class="genre-trending"><strong>Trending:</strong> ${genre.trending}</p>
          </div>
        </a>
      `;
    }

    grid.innerHTML = html;
  }

  if (showMoreBtn) {
    if (itemsToShow >= filtered.length) {
      showMoreBtn.hidden = true;
    } else {
      showMoreBtn.hidden = false;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  showGenres();

  const searchInput = document.getElementById("genre-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchText = e.target.value;
      itemsToShow = 12;
      showGenres();
    });
  }

  const showMoreBtn = document.getElementById("genre-view-more-btn");
  if (showMoreBtn) {
    showMoreBtn.addEventListener("click", () => {
      itemsToShow += 8;
      showGenres();
    });
  }
});