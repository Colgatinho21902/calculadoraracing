import { Database, LayoutGrid, LineChart, GitCompareArrows } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "calc" | "graficos" | "comparador" | "banco";

const TABS: { id: Tab; label: string; Icon: typeof Database }[] = [
  { id: "calc",       label: "Cálculos",   Icon: LayoutGrid },
  { id: "graficos",   label: "Gráficos",   Icon: LineChart },
  { id: "comparador", label: "Comparar",   Icon: GitCompareArrows },
  { id: "banco",      label: "Banco",      Icon: Database },
];

export function NavBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <div
      className="fixed bottom-0 left-1/2 z-50 w-full max-w-[var(--app-max-w)] -translate-x-1/2 px-4 pb-3 safe-bottom pointer-events-none"
    >
      <nav className="pointer-events-auto flex items-center justify-around rounded-3xl border border-border bg-bg-elev-1/95 p-2 shadow-pop backdrop-blur-xl">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2.5 transition-all",
                active ? "bg-primary/10" : "active:scale-95"
              )}
              aria-pressed={active}
              aria-label={label}
            >
              <Icon
                className={cn(
                  "size-[20px] transition-colors",
                  active ? "text-primary" : "text-text-dim"
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-bold tracking-wide transition-colors",
                  active ? "text-primary" : "text-text-dim"
                )}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
