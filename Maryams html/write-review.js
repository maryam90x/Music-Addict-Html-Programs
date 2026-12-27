const draftKey = "music_addict_review_draft";

const sampleAlbums = [
  { title: "Hit Me Hard and Soft", artist: "Billie Eilish", genre: "Alternative Pop", year: 2024, tracks: 10, duration: "43 min" },
  { title: "Sour", artist: "Olivia Rodrigo", genre: "Pop / Indie", year: 2021, tracks: 11, duration: "34 min" },
  { title: "Midnight Echoes", artist: "The Statics", genre: "Synth / Lo-Fi", year: 2025, tracks: 12, duration: "46 min" }
];

let rating = 0;

function setRating(value) {
  rating = value;
  const readout = document.getElementById("rating-readout");
  if (readout) {
    readout.textContent = rating + " / 5";
  }

  const stars = document.querySelectorAll("#star-picker .star-btn");
  for (let i = 0; i < stars.length; i++) {
    const btn = stars[i];
    const starVal = Number(btn.dataset.rating);
    if (starVal <= rating) {
      btn.classList.add("is-filled");
    } else {
      btn.classList.remove("is-filled");
    }
  }
}

function loadSuggestions() {
  const list = document.getElementById("album-suggestions");
  if (!list) return;

  let html = "";
  for (let i = 0; i < sampleAlbums.length; i++) {
    html += `<option value="${sampleAlbums[i].title}"></option>`;
  }
  list.innerHTML = html;
}

function updateAlbumPreview(query) {
  const cleanQuery = query.trim().toLowerCase();
  let match = null;

  for (let i = 0; i < sampleAlbums.length; i++) {
    if (sampleAlbums[i].title.toLowerCase() === cleanQuery) {
      match = sampleAlbums[i];
      break;
    }
  }

  const titleEl = document.getElementById("selected-album-title");
  const artistEl = document.getElementById("selected-album-artist");
  const genreYearEl = document.getElementById("selected-album-genre-year");
  const lengthEl = document.getElementById("selected-album-length");

  if (!titleEl || !artistEl || !genreYearEl || !lengthEl) return;

  if (!match) {
    titleEl.textContent = query.trim() || "Album Name";
    artistEl.textContent = "Artist Name";
    genreYearEl.textContent = "Genre · Year";
    lengthEl.textContent = "00 Tracks · 00 min";
    return;
  }

  titleEl.textContent = match.title;
  artistEl.textContent = match.artist;
  genreYearEl.textContent = match.genre + " · " + match.year;
  lengthEl.textContent = match.tracks + " Tracks · " + match.duration;
}

function getSelectedTags() {
  const selected = document.querySelectorAll("#tags-list .tag-chip.is-selected");
  const tags = [];
  for (let i = 0; i < selected.length; i++) {
    tags.push(selected[i].dataset.tag);
  }
  return tags;
}

function getFormData() {
  const albumInput = document.getElementById("album-search-input");
  const titleInput = document.getElementById("review-title");
  const bodyInput = document.getElementById("review-body");
  const trackInput = document.getElementById("standout-track");

  return {
    album: albumInput ? albumInput.value.trim() : "",
    rating: rating,
    title: titleInput ? titleInput.value.trim() : "",
    body: bodyInput ? bodyInput.value.trim() : "",
    standoutTrack: trackInput ? trackInput.value.trim() : "",
    tags: getSelectedTags()
  };
}

function loadDraft() {
  const saved = localStorage.getItem(draftKey);
  if (!saved) return;

  const draft = JSON.parse(saved);
  const albumInput = document.getElementById("album-search-input");
  const titleInput = document.getElementById("review-title");
  const bodyInput = document.getElementById("review-body");
  const trackInput = document.getElementById("standout-track");

  if (albumInput && draft.album) {
    albumInput.value = draft.album;
    updateAlbumPreview(draft.album);
  }
  if (titleInput && draft.title) {
    titleInput.value = draft.title;
  }
  if (bodyInput && draft.body) {
    bodyInput.value = draft.body;
  }
  if (trackInput && draft.standoutTrack) {
    trackInput.value = draft.standoutTrack;
  }
  if (typeof draft.rating === "number") {
    setRating(draft.rating);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  loadSuggestions();
  loadDraft();

  const starPicker = document.getElementById("star-picker");
  if (starPicker) {
    starPicker.addEventListener("click", function (e) {
      const btn = e.target.closest(".star-btn");
      if (!btn) return;
      setRating(Number(btn.dataset.rating));
    });
  }

  const albumInput = document.getElementById("album-search-input");
  if (albumInput) {
    albumInput.addEventListener("input", function (e) {
      updateAlbumPreview(e.target.value);
    });
  }

  const tagsList = document.getElementById("tags-list");
  if (tagsList) {
    tagsList.addEventListener("click", function (e) {
      const addBtn = e.target.closest("#add-tag-btn");
      if (addBtn) {
        const custom = window.prompt("Add a tag (e.g. Late-Night, Vocals):");
        if (!custom || !custom.trim()) return;

        const clean = custom.trim();
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tag-chip is-selected";
        chip.dataset.tag = clean;
        chip.textContent = clean;
        addBtn.before(chip);
        return;
      }

      const chip = e.target.closest(".tag-chip");
      if (chip) {
        chip.classList.toggle("is-selected");
      }
    });
  }

  const saveDraftBtn = document.getElementById("save-draft-btn");
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", function () {
      const data = getFormData();
      localStorage.setItem(draftKey, JSON.stringify(data));
      const status = document.getElementById("review-status");
      if (status) {
        status.textContent = "Draft saved locally.";
      }
    });
  }

  const form = document.getElementById("write-review-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const data = getFormData();
      const status = document.getElementById("review-status");

      if (!data.album || !data.title || !data.body || data.rating < 1) {
        if (status) {
          status.textContent = "Please choose an album, rating (1-5), title, and review.";
        }
        return;
      }

      localStorage.removeItem(draftKey);
      if (status) {
        status.textContent = 'Review published for "' + data.album + '" (' + data.rating + '/5).';
      }
      form.reset();
      setRating(0);
      updateAlbumPreview("");
    });
  }
});