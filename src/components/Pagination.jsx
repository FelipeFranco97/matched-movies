import "./Pagination.css";

export default function Pagination({ currentPage, onPageChange, totalPages = 500 }) {
  // TMDB limita a 500 páginas en muchos endpoints
  const maxPages = totalPages > 500 ? 500 : totalPages;

  const getPageNumbers = () => {
    const pages = [];
    const delta = 2; // páginas alrededor de current

    for (let i = 1; i <= maxPages; i++) {
        if (
          i === 1 ||
          i === maxPages ||
          (i >= currentPage - delta && i <= currentPage + delta)
        ) {
          pages.push(i);
        } else if (
          pages[pages.length - 1] !== "..."
        ) {
          pages.push("...");
        }
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav className="pagination" aria-label="Paginación">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Anterior"
      >
        Anterior
      </button>

      <div className="pagination__numbers">
        {pages.map((p, idx) => (
          p === "..." ? (
            <span key={`dots-${idx}`} className="pagination__dots">...</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`pagination__num ${p === currentPage ? "pagination__num--active" : ""}`}
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? "page" : undefined}
            >
              {p}
            </button>
          )
        ))}
      </div>

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= maxPages}
        aria-label="Siguiente"
      >
        Siguiente
      </button>
    </nav>
  );
}
