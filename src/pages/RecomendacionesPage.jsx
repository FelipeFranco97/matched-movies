import { useState } from "react";
import { getDetails, getPosterUrl, getMediaTitle, getMediaYear } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "./RecomendacionesPage.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function RecomendacionesPage({ user }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const otherUser = getOtherUser(user);
  const { addItem, removeItem, isInList } = useUserList(user);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const { recommendations, loading, dismissRecommendation, sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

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
    return <div className="recomendaciones__loading">Cargando recomendaciones…</div>;
  }

  return (
    <div className="recomendaciones">
      <h2 className="recomendaciones__title">Recomendaciones</h2>
      <p className="recomendaciones__subtitle">
        Películas y series que te han recomendado
      </p>

      {recommendations.length === 0 ? (
        <p className="recomendaciones__empty">
          No tienes recomendaciones aún. Cuando {capitalize(otherUser)} te recomiende algo, aparecerá aquí.
        </p>
      ) : (
        <div className="recomendaciones__list">
          {recommendations.map((rec) => {
            const item = rec.item;
            const fromName = capitalize(rec.from || "");
            const posterUrl = getPosterUrl(item.poster_path);
            const title = item.title || "";
            const year = item.release_date ? String(item.release_date).slice(0, 4) : "";
            const rating = item.vote_average != null ? item.vote_average.toFixed(1) : "-";

            return (
              <div key={rec._key} className="recomendaciones__card">
                <button
                  type="button"
                  className="recomendaciones__card-main"
                  onClick={() => openDetail(item)}
                >
                  <div className="recomendaciones__poster-wrap">
                    {posterUrl ? (
                      <img src={posterUrl} alt={title} className="recomendaciones__poster" loading="lazy" />
                    ) : (
                      <div className="recomendaciones__poster recomendaciones__poster--placeholder" />
                    )}
                  </div>
                  <div className="recomendaciones__info">
                    <span className="recomendaciones__from">
                      💌 {fromName} te recomendó
                    </span>
                    <span className="recomendaciones__item-title">{title}</span>
                    <span className="recomendaciones__meta">
                      {year && <span>{year}</span>}
                      {rating !== "-" && <span>★ {rating}</span>}
                      <span>{item.media_type === "tv" ? "Serie" : "Película"}</span>
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  className="recomendaciones__dismiss"
                  onClick={() => dismissRecommendation(rec._key)}
                  aria-label="Descartar recomendación"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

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
