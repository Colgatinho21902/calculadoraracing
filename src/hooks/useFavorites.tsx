// Favoritos + recentes de calculadoras.
// - favoritos: lista manual (estrela)
// - recentes: últimas 4 abertas, deduplicadas
import { useCallback, useEffect, useState } from "react";
import type { CalcId } from "@/components/CalcGrid";

const FAV_KEY = "calculadoraRacing.favs.v1";
const REC_KEY = "calculadoraRacing.recents.v1";
const MAX_RECENT = 4;

function load(key: string): CalcId[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr.filter((x) => typeof x === "string") as CalcId[]) : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favs, setFavs] = useState<CalcId[]>(() => load(FAV_KEY));
  const [recents, setRecents] = useState<CalcId[]>(() => load(REC_KEY));

  useEffect(() => { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }, [favs]);
  useEffect(() => { localStorage.setItem(REC_KEY, JSON.stringify(recents)); }, [recents]);

  const toggleFav = useCallback((id: CalcId) => {
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  const isFav = useCallback((id: CalcId) => favs.includes(id), [favs]);

  const pushRecent = useCallback((id: CalcId) => {
    setRecents((r) => [id, ...r.filter((x) => x !== id)].slice(0, MAX_RECENT));
  }, []);

  return { favs, recents, toggleFav, isFav, pushRecent };
}
