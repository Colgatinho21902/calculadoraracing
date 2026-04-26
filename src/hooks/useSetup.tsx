// Estado global do app (modelo, modalidade, combustível, modo)
// Compartilhado entre todas as calculadoras via Context.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { HONDA, type FuelKey, type ModalKey, type MotorData } from "@/lib/data/honda";

export type Mode = "iniciante" | "pro";

type SetupState = {
  mode: Mode;
  modelo: string;
  modal: ModalKey;
  fuel: FuelKey;
  motor: MotorData | null;
  setMode: (m: Mode) => void;
  setModelo: (m: string) => void;
  setModal: (m: ModalKey) => void;
  setFuel: (f: FuelKey) => void;
};

const Ctx = createContext<SetupState | null>(null);

const STORAGE_KEY = "calculadoraRacing.setup.v1";

export function SetupProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") {
      return { mode: "iniciante" as Mode, modelo: "", modal: "rua" as ModalKey, fuel: "gasolina" as FuelKey };
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { mode: "iniciante" as Mode, modelo: "", modal: "rua" as ModalKey, fuel: "gasolina" as FuelKey };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const setMode = useCallback((mode: Mode) => setState((s: typeof state) => ({ ...s, mode })), []);
  const setModelo = useCallback((modelo: string) => setState((s: typeof state) => ({ ...s, modelo })), []);
  const setModal = useCallback((modal: ModalKey) => setState((s: typeof state) => ({ ...s, modal })), []);
  const setFuel = useCallback((fuel: FuelKey) => setState((s: typeof state) => ({ ...s, fuel })), []);

  const motor = useMemo(() => (state.modelo && HONDA[state.modelo]) || null, [state.modelo]);

  const value: SetupState = {
    ...state,
    motor,
    setMode,
    setModelo,
    setModal,
    setFuel,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSetup() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSetup precisa estar dentro de <SetupProvider>");
  return ctx;
}
