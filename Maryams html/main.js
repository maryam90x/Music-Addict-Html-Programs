function showEditorsChoice(item) {
  const el = document.getElementById("editors-choice-container");
  if (!el) return;

  const starCount = item.stars || 5;
  let stars = "";
  for (let i = 0; i < starCount; i++) {
    stars += "★";
  }

  let coverHtml = `<div class="editor-cover"></div>`;
  if (item.coverUrl) {
    coverHtml = `<img src="${item.coverUrl}" alt="${item.title}" class="editor-cover" />`;
  }

  el.innerHTML = `
    <div class="panel-header">
      <h2 class="panel-title">Editor&apos;s Choice</h2>
    </div>
    ${coverHtml}
    <div class="score-row">
      <span class="score-pill">${Number(item.score).toFixed(1)}/10</span>
      <span class="stars">${stars}</span>
    </div>
    <p class="editor-badge"><strong>Most</strong> ${item.badge}</p>
    <h3 class="editor-title">${item.title}</h3>
    <p class="editor-summary">${item.summary}</p>
    <a href="album.html?id=${encodeURIComponent(item.id)}" class="btn-outline">Read Review</a>
  `;
}

function showNewReleases(items) {
  const el = document.getElementById("new-releases-container");
  if (!el) return;

  let html = "";
  for (let i = 0; i < items.length; i++) {
    const album = items[i];
    let thumb = `<div class="release-thumb"></div>`;
    if (album.coverUrl) {
      thumb = `<img src="${album.coverUrl}" alt="${album.title}" class="release-thumb" />`;
    }

    html += `
      <a href="album.html?id=${encodeURIComponent(album.id)}" class="release-card">
        ${thumb}
        <p class="release-title">${album.title}</p>
        <p class="release-artist">${album.artist}</p>
      </a>
    `;
  }
  el.innerHTML = html;
}

function showPopular(items) {
  const el = document.getElementById("popular-container");
  if (!el) return;

  let html = "";
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let pct = (item.rating / 10) * 100;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;

    let thumb = `<div class="popular-thumb"></div>`;
    if (item.coverUrl) {
      thumb = `<img src="${item.coverUrl}" alt="${item.title}" class="popular-thumb" />`;
    }

    html += `
      <a href="album.html?id=${encodeURIComponent(item.id)}" class="popular-item">
        <span class="popular-rank">${item.rank}</span>
        ${thumb}
        <div>
          <p class="popular-title">${item.title}</p>
          <p class="popular-artist">${item.artist}</p>
        </div>
        <div class="popular-meter">
          <div>&#9733; <strong>${Number(item.rating).toFixed(1)}</strong> &nbsp; ${item.reviews} reviews</div>
          <div class="meter-track"><div class="meter-fill" style="width:${pct}%"></div></div>
        </div>
      </a>
    `;
  }
  el.innerHTML = html;
}

function showSuggestions(items) {
  const el = document.getElementById("suggestions-container");
  if (!el) return;

  let html = "";
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let thumb = `<div class="suggestion-thumb"></div>`;
    if (item.coverUrl) {
      thumb = `<img src="${item.coverUrl}" alt="${item.title}" class="suggestion-thumb" />`;
    }

    html += `
      <a href="playlist.html?id=${encodeURIComponent(item.id)}" class="suggestion-card">
        ${thumb}
        <h3 class="suggestion-title">${item.title}</h3>
        <p class="suggestion-sub">${item.subtitle}</p>
      </a>
    `;
  }
  el.innerHTML = html;
}

function setupNewsletter() {
  const form = document.getElementById("newsletter-form");
  const status = document.getElementById("newsletter-status");
  if (!form || !status) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const input = form.querySelector('input[name="email"]');
    const email = input ? input.value : "";
    status.textContent = "Subscribed " + email;
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", function () {
  showEditorsChoice(editorsChoice);
  showNewReleases(newReleases);
  showPopular(popularAlbums);
  showSuggestions(suggestions);
  setupNewsletter();
});