import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loadBanco, newId, saveBanco, type Setup } from "@/lib/storage";

export type LastResult = {
  tipo: string;
  dados: Record<string, string | number>;
} | null;

type BancoState = {
  banco: Setup[];
  lastResult: LastResult;
  setLastResult: (r: LastResult) => void;
  add: (entry: Omit<Setup, "id" | "data" | "fav">) => void;
  toggleFav: (id: string) => void;
  rename: (id: string, nome: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const Ctx = createContext<BancoState | null>(null);

export function BancoProvider({ children }: { children: ReactNode }) {
  const [banco, setBanco] = useState<Setup[]>([]);
  const [lastResult, setLastResult] = useState<LastResult>(null);

  useEffect(() => {
    setBanco(loadBanco());
  }, []);

  const persist = useCallback((next: Setup[]) => {
    setBanco(next);
    saveBanco(next);
  }, []);

  const add: BancoState["add"] = useCallback(
    (entry) => {
      const item: Setup = {
        ...entry,
        id: newId(),
        data: new Date().toLocaleDateString("pt-BR"),
        fav: false,
      };
      persist([item, ...banco]);
    },
    [banco, persist]
  );

  const toggleFav = useCallback(
    (id: string) => persist(banco.map((m) => (m.id === id ? { ...m, fav: !m.fav } : m))),
    [banco, persist]
  );

  const rename = useCallback(
    (id: string, nome: string) =>
      persist(banco.map((m) => (m.id === id ? { ...m, nome } : m))),
    [banco, persist]
  );

  const remove = useCallback(
    (id: string) => persist(banco.filter((m) => m.id !== id)),
    [banco, persist]
  );

  const clear = useCallback(() => persist([]), [persist]);

  return (
    <Ctx.Provider value={{ banco, lastResult, setLastResult, add, toggleFav, rename, remove, clear }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBanco() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBanco precisa estar dentro de <BancoProvider>");
  return ctx;
}
