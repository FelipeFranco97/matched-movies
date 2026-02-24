import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { searchMovies, getDetails } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "./BuscarPage.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function BuscarPage({ user }) {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") || "";

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { addItem, removeItem, isInList } = useUserList(user);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const otherUser = getOtherUser(user);
  const { sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    searchMovies(q.trim())
      .then((data) => {
        setResults(data);
      })
      .catch((err) => {
        console.error("Error buscando:", err);
        setResults([]);
      })
      .finally(() => setLoading(false));
  }, [q]);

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

  if (!q.trim()) {
    return (
      <div className="buscar">
        <p className="buscar__empty">Escribe algo en el buscador para encontrar películas y series.</p>
      </div>
    );
  }

  const SKELETON_COUNT = 12;

  if (loading) {
    return (
      <div className="buscar">
        <h2 className="buscar__title">Buscando «{q}»…</h2>
        <p className="buscar__count">Cargando…</p>
        <div className="buscar__grid">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <MediaCard key={`skeleton-${i}`} loading />
          ))}
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="buscar">
        <h2 className="buscar__title">Resultados para «{q}»</h2>
        <p className="buscar__empty">No encontramos nada con ese texto. Prueba con otro nombre o parte del título.</p>
      </div>
    );
  }

  return (
    <div className="buscar">
      <h2 className="buscar__title">Resultados para «{q}»</h2>
      <p className="buscar__count">{results.length} resultado{results.length !== 1 ? "s" : ""}</p>
      <div className="buscar__grid">
        {results.map((item) => (
          <MediaCard
            key={`${item.media_type}-${item.id}`}
            item={item}
            onClick={openDetail}
          />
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
