// ------------------ CONFIG ------------------
const API_KEY = "3517af2576d68edb23131f4913a0003d"; // ⚠️ Don't expose in production
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE_URL = "https://image.tmdb.org/t/p/w500"; // TMDB image path

const GENRE_MAP = {
  happy: 35,       // Comedy
  sad: 18,         // Drama
  romantic: 10749, // Romance
  thriller: 53,    // Thriller
  action: 28       // Action
};

// ------------------ DOM ELEMENTS ------------------
const moviesEl = document.getElementById("movies");
const infoEl = document.getElementById("info");
const loaderEl = document.getElementById("loader");

// ------------------ LOCAL STORAGE ------------------
function getWatchlist() {
  return JSON.parse(localStorage.getItem("watchlist")) || [];
}

function saveToWatchlist(movie) {
  let watchlist = getWatchlist();
  if (watchlist.find(m => m.id === movie.id)) {
    alert("✅ Already in Watchlist");
    return;
  }
  watchlist.push(movie);
  localStorage.setItem("watchlist", JSON.stringify(watchlist));
  alert("🎬 Added to Watchlist!");
}

function showWatchlist() {
  const watchlist = getWatchlist();
  displayMovies(watchlist, true);
}

// ------------------ FETCH MOVIES ------------------
async function fetchMoviesByMood(mood) {
  const genreId = GENRE_MAP[mood];
  if (!genreId) {
    infoEl.textContent = "Invalid mood selected!";
    return;
  }

  loaderEl.style.display = "block";
  moviesEl.style.display = "none";

  try {
    const response = await fetch(
      `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`
    );
    const data = await response.json();

    displayMovies(data.results);
  } catch (error) {
    infoEl.textContent = "Failed to fetch movies. Please try again.";
    console.error(error);
  } finally {
    loaderEl.style.display = "none";
  }
}

// ------------------ DISPLAY MOVIES ------------------
function displayMovies(movies, isWatchlist = false) {
  moviesEl.innerHTML = "";
  if (!movies || movies.length === 0) {
    infoEl.textContent = isWatchlist
      ? "Your Watchlist is empty!"
      : "No movies found for this mood!";
    return;
  }

  infoEl.textContent = isWatchlist
    ? "🎬 Your Watchlist:"
    : "Here are your recommendations:";
  moviesEl.style.display = "grid";

  movies.forEach(movie => {
    const card = document.createElement("div");
    card.classList.add("movie-card");

    const poster = movie.poster_path
      ? `${IMG_BASE_URL}${movie.poster_path}`
      : "https://via.placeholder.com/500x750?text=No+Image";

    card.innerHTML = `
      <img src="${poster}" alt="${movie.title}" />
      <h3>${movie.title}</h3>
      <p>⭐ ${movie.vote_average}</p>
      <p>${movie.release_date || "Unknown date"}</p>
    `;

    // Add "Add to Watchlist" button (not in Watchlist view)
    if (!isWatchlist) {
      const btn = document.createElement("button");
      btn.classList.add("add-btn");
      btn.textContent = "➕ Add to Watchlist";
      btn.onclick = () => saveToWatchlist(movie);
      card.appendChild(btn);
    }

    moviesEl.appendChild(card);
  });
}
