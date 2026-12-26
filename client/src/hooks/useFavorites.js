import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export function useFavorites() {
  const { user } = useAuth();
  const { notify } = useToast();
  const enabled = Boolean(user && user.role === "user");

  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (!enabled) {
      setFavoriteIds(new Set());
      setFavorites([]);
      setError("");
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError("");
    api("/favorites")
      .then((list) => {
        if (!active) return;
        setFavorites(list);
        setFavoriteIds(new Set(list.map((animal) => animal.id)));
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, user?.id, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  async function toggleFavorite(animal) {
    if (!user) return false;
    if (user.role !== "user") {
      notify("Любимите са достъпни само за профили на осиновители.", "info");
      return false;
    }

    const wasFavorite = favoriteIds.has(animal.id);

    function applyFavorite(nextValue) {
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (nextValue) next.add(animal.id);
        else next.delete(animal.id);
        return next;
      });
      setFavorites((current) => {
        if (nextValue) {
          if (current.some((item) => item.id === animal.id)) return current;
          return [animal, ...current];
        }
        return current.filter((item) => item.id !== animal.id);
      });
    }

    applyFavorite(!wasFavorite);

    try {
      if (wasFavorite) {
        await api(`/favorites/${animal.id}`, { method: "DELETE" });
        notify(`${animal.name} е премахнато от любими.`);
      } else {
        await api("/favorites", { method: "POST", body: { animalId: animal.id } });
        notify(`${animal.name} е добавено в любими.`);
      }
      return true;
    } catch (err) {
      applyFavorite(wasFavorite);
      notify(err.message, "error");
      return false;
    }
  }

  return { favoriteIds, favorites, loading, error, reload, toggleFavorite };
}
