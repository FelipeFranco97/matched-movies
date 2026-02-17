import { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, set, get } from "firebase/database";

const LIST_KEY = "lists";

/** Guarda en Firebase la lista del usuario (pau | pipe). Cada item: { id, media_type, title, poster_path, ... } */
export default function useUserList(user) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    if (!user) {
      queueMicrotask(() => {
        setList([]);
        setLoading(false);
      });
      return;
    }
    const path = `${LIST_KEY}/${user}`;
    get(ref(db, path))
      .then((snap) => {
        const data = snap.val();
        setList(Array.isArray(data) ? data : data ? Object.values(data) : []);
      })
      .catch((err) => {
        console.error("Error cargando lista:", err);
        setList([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const listPath = user ? `${LIST_KEY}/${user}` : null;

  const addItem = (item) => {
    if (!user || !listPath) return;
    const entry = {
      id: item.id,
      media_type: item.media_type || "movie",
      title: item.title ?? item.name,
      poster_path: item.poster_path,
      release_date: item.release_date ?? item.first_air_date,
      vote_average: item.vote_average,
    };
    const next = list.some((x) => x.id === entry.id && x.media_type === entry.media_type)
      ? list
      : [...list, entry];
    setList(next);
    set(ref(db, listPath), next).catch((err) => {
      console.error("Error guardando lista:", err);
      setList(list);
    });
  };

  const removeItem = (id, mediaType) => {
    if (!user || !listPath) return;
    const next = list.filter((x) => !(x.id === id && x.media_type === mediaType));
    setList(next);
    set(ref(db, listPath), next).catch((err) => {
      console.error("Error actualizando lista:", err);
      setList(list);
    });
  };

  const isInList = (id, mediaType) =>
    list.some((x) => x.id === id && x.media_type === (mediaType || "movie"));

  return { list, loading, addItem, removeItem, isInList };
}

/** Carga las listas de Pau y Pipe para la vista Coincidencia */
export function useBothLists() {
  const [pauList, setPauList] = useState([]);
  const [pipeList, setPipeList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      get(ref(db, `${LIST_KEY}/pau`)).then((s) => s.val()),
      get(ref(db, `${LIST_KEY}/pipe`)).then((s) => s.val()),
    ])
      .then(([pauData, pipeData]) => {
        const toArr = (d) => (Array.isArray(d) ? d : d ? Object.values(d) : []);
        setPauList(toArr(pauData));
        setPipeList(toArr(pipeData));
      })
      .catch((err) => {
        console.error("Error cargando listas:", err);
        setPauList([]);
        setPipeList([]);
      })
      .finally(() => setLoading(false));
  }, []);

  /** Items que están en ambas listas (mismo id + media_type) */
  const matching = pauList.filter((p) =>
    pipeList.some((q) => q.id === p.id && q.media_type === p.media_type)
  );

  return { pauList, pipeList, matching, loading };
}
