import { useState } from "react";
import { getPosterUrl, getMediaTitle, getMediaYear } from "../lib/tmdb";
import "./MediaCard.css";

export default function MediaCard({ item, onClick, loading = false }) {
  const [imageError, setImageError] = useState(false);

  if (loading) {
    return (
      <div className="media-card media-card--skeleton" aria-hidden>
        <div className="media-card__poster-wrap">
          <div className="media-card__poster media-card__poster--skeleton" />
        </div>
        <div className="media-card__info">
          <span className="media-card__title media-card__title--skeleton" />
          <span className="media-card__year media-card__year--skeleton" />
        </div>
      </div>
    );
  }

  const title = getMediaTitle(item) || "Sin título";
  const year = getMediaYear(item);
  const posterUrl = getPosterUrl(item.poster_path);
  const showPlaceholder = !posterUrl || imageError;

  return (
    <button type="button" className="media-card" onClick={() => onClick(item)}>
      <div className="media-card__poster-wrap">
        {showPlaceholder ? (
          <div className="media-card__poster media-card__poster--placeholder" />
        ) : (
          <img
            src={posterUrl}
            alt={title}
            className="media-card__poster"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        )}
        <span className="media-card__badge">{item.media_type === "tv" ? "Serie" : "Película"}</span>
        {item.vote_average > 0 && (
          <span className="media-card__rating">⭐ {item.vote_average.toFixed(1)}</span>
        )}
      </div>
      <div className="media-card__info">
        <span className="media-card__title">{title}</span>
        {year && <span className="media-card__year">{year}</span>}
      </div>
    </button>
  );
}
