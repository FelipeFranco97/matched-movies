import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import SearchBar from "./SearchBar";
import "./Layout.css";

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Layout({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const displayName = user === "pau" ? "Pau" : "Pipe";

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className={`layout ${menuOpen ? "layout--menu-open" : ""}`}>
      <header className="layout__header">
        <NavLink to="/" className="layout__logo" onClick={closeMenu}>
          ¿Qué vamos a ver hoy?
        </NavLink>
        <nav className="layout__nav">
          <NavLink to="/" className={({ isActive }) => (isActive ? "layout__link layout__link--active" : "layout__link")} end onClick={closeMenu}>
            Catálogo
          </NavLink>
          <NavLink to="/mi-lista" className={({ isActive }) => (isActive ? "layout__link layout__link--active" : "layout__link")} onClick={closeMenu}>
            Mi lista
          </NavLink>
          <NavLink to="/coincidencia" className={({ isActive }) => (isActive ? "layout__link layout__link--active" : "layout__link")} onClick={closeMenu}>
            Coincidencia
          </NavLink>
          <NavLink to="/recomendaciones" className={({ isActive }) => (isActive ? "layout__link layout__link--active" : "layout__link")} onClick={closeMenu}>
            Recomendaciones
          </NavLink>
        </nav>
        <SearchBar />
        <div className="layout__user">
          <span className="layout__name">Hola, {displayName}</span>
          <button type="button" className="layout__logout" onClick={onLogout}>
            Cambiar usuario
          </button>
        </div>
        <button
          type="button"
          className="layout__menu-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </header>

      <div className={`layout__menu-overlay ${menuOpen ? "layout__menu-overlay--open" : ""}`} onClick={closeMenu} aria-hidden />
      <div className={`layout__menu layout__menu--${menuOpen ? "open" : "closed"}`}>
        <NavLink to="/" className={({ isActive }) => (isActive ? "layout__menu-link layout__menu-link--active" : "layout__menu-link")} end onClick={closeMenu}>
          Catálogo
        </NavLink>
        <NavLink to="/mi-lista" className={({ isActive }) => (isActive ? "layout__menu-link layout__menu-link--active" : "layout__menu-link")} onClick={closeMenu}>
          Mi lista
        </NavLink>
        <NavLink to="/coincidencia" className={({ isActive }) => (isActive ? "layout__menu-link layout__menu-link--active" : "layout__menu-link")} onClick={closeMenu}>
          Coincidencia
        </NavLink>
        <NavLink to="/recomendaciones" className={({ isActive }) => (isActive ? "layout__menu-link layout__menu-link--active" : "layout__menu-link")} onClick={closeMenu}>
          Recomendaciones
        </NavLink>
        <span className="layout__menu-name">Hola, {displayName}</span>
        <button type="button" className="layout__menu-logout" onClick={() => { closeMenu(); onLogout(); }}>
          Cambiar usuario
        </button>
      </div>

      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  );
}
