import { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, set, get, push, remove } from "firebase/database";

const WATCHED_KEY = "watched";
const RECOMMENDATIONS_KEY = "recommendations";

// ─── Hook: "Ya vista" ───────────────────────────────────────────────
export function useWatched(user) {
  const [watchedMap, setWatchedMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setWatchedMap({});
      setLoading(false);
      return;
    }
    get(ref(db, `${WATCHED_KEY}/${user}`))
      .then((snap) => {
        const data = snap.val();
        setWatchedMap(data || {});
      })
      .catch((err) => {
        console.error("Error cargando watched:", err);
        setWatchedMap({});
      })
      .finally(() => setLoading(false));
  }, [user]);

  const makeKey = (id, mediaType) => `${mediaType}_${id}`;

  const markWatched = (item) => {
    if (!user) return;
    const key = makeKey(item.id, item.media_type || "movie");
    const entry = {
      id: item.id,
      media_type: item.media_type || "movie",
      title: item.title ?? item.name,
    };
    const next = { ...watchedMap, [key]: entry };
    setWatchedMap(next);
    set(ref(db, `${WATCHED_KEY}/${user}`), next).catch((err) => {
      console.error("Error guardando watched:", err);
      setWatchedMap(watchedMap);
    });
  };

  const unmarkWatched = (id, mediaType) => {
    if (!user) return;
    const key = makeKey(id, mediaType || "movie");
    const next = { ...watchedMap };
    delete next[key];
    setWatchedMap(next);
    set(ref(db, `${WATCHED_KEY}/${user}`), next).catch((err) => {
      console.error("Error actualizando watched:", err);
      setWatchedMap(watchedMap);
    });
  };

  const isWatched = (id, mediaType) => {
    const key = makeKey(id, mediaType || "movie");
    return key in watchedMap;
  };

  return { watchedMap, loading, markWatched, unmarkWatched, isWatched };
}

// ─── Hook: Recomendaciones ──────────────────────────────────────────
export function useRecommendations(user) {
  const [recommendations, setRecommendations] = useState([]);
  const [sentRecs, setSentRecs] = useState([]); // Recomendaciones enviadas por mí
  const [loading, setLoading] = useState(true);

  const otherUser = user === "pau" ? "pipe" : "pau";

  useEffect(() => {
    if (!user) {
      setRecommendations([]);
      setSentRecs([]);
      setLoading(false);
      return;
    }
    Promise.all([
      get(ref(db, `${RECOMMENDATIONS_KEY}/${user}`)),      // Recibidas
      get(ref(db, `${RECOMMENDATIONS_KEY}/${otherUser}`)),  // Enviadas (están en la carpeta del otro)
    ])
      .then(([receivedSnap, sentSnap]) => {
        // Recibidas
        const receivedData = receivedSnap.val();
        if (!receivedData) {
          setRecommendations([]);
        } else {
          const arr = Object.entries(receivedData).map(([key, val]) => ({ ...val, _key: key }));
          arr.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
          setRecommendations(arr);
        }
        // Enviadas por mí
        const sentData = sentSnap.val();
        if (!sentData) {
          setSentRecs([]);
        } else {
          const arr = Object.entries(sentData)
            .map(([key, val]) => ({ ...val, _key: key }))
            .filter((r) => r.from === user); // Solo las que yo envié
          setSentRecs(arr);
        }
      })
      .catch((err) => {
        console.error("Error cargando recomendaciones:", err);
        setRecommendations([]);
        setSentRecs([]);
      })
      .finally(() => setLoading(false));
  }, [user, otherUser]);

  /** Verificar si ya recomendé un item al otro usuario */
  const isRecommended = (id, mediaType) => {
    return sentRecs.some(
      (r) => r.item?.id === id && r.item?.media_type === (mediaType || "movie")
    );
  };

  /** Obtener la key de la recomendación enviada para un item */
  const getSentKey = (id, mediaType) => {
    const found = sentRecs.find(
      (r) => r.item?.id === id && r.item?.media_type === (mediaType || "movie")
    );
    return found?._key || null;
  };

  /** Enviar recomendación al otro usuario */
  const sendRecommendation = (targetUser, item) => {
    if (!targetUser) return;
    const entry = {
      from: user,
      timestamp: Date.now(),
      item: {
        id: item.id,
        media_type: item.media_type || "movie",
        title: item.title ?? item.name,
        poster_path: item.poster_path,
        vote_average: item.vote_average,
        release_date: item.release_date ?? item.first_air_date,
      },
    };
    const listRef = ref(db, `${RECOMMENDATIONS_KEY}/${targetUser}`);
    return push(listRef, entry)
      .then((newRef) => {
        // Actualizar sentRecs localmente
        setSentRecs((prev) => [...prev, { ...entry, _key: newRef.key }]);
      })
      .catch((err) => {
        console.error("Error enviando recomendación:", err);
      });
  };

  /** Quitar una recomendación que yo envié */
  const removeRecommendation = (targetUser, id, mediaType) => {
    const key = getSentKey(id, mediaType);
    if (!key || !targetUser) return;
    const entryRef = ref(db, `${RECOMMENDATIONS_KEY}/${targetUser}/${key}`);
    setSentRecs((prev) => prev.filter((r) => r._key !== key));
    remove(entryRef).catch((err) => {
      console.error("Error quitando recomendación:", err);
    });
  };

  /** Descartar una recomendación recibida */
  const dismissRecommendation = (key) => {
    if (!user || !key) return;
    const entryRef = ref(db, `${RECOMMENDATIONS_KEY}/${user}/${key}`);
    const next = recommendations.filter((r) => r._key !== key);
    setRecommendations(next);
    remove(entryRef).catch((err) => {
      console.error("Error descartando recomendación:", err);
      setRecommendations(recommendations);
    });
  };

  return {
    recommendations,
    loading,
    sendRecommendation,
    removeRecommendation,
    dismissRecommendation,
    isRecommended,
  };
}
