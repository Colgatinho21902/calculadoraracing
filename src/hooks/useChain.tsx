// ChainStore: memória global de grandezas físicas para encadear cálculos.
// Cada vez que uma calculadora computa, publica suas grandezas aqui.
// Outras calculadoras podem oferecer o valor como sugestão clicável.
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

// Mapa de chaves canônicas. Use sempre uma destas em NumberField chainKey={...}
// e em publish() pra garantir compatibilidade entre calcs.
export type ChainKey =
  | "cilindrada_cc"     // cm³
  | "taxa_compressao"   // adimensional (X:1)
  | "rpm_pico"          // rpm
  | "curso_mm"          // mm
  | "diametro_pistao_mm" // mm
  | "biela_mm"          // mm
  | "valv_adm_mm"       // mm
  | "potencia_cv";      // CV

export type ChainEntry = {
  value: number;
  source: string;     // ex: "Cilindrada", "Potência Estimada"
  at: number;         // timestamp ms
};

type ChainState = {
  chain: Partial<Record<ChainKey, ChainEntry>>;
  publish: (key: ChainKey, value: number, source: string) => void;
  publishMany: (source: string, entries: Partial<Record<ChainKey, number>>) => void;
  get: (key: ChainKey) => ChainEntry | undefined;
  clear: (key?: ChainKey) => void;
};

const Ctx = createContext<ChainState | null>(null);

// Rótulo amigável por chave — usado no chip de origem
export const CHAIN_LABELS: Record<ChainKey, { name: string; unit: string; fmt?: (v: number) => string }> = {
  cilindrada_cc:       { name: "Cilindrada",  unit: "cm³", fmt: (v) => v.toFixed(1) },
  taxa_compressao:     { name: "Taxa",        unit: ":1",  fmt: (v) => v.toFixed(2) },
  rpm_pico:            { name: "RPM",         unit: "rpm", fmt: (v) => Math.round(v).toString() },
  curso_mm:            { name: "Curso",       unit: "mm",  fmt: (v) => v.toFixed(1) },
  diametro_pistao_mm:  { name: "Diâmetro",    unit: "mm",  fmt: (v) => v.toFixed(1) },
  biela_mm:            { name: "Biela",       unit: "mm",  fmt: (v) => v.toFixed(1) },
  valv_adm_mm:         { name: "Válvula adm", unit: "mm",  fmt: (v) => v.toFixed(1) },
  potencia_cv:         { name: "Potência",    unit: "CV",  fmt: (v) => v.toFixed(1) },
};

export function ChainProvider({ children }: { children: ReactNode }) {
  const [chain, setChain] = useState<ChainState["chain"]>({});

  const publish = useCallback<ChainState["publish"]>((key, value, source) => {
    if (!Number.isFinite(value)) return;
    setChain((prev) => ({ ...prev, [key]: { value, source, at: Date.now() } }));
  }, []);

  const publishMany = useCallback<ChainState["publishMany"]>((source, entries) => {
    const now = Date.now();
    setChain((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(entries) as [ChainKey, number | undefined][]) {
        if (v != null && Number.isFinite(v)) next[k] = { value: v, source, at: now };
      }
      return next;
    });
  }, []);

  const get = useCallback<ChainState["get"]>((key) => chain[key], [chain]);

  const clear = useCallback<ChainState["clear"]>((key) => {
    setChain((prev) => {
      if (!key) return {};
      const { [key]: _drop, ...rest } = prev;
      return rest;
    });
  }, []);

  return (
    <Ctx.Provider value={{ chain, publish, publishMany, get, clear }}>
      {children}
    </Ctx.Provider>
  );
}

export function useChain() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useChain precisa estar dentro de <ChainProvider>");
  return ctx;
}

// Formata uma entrada para exibir no chip "vindo de X"
export function formatChainValue(key: ChainKey, value: number): string {
  const meta = CHAIN_LABELS[key];
  return `${meta.fmt ? meta.fmt(value) : value} ${meta.unit}`;
}
