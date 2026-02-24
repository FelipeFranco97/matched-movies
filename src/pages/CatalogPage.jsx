import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getTrending,
  getPopularMovies,
  getPopularTV,
  getDiscoverMovies,
  getDiscoverTV,
  getDetails,
  GENRES,
} from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "../components/Catalog.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const SPECIAL_CATEGORIES = [
  { id: "trending", label: "En tendencia", slug: null, fetch: () => getTrending("week") },
  { id: "movies", label: "Películas populares", slug: null, fetch: () => getPopularMovies(1) },
  { id: "tv", label: "Series populares", slug: null, fetch: () => getPopularTV(1) },
];

const CATEGORIES = [
  ...SPECIAL_CATEGORIES,
  ...GENRES.map((g) => ({
    id: g.slug,
    label: g.label,
    slug: g.slug,
    fetch: () =>
      Promise.all([getDiscoverMovies(g.id), getDiscoverTV(g.id)]).then(([a, b]) => [...a, ...b]),
  })),
];

export default function CatalogPage({ user }) {
  const [categoriesData, setCategoriesData] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { addItem, removeItem, isInList } = useUserList(user);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const otherUser = getOtherUser(user);
  const { sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all(
      CATEGORIES.map(async (cat) => {
        const results = await cat.fetch();
        return { id: cat.id, results: Array.isArray(results) ? results : [] };
      })
    )
      .then((arr) => {
        if (cancelled) return;
        const next = {};
        arr.forEach(({ id, results }) => {
          // Cortamos a 24 para que cuadre el grid (multiplos de 2, 3, 4, 6, 8)
          next[id] = results.slice(0, 24);
        });
        setCategoriesData(next);
      })
      .catch((err) => console.error("Error cargando catálogo:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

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

  if (loading) {
    return <div className="catalog__loading">Cargando catálogo…</div>;
  }

  return (
    <div className="catalog">
      <div className="catalog__sections">
        {CATEGORIES.map((cat) => (
          <section key={cat.id} className="catalog__section">
            {cat.slug ? (
              <Link to={`/genero/${cat.slug}`} className="catalog__section-title catalog__section-title--link">
                {cat.label}
              </Link>
            ) : (
              <h2 className="catalog__section-title">{cat.label}</h2>
            )}
            <div className="catalog__row">
              {(categoriesData[cat.id] || []).map((item) => (
                <MediaCard
                  key={`${item.media_type}-${item.id}`}
                  item={item}
                  onClick={openDetail}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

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
