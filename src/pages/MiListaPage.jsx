import { useState } from "react";
import { getDetails } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import useUserList from "../hooks/useUserList";
import { useWatched, useRecommendations } from "../hooks/useSocial";
import "./MiListaPage.css";

const getOtherUser = (user) => (user === "pau" ? "pipe" : "pau");
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function MiListaPage({ user }) {
  const [viewingOther, setViewingOther] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const otherUser = getOtherUser(user);
  const { list: myList, loading: myLoading, addItem, removeItem, isInList } = useUserList(user);
  const { list: otherList, loading: otherLoading } = useUserList(otherUser);
  const { markWatched, unmarkWatched, isWatched } = useWatched(user);
  const { sendRecommendation, removeRecommendation, isRecommended } = useRecommendations(user);

  const currentList = viewingOther ? otherList : myList;
  const currentLoading = viewingOther ? otherLoading : myLoading;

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

  if (currentLoading) {
    return <div className="mi-lista__loading">Cargando lista…</div>;
  }

  return (
    <div className="mi-lista">
      <div className="mi-lista__tabs">
        <button
          type="button"
          className={`mi-lista__tab ${!viewingOther ? "mi-lista__tab--active" : ""}`}
          onClick={() => setViewingOther(false)}
        >
          Mi lista
        </button>
        <button
          type="button"
          className={`mi-lista__tab ${viewingOther ? "mi-lista__tab--active" : ""}`}
          onClick={() => setViewingOther(true)}
        >
          Lista de {capitalize(otherUser)}
        </button>
      </div>

      {currentList.length === 0 ? (
        <p className="mi-lista__empty">
          {viewingOther
            ? `${capitalize(otherUser)} no tiene nada en su lista todavía.`
            : "Tu lista está vacía. Añade películas o series desde el catálogo."}
        </p>
      ) : (
        <div className="mi-lista__grid">
          {currentList.map((item) => (
            <MediaCard
              key={`${item.media_type}-${item.id}`}
              item={item}
              onClick={openDetail}
            />
          ))}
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
          readOnly={viewingOther}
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
