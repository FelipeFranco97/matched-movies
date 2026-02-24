import "./App.css";
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import UserSelector from "./components/UserSelector";
import Layout from "./components/Layout";
import CatalogPage from "./pages/CatalogPage";
import GeneroPage from "./pages/GeneroPage";
import MiListaPage from "./pages/MiListaPage";
import CoincidenciaPage from "./pages/CoincidenciaPage";
import BuscarPage from "./pages/BuscarPage";
import RecomendacionesPage from "./pages/RecomendacionesPage";

const STORAGE_USER = "matched-movies-user";

function App() {
  const [user, setUser] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_USER) || null;
    } catch {
      return null;
    }
  });

  const handleSelectUser = (selected) => {
    setUser(selected);
    try {
      localStorage.setItem(STORAGE_USER, selected);
    } catch {
      // localStorage no disponible
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_USER);
    } catch {
      // localStorage no disponible
    }
  };

  if (!user) {
    return <UserSelector onSelect={handleSelectUser} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout user={user} onLogout={handleLogout} />}>
          <Route path="/" element={<CatalogPage user={user} />} />
          <Route path="/genero/:genreSlug" element={<GeneroPage user={user} />} />
          <Route path="/mi-lista" element={<MiListaPage user={user} />} />
          <Route path="/coincidencia" element={<CoincidenciaPage user={user} />} />
          <Route path="/recomendaciones" element={<RecomendacionesPage user={user} />} />
          <Route path="/buscar" element={<BuscarPage user={user} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
