// Presets de setup local: salva combinações de modelo + modal + combustível
// em localStorage. Permite alternar rápido entre configurações comuns.
import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import type { FuelKey, ModalKey } from "@/lib/data/honda";

export type SetupPreset = {
  id: string;
  nome: string;
  modelo: string;
  modal: ModalKey;
  fuel: FuelKey;
  criadoEm: string; // ISO
};

const KEY = "calculadoraRacing.setupPresets.v1";

const Schema = z.object({
  id: z.string(),
  nome: z.string().min(1).max(40),
  modelo: z.string(),
  modal: z.string(),
  fuel: z.string(),
  criadoEm: z.string(),
});

function load(): SetupPreset[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((x): x is SetupPreset => Schema.safeParse(x).success);
  } catch {
    return [];
  }
}

function save(list: SetupPreset[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function useSetupPresets() {
  const [presets, setPresets] = useState<SetupPreset[]>([]);

  useEffect(() => { setPresets(load()); }, []);

  const persist = useCallback((next: SetupPreset[]) => {
    setPresets(next);
    save(next);
  }, []);

  const add = useCallback((p: Omit<SetupPreset, "id" | "criadoEm">) => {
    const item: SetupPreset = { ...p, id: newId(), criadoEm: new Date().toISOString() };
    persist([item, ...presets].slice(0, 20)); // limite suave
    return item;
  }, [presets, persist]);

  const remove = useCallback((id: string) => {
    persist(presets.filter((p) => p.id !== id));
  }, [presets, persist]);

  const rename = useCallback((id: string, nome: string) => {
    persist(presets.map((p) => (p.id === id ? { ...p, nome } : p)));
  }, [presets, persist]);

  return { presets, add, remove, rename };
}
