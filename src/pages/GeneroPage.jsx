import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getDiscoverMovies, getDiscoverTV, getDetails, getGenreBySlug } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import Pagination from "../components/Pagination";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "./GeneroPage.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function GeneroPage({ user }) {
  const { genreSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("p") || "1", 10));

  const [filterType, setFilterType] = useState("all"); // all, movie, tv
  const [sortBy, setSortBy] = useState("popularity.desc"); // popularity.desc, vote_average.desc, vote_average.asc

  const [movies, setMovies] = useState([]);
  const [tv, setTV] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const genre = getGenreBySlug(genreSlug);
  const { addItem, removeItem, isInList } = useUserList(user);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const otherUser = getOtherUser(user);
  const { sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

  const combined = [...movies, ...tv].sort((a, b) => {
    if (sortBy === "vote_average.desc") return b.vote_average - a.vote_average;
    if (sortBy === "vote_average.asc") return a.vote_average - b.vote_average;
    return b.popularity - a.popularity;
  });

  useEffect(() => {
    if (!genre) {
      setMovies([]);
      setTV([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const promises = [];
    if (filterType === "all" || filterType === "movie") {
      promises.push(getDiscoverMovies(genre.id, page, sortBy));
    } else {
      promises.push(Promise.resolve([]));
    }

    if (filterType === "all" || filterType === "tv") {
      // Usar ID específico de TV si existe (e.g. Action=10759), si no el de cine
      const tvGenreId = genre.tv_id || genre.id;
      promises.push(getDiscoverTV(tvGenreId, page, sortBy));
    } else {
      promises.push(Promise.resolve([]));
    }

    Promise.all(promises)
      .then(([moviesData, tvData]) => {
        setMovies(moviesData);
        setTV(tvData);
      })
      .catch((err) => {
        console.error("Error cargando género:", err);
        setMovies([]);
        setTV([]);
      })
      .finally(() => setLoading(false));
  }, [genre?.id, page, filterType, sortBy]);

  useEffect(() => {
    if (!genre) return;
    document.title = `${genre.label} — Catálogo`;
    return () => { document.title = "Matched Movies"; };
  }, [genre]);

  const openDetail = async (item) => {
    setSelectedItem(item);
    setDetail(null);
    setDetailLoading(true);
    const mediaType = item.media_type || "movie";
    const data = await getDetails(mediaType, item.id);
    setDetail(data);
    setDetailLoading(false);
  };

  const closeDetail = () => {
    setSelectedItem(null);
    setDetail(null);
  };

  const goToPage = (newPage) => {
    if (newPage < 1) return;
    setSearchParams({ p: String(newPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!genre) {
    return (
      <div className="genero">
        <p className="genero__empty">Género no encontrado.</p>
      </div>
    );
  }

  if (loading && combined.length === 0) {
    return (
      <div className="genero">
        <h1 className="genero__title">{genre.label}</h1>
        <div className="genero__loading">Cargando…</div>
      </div>
    );
  }

  return (
    <div className="genero">
      <h1 className="genero__title">{genre.label}</h1>
      <p className="genero__subtitle">Explora películas y series de {genre.label.toLowerCase()}</p>

      <div className="genero__controls">
        <div className="genero__control-group">
          <label htmlFor="filterType">Tipo:</label>
          <select
            id="filterType"
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setSearchParams({ p: "1" }); // Reset page on filter change
            }}
          >
            <option value="all">Todos</option>
            <option value="movie">Películas</option>
            <option value="tv">Series</option>
          </select>
        </div>

        <div className="genero__control-group">
          <label htmlFor="sortBy">Orden:</label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setSearchParams({ p: "1" }); // Reset page on sort change
            }}
          >
            <option value="popularity.desc">Más populares</option>
            <option value="vote_average.desc">Mejor valoradas</option>
            <option value="vote_average.asc">Peor valoradas</option>
          </select>
        </div>
      </div>

      <div className="genero__grid">
        {combined.map((item) => (
          <MediaCard
            key={`${item.media_type}-${item.id}`}
            item={item}
            onClick={openDetail}
          />
        ))}
      </div>

      <Pagination
        currentPage={page}
        onPageChange={goToPage}
        totalPages={Math.max(movies.totalPages || 0, tv.totalPages || 0) || 1}
      />

      {(selectedItem || detailLoading) && (
        <DetailModal
          detail={detail}
          loading={detailLoading}
          onClose={closeDetail}
          onAddToList={addItem}
          onRemoveFromList={removeItem}
          isInList={detail ? isInList(detail.id, detail.media_type) : false}
          isWatched={detail ? isWatched(detail.id, detail.media_type) : false}
          onMarkWatched={markWatched}
          onUnmarkWatched={unmarkWatched}
          onRecommend={(item) => sendRecommendation(otherUser, item)}
          onRemoveRecommend={(item) => removeRecommendation(otherUser, item.id, item.media_type)}
          isRecommended={detail ? isRecommended(detail.id, detail.media_type) : false}
          otherUserName={capitalize(otherUser)}
        />
      )}
    </div>
  );
}
