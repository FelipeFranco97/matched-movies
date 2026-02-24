import { useState } from "react";
import { getDetails } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import { useBothLists } from "../hooks/useUserList";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "./CoincidenciaPage.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function CoincidenciaPage({ user }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { matching, loading } = useBothLists();
  const { addItem, removeItem, isInList } = useUserList(user);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const otherUser = getOtherUser(user);
  const { sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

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
    return <div className="coincidencia__loading">Cargando coincidencias…</div>;
  }

  if (matching.length === 0) {
    return (
      <div className="coincidencia coincidencia--empty">
        <h2 className="coincidencia__title">Coincidencia</h2>
        <p className="coincidencia__empty">
          Aún no hay películas o series en común en las listas de Pau y Pipe. Cuando ambos añadan el mismo título, aparecerá aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="coincidencia">
      <h2 className="coincidencia__title">Coincidencia</h2>
      <p className="coincidencia__subtitle">Películas y series que están en la lista de Pau y de Pipe</p>
      <div className="coincidencia__grid">
        {matching.map((item) => (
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
