import { useState } from "react";
import { getDetails } from "../lib/tmdb";
import MediaCard from "../components/MediaCard";
import DetailModal from "../components/DetailModal";
import useUserList from "../hooks/useUserList";
import "./MiListaPage.css";

export default function MiListaPage({ user }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const { list, loading, addItem, removeItem, isInList } = useUserList(user);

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
    return <div className="mi-lista__loading">Cargando tu lista…</div>;
  }

  if (list.length === 0) {
    return (
      <div className="mi-lista mi-lista--empty">
        <h2 className="mi-lista__title">Mi lista</h2>
        <p className="mi-lista__empty">Tu lista está vacía. Añade películas o series desde el catálogo.</p>
      </div>
    );
  }

  return (
    <div className="mi-lista">
      <h2 className="mi-lista__title">Mi lista</h2>
      <div className="mi-lista__grid">
        {list.map((item) => (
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
        />
      )}
    </div>
  );
}
