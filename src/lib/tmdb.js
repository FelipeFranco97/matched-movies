const API_KEY = import.meta.env.VITE_TMDB_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

export const getPosterUrl = (path) =>
  path ? `${IMAGE_BASE}${path}` : null;

export const searchMovies = async (query) => {
  if (!query || query.length < 2) return [];
  try {
    const response = await fetch(
      `${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}&language=es-MX`
    );
    const data = await response.json();
    return (data.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv");
  } catch (error) {
    console.error("Error buscando:", error);
    return [];
  }
};

/** Películas y series en tendencia (día o semana) - Trae 2 páginas para completar grid */
export const getTrending = async (timeWindow = "week") => {
  try {
    const [p1, p2] = await Promise.all([
      fetch(`${BASE_URL}/trending/all/${timeWindow}?api_key=${API_KEY}&language=es-MX&page=1`),
      fetch(`${BASE_URL}/trending/all/${timeWindow}?api_key=${API_KEY}&language=es-MX&page=2`),
    ]);
    const d1 = await p1.json();
    const d2 = await p2.json();
    const results = [...(d1.results || []), ...(d2.results || [])];
    // Eliminar duplicados por ID
    const unique = Array.from(new Map(results.map(item => [item.id, item])).values());
    return unique;
  } catch (error) {
    console.error("Error trending:", error);
    return [];
  }
};

/** Películas populares - Trae 2 páginas */
export const getPopularMovies = async (page = 1) => {
  try {
    const realPage = (page - 1) * 2 + 1; // Si piden page 1, traemos 1 y 2.
    const [p1, p2] = await Promise.all([
      fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-MX&page=${realPage}`),
      fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-MX&page=${realPage + 1}`),
    ]);
    const d1 = await p1.json();
    const d2 = await p2.json();
    const results = [...(d1.results || []), ...(d2.results || [])];
    return results.map((m) => ({ ...m, media_type: "movie" }));
  } catch (error) {
    console.error("Error películas populares:", error);
    return [];
  }
};

/** Series populares - Trae 2 páginas */
export const getPopularTV = async (page = 1) => {
  try {
    const realPage = (page - 1) * 2 + 1;
    const [p1, p2] = await Promise.all([
      fetch(`${BASE_URL}/tv/popular?api_key=${API_KEY}&language=es-MX&page=${realPage}`),
      fetch(`${BASE_URL}/tv/popular?api_key=${API_KEY}&language=es-MX&page=${realPage + 1}`),
    ]);
    const d1 = await p1.json();
    const d2 = await p2.json();
    const results = [...(d1.results || []), ...(d2.results || [])];
    return results.map((m) => ({ ...m, media_type: "tv" }));
  } catch (error) {
    console.error("Error series populares:", error);
    return [];
  }
};

/** Películas por género (discover) - Trae 2 páginas */
export const getDiscoverMovies = async (genreId, page = 1, sortBy = "popularity.desc") => {
  try {
    const realPage = (page - 1) * 2 + 1;
    const [p1, p2] = await Promise.all([
      fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=es-MX&with_genres=${genreId}&page=${realPage}&sort_by=${sortBy}&vote_count.gte=50`),
      fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=es-MX&with_genres=${genreId}&page=${realPage + 1}&sort_by=${sortBy}&vote_count.gte=50`),
    ]);
    const d1 = await p1.json();
    const d2 = await p2.json();
    const results = [...(d1.results || []), ...(d2.results || [])];
    const mapped = results.map((m) => ({ ...m, media_type: "movie" }));
    mapped.totalPages = Math.ceil((d1.total_pages || 0) / 2);
    return mapped;
  } catch (error) {
    console.error("Error discover películas:", error);
    return [];
  }
};

/** Series por género (discover) - Trae 2 páginas */
export const getDiscoverTV = async (genreId, page = 1, sortBy = "popularity.desc") => {
  try {
    const realPage = (page - 1) * 2 + 1;
    const [p1, p2] = await Promise.all([
      fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=es-MX&with_genres=${genreId}&page=${realPage}&sort_by=${sortBy}&vote_count.gte=50`),
      fetch(`${BASE_URL}/discover/tv?api_key=${API_KEY}&language=es-MX&with_genres=${genreId}&page=${realPage + 1}&sort_by=${sortBy}&vote_count.gte=50`),
    ]);
    const d1 = await p1.json();
    const d2 = await p2.json();
    const results = [...(d1.results || []), ...(d2.results || [])];
    const mapped = results.map((m) => ({ ...m, media_type: "tv" }));
    mapped.totalPages = Math.ceil((d1.total_pages || 0) / 2);
    return mapped;
  } catch (error) {
    console.error("Error discover series:", error);
    return [];
  }
};

/** IDs de género TMDB (películas) */
export const GENRE_IDS = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  drama: 18,
  fantasy: 14,
  horror: 27,
  romance: 10749,
  "sci-fi": 878,
  thriller: 53,
  western: 37,
};

/** Géneros con slug para rutas y etiqueta: una fila por género en el catálogo */
export const GENRES = [
  { slug: "terror", label: "Terror", id: GENRE_IDS.horror, tv_id: 9648 }, // Mapping Horror to Mystery for TV fallback? Or just stay with horror if existing? Actually 27 exists on some TV? Let's try 10765 or just leave it. User compliant suggests empty. Let's try 9648 (Mystery) as closest.
  { slug: "accion", label: "Acción", id: GENRE_IDS.action, tv_id: 10759 },
  { slug: "aventura", label: "Aventura", id: GENRE_IDS.adventure, tv_id: 10759 },
  { slug: "comedia", label: "Comedia", id: GENRE_IDS.comedy },
  { slug: "drama", label: "Drama", id: GENRE_IDS.drama },
  { slug: "romance", label: "Romance", id: GENRE_IDS.romance },
  { slug: "ciencia-ficcion", label: "Ciencia ficción", id: GENRE_IDS["sci-fi"], tv_id: 10765 },
  { slug: "thriller", label: "Thriller", id: GENRE_IDS.thriller, tv_id: 9648 }, // Thriller -> Mystery
  { slug: "fantasia", label: "Fantasía", id: GENRE_IDS.fantasy, tv_id: 10765 },
  { slug: "animacion", label: "Animación", id: GENRE_IDS.animation },
  { slug: "crimen", label: "Crimen", id: GENRE_IDS.crime },
  { slug: "western", label: "Western", id: GENRE_IDS.western },
];

export const getGenreBySlug = (slug) => GENRES.find((g) => g.slug === slug);

/** Detalles de una película */
export const getMovieDetails = async (movieId) => {
  try {
    const [movieRes, creditsRes] = await Promise.all([
      fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=es-MX`),
      fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=es-MX`),
    ]);
    const movie = await movieRes.json();
    const credits = await creditsRes.json();
    if (movie.success === false) return null;
    return {
      ...movie,
      media_type: "movie",
      title: movie.title,
      release_date: movie.release_date,
      year: movie.release_date ? movie.release_date.slice(0, 4) : null,
      cast: (credits.cast || []).slice(0, 10),
    };
  } catch (error) {
    console.error("Error detalles película:", error);
    return null;
  }
};

/** Detalles de una serie */
export const getTVDetails = async (tvId) => {
  try {
    const [tvRes, creditsRes] = await Promise.all([
      fetch(`${BASE_URL}/tv/${tvId}?api_key=${API_KEY}&language=es-MX`),
      fetch(`${BASE_URL}/tv/${tvId}/credits?api_key=${API_KEY}&language=es-MX`),
    ]);
    const tv = await tvRes.json();
    const credits = await creditsRes.json();
    if (tv.success === false) return null;
    return {
      ...tv,
      media_type: "tv",
      title: tv.name,
      release_date: tv.first_air_date,
      year: tv.first_air_date ? tv.first_air_date.slice(0, 4) : null,
      cast: (credits.cast || []).slice(0, 10),
    };
  } catch (error) {
    console.error("Error detalles serie:", error);
    return null;
  }
};

/** Detalles según tipo (movie | tv) */
export const getDetails = async (mediaType, id) => {
  if (mediaType === "movie") return getMovieDetails(id);
  if (mediaType === "tv") return getTVDetails(id);
  return null;
};

/** Nombre para mostrar (película vs serie) */
export const getMediaTitle = (item) => {
  if (!item) return "";
  return item.media_type === "tv" ? (item.name || item.title) : (item.title || item.name);
};

/** Año para mostrar */
export const getMediaYear = (item) => {
  if (!item) return "";
  const date = item.media_type === "tv" ? (item.first_air_date || item.release_date) : (item.release_date || item.first_air_date);
  return date ? String(date).slice(0, 4) : "";
};
