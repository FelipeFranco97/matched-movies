import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import "./SearchBar.css";

const DEBOUNCE_MS = 350;
const MIN_QUERY_LENGTH = 2;
const SEARCH_COMPACT_BREAKPOINT = 528;

function useIsSearchCompact() {
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= SEARCH_COMPACT_BREAKPOINT : false
  );
  useEffect(() => {
    const m = window.matchMedia(`(max-width: ${SEARCH_COMPACT_BREAKPOINT}px)`);
    const handler = () => setCompact(m.matches);
    handler();
    m.addEventListener("change", handler);
    return () => m.removeEventListener("change", handler);
  }, []);
  return compact;
}

function SearchIcon() {
  return (
    <svg className="search-bar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

export default function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState("");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const debounceRef = useRef(null);
  const modalInputRef = useRef(null);
  const isCompact = useIsSearchCompact();

  const isOnBuscar = location.pathname === "/buscar";
  const urlQuery = searchParams.get("q") || "";

  useEffect(() => {
    if (isOnBuscar) {
      setLocalQuery(urlQuery);
    }
  }, [isOnBuscar, urlQuery]);

  const displayValue = localQuery;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    if (searchModalOpen && modalInputRef.current) {
      modalInputRef.current.focus();
    }
  }, [searchModalOpen]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const handleEscape = (e) => {
      if (e.key === "Escape") setSearchModalOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchModalOpen]);

  const handleChange = (e) => {
    const value = e.target.value;
    setLocalQuery(value);
    const trimmed = value.trim();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (trimmed.length >= MIN_QUERY_LENGTH) {
      debounceRef.current = setTimeout(() => {
        navigate(`/buscar?q=${encodeURIComponent(trimmed)}`);
        debounceRef.current = null;
      }, DEBOUNCE_MS);
    } else if (trimmed.length === 0 && isOnBuscar) {
      debounceRef.current = setTimeout(() => {
        navigate("/buscar");
        debounceRef.current = null;
      }, DEBOUNCE_MS);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = displayValue.trim();
    if (q) {
      navigate(`/buscar?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/buscar");
    }
    setSearchModalOpen(false);
  };

  const formContent = (
    <>
      <label htmlFor="search-input-modal" className="search-bar__label">
        <SearchIcon />
        <span className="visually-hidden">Buscar películas y series</span>
      </label>
      <input
        ref={modalInputRef}
        id="search-input-modal"
        type="search"
        className="search-bar__input"
        placeholder="Buscar películas y series…"
        value={displayValue}
        onChange={handleChange}
        autoComplete="off"
        aria-label="Buscar películas y series"
      />
      <button type="submit" className="search-bar__btn" aria-label="Buscar">
        <SearchIcon />
      </button>
    </>
  );

  return (
    <div className="search-bar-wrapper">
      {isCompact ? (
        <button
          type="button"
          className="search-bar__trigger"
          onClick={() => setSearchModalOpen(true)}
          aria-label="Abrir búsqueda"
        >
          <SearchIcon />
        </button>
      ) : (
        <form className="search-bar search-bar--full" onSubmit={handleSubmit} role="search">
          <label htmlFor="search-input" className="search-bar__label">
            <SearchIcon />
            <span className="visually-hidden">Buscar películas y series</span>
          </label>
          <input
            id="search-input"
            type="search"
            className="search-bar__input"
            placeholder="Buscar películas y series…"
            value={displayValue}
            onChange={handleChange}
            autoComplete="off"
            aria-label="Buscar películas y series"
          />
          <button type="submit" className="search-bar__btn" aria-label="Buscar">
            <SearchIcon />
          </button>
        </form>
      )}

      {searchModalOpen && (
        <div
          className="search-modal-backdrop"
          onClick={() => setSearchModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Buscar"
        >
          <div className="search-modal" onClick={(e) => e.stopPropagation()}>
            <form className="search-bar search-bar--modal" onSubmit={handleSubmit} role="search">
              {formContent}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
