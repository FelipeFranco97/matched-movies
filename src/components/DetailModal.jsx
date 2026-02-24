import { useEffect } from "react";
import { getPosterUrl } from "../lib/tmdb";
import "./DetailModal.css";

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export default function DetailModal({
  detail,
  loading,
  onClose,
  onAddToList,
  onRemoveFromList,
  isInList,
  readOnly = false,
  // Watched
  isWatched: watchedStatus = false,
  onMarkWatched,
  onUnmarkWatched,
  // Recommendations
  onRecommend,
  onRemoveRecommend,
  isRecommended: recommendedStatus = false,
  otherUserName,
}) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!detail && !loading) return null;

  const title = detail?.title ?? detail?.name ?? "";
  const year = detail?.year ?? (detail?.release_date || detail?.first_air_date || "").slice(0, 4);
  const rating = detail?.vote_average != null ? detail.vote_average.toFixed(1) : "-";
  const overview = detail?.overview || "Sin sinopsis.";
  const posterUrl = getPosterUrl(detail?.poster_path);
  const cast = detail?.cast?.map((c) => c.name).join(", ") || "";

  if (loading || !detail) {
    return (
      <div className="detail-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
        <div className="detail-modal detail-modal--loading" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="detail-modal__close" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
          <div className="detail-modal__loading-msg">Cargando…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <button type="button" className="detail-modal__close" onClick={onClose} aria-label="Cerrar">
          <CloseIcon />
        </button>

        <div className="detail-modal__content">
          <div className="detail-modal__poster-wrap">
            {posterUrl ? (
              <img src={posterUrl} alt={title} className="detail-modal__poster" />
            ) : (
              <div className="detail-modal__poster detail-modal__poster--placeholder" />
            )}
          </div>

          <div className="detail-modal__body">
            <h2 className="detail-modal__title">{title}</h2>
            <div className="detail-modal__meta">
              <span className="detail-modal__year">{year}</span>
              <span className="detail-modal__rating">★ {rating}</span>
              <span className="detail-modal__type">
                {detail.media_type === "tv" ? "Serie" : "Película"}
              </span>
              {watchedStatus && (
                <span className="detail-modal__watched-badge">✓ Ya vista</span>
              )}
            </div>

            {overview && (
              <section className="detail-modal__section">
                <h3>Sinopsis</h3>
                <p>{overview}</p>
              </section>
            )}

            {cast && (
              <section className="detail-modal__section">
                <h3>Reparto</h3>
                <p className="detail-modal__cast">{cast}</p>
              </section>
            )}

            <div className="detail-modal__actions">
              {/* Lista: Añadir / Quitar */}
              {!readOnly && (
                <>
                  {isInList ? (
                    <button
                      type="button"
                      className="detail-modal__btn detail-modal__btn--secondary"
                      onClick={() => onRemoveFromList(detail.id, detail.media_type)}
                    >
                      Quitar de mi lista
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="detail-modal__btn detail-modal__btn--primary"
                      onClick={() => {
                        onAddToList(detail);
                        onClose();
                      }}
                    >
                      Añadir a mi lista
                    </button>
                  )}
                </>
              )}

              {/* Ya vista toggle */}
              {!readOnly && onMarkWatched && onUnmarkWatched && (
                <button
                  type="button"
                  className={`detail-modal__btn ${watchedStatus ? "detail-modal__btn--watched" : "detail-modal__btn--unwatched"}`}
                  onClick={() => {
                    if (watchedStatus) {
                      onUnmarkWatched(detail.id, detail.media_type);
                    } else {
                      onMarkWatched(detail);
                    }
                  }}
                >
                  {watchedStatus ? "✓ Ya vista" : "👁 Marcar como vista"}
                </button>
              )}

              {/* Recomendar toggle */}
              {!readOnly && onRecommend && onRemoveRecommend && otherUserName && (
                <button
                  type="button"
                  className={`detail-modal__btn ${recommendedStatus ? "detail-modal__btn--recommended" : "detail-modal__btn--recommend"}`}
                  onClick={() => {
                    if (recommendedStatus) {
                      onRemoveRecommend(detail);
                    } else {
                      onRecommend(detail);
                    }
                  }}
                >
                  {recommendedStatus
                    ? `✓ Ya recomendaste a ${otherUserName}`
                    : `💌 Recomendar a ${otherUserName}`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
