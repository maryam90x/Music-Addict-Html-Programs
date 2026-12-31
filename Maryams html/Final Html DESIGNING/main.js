var albums = [];
var reviews = []; // Stored in memory
var currentUser = null; // Tracks logged-in account from backend session

function loadHomeData() // Pulls albums and reviews from backend
{
  //backend data fetching/connect here
  fetch("/api/home")
    .then(function (res) { return res.json(); })
    .then(function (data) {
      albums = data.albums || [];
      reviews = data.reviews || [];
      currentUser = data.user || data.currentUser || null;
      showAlbums();
      showReviews();
    })
    .catch(function () {
      albums = [];
      reviews = [];
      currentUser = null;
      showAlbums();
      showReviews();
    });
}

// Redirects guests to login since reviews require an account
function requireLoginForReview() {
  if (currentUser) return true;
  window.location.href = "login.html?redirect=" + encodeURIComponent("index.html");
  return false;
}

// this here builds the album cards and fills the dropdown meun in the review popup
function showAlbums() {
  var grid = document.getElementById("albumsGrid");
  var select = document.getElementById("albumSelect");
  grid.innerHTML = "";
  select.innerHTML = "";

  for (var i = 0; i < albums.length; i++)  //card-building code once for every album 
    {
    var a = albums[i];
    var coverHtml = a.cover
      ? '<img src="' + a.cover + '" alt="' + a.title + '" />'
      : "COVER";
    grid.innerHTML +=
      '<div class="album"><div class="cover">' + coverHtml + '</div><div>' +
      "<strong>" + a.title + "</strong>" +
      "<small>" + a.artist + "</small>" +
      "<small>★ " + a.score + " · " + a.genre + "</small>" +
      "</div></div>";
    select.innerHTML += '<option value="' + a.id + '">' + a.title + "</option>";
  }
}

function showReviews() {
  var grid = document.getElementById("reviewsGrid");
  var scroll = document.getElementById("reviewsScroll");
  var empty = document.getElementById("emptyMsg");
  grid.innerHTML = "";

  if (reviews.length === 0) {
    scroll.style.display = "none";
    empty.hidden = false;
    return;
  }

  scroll.style.display = "block";
  empty.hidden = true;

  for (var i = 0; i < reviews.length; i++) 
    {
    var r = reviews[i];
    // rating for a 5-character bar
    var stars = "★★★★★".slice(0, r.stars) + "☆☆☆☆☆".slice(0, 5 - r.stars);
    grid.innerHTML +=
      '<div class="review">' +
      '<div class="top"><div><strong>' + r.name + "</strong><br><small>" + r.album + "</small></div><span>" + r.time + "</span></div>" +
      "<small>" + stars + "</small>" +
      "<p>" + r.body + "</p>" +
      '<button class="like ' + (r.liked ? "on" : "") + '" type="button" onclick="toggleLike(' + i + ')">Like (' + r.likes + ")</button>" +
      "</div>";
  }
}

// Sends a message to the backend to toggle the like status of a review, then reloads the reviews
function toggleLike(i) {
  var r = reviews[i];
  if (!r) return;

  fetch("/api/reviews/" + r.id + "/like", { method: "POST" })
    .then(function (res) { return res.json(); })
    .then(function () { loadHomeData(); });
}

var Lightbox = document.getElementById("Lightbox");
document.getElementById("openLightbox").onclick = function () {
  if (!requireLoginForReview()) return;
  Lightbox.classList.add("open");
}; // Open and close the Write A Review pop-up
document.getElementById("closeLightbox").onclick = function () { Lightbox.classList.remove("open"); };

document.getElementById("reviewForm").onsubmit = function (e) {
  e.preventDefault();
  if (!requireLoginForReview()) return;
  var body = document.getElementById("reviewInput").value.trim();
  if (!body) return;

   //backend data  fetching/connect here
  fetch("/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      albumId: document.getElementById("albumSelect").value,
      stars: Number(document.getElementById("ratingSelect").value),
      body: body
    })
  })
    .then(function (res) {
      if (res.status === 401) {
        window.location.href = "login.html?redirect=" + encodeURIComponent("index.html");
        return null;
      }
      return res.json();
    })
    .then(function (data) 
    { //this here it waits for the backend to confirm the review was saved, then clears the form
      if (!data) return;
      e.target.reset();
      Lightbox.classList.remove("open");
      loadHomeData();
    });
};

loadHomeData();