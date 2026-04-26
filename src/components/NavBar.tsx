import { Database, LayoutGrid, LineChart, GitCompareArrows } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "calc" | "graficos" | "comparador" | "banco";

const TABS: { id: Tab; label: string; Icon: typeof Database }[] = [
  { id: "calc",       label: "Calcular",   Icon: LayoutGrid },
  { id: "graficos",   label: "Gráficos",   Icon: LineChart },
  { id: "comparador", label: "Comparar",   Icon: GitCompareArrows },
  { id: "banco",      label: "Banco",      Icon: Database },
];

export function NavBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex h-[calc(var(--navbar-h)+env(safe-area-inset-bottom,0px))] w-full max-w-[var(--app-max-w)] -translate-x-1/2 border-t border-primary/30 bg-background/90 backdrop-blur-xl safe-bottom">
      {TABS.map(({ id, label, Icon }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2"
            aria-pressed={active}
            aria-label={label}
          >
            <span
              className={cn(
                "mb-0.5 size-1.5 rounded-full transition-all",
                active ? "bg-primary neon-dot" : "bg-transparent"
              )}
            />
            <Icon
              className={cn(
                "size-[18px] transition-all",
                active ? "text-primary" : "text-text-dim"
              )}
            />
            <span
              className={cn(
                "font-display text-[9px] font-bold uppercase tracking-widest transition-colors",
                active ? "text-primary" : "text-text-dim"
              )}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
