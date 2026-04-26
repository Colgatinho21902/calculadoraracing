import { useSetup, type Mode } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";

export function TopBar() {
  const { mode, setMode } = useSetup();
  return (
    <header className="flex h-[var(--topbar-h)] flex-shrink-0 items-center gap-2 border-b border-border bg-background px-4">
      <div className="font-display leading-tight">
        <div className="text-lg font-bold tracking-wider">
          CALCULADORA<span className="text-primary"> RACING</span>
        </div>
        <div className="-mt-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-text-dim">
          ▲ HONDA · BRASIL
        </div>
      </div>
      <div className="ml-auto flex overflow-hidden rounded-full border border-border surface-2">
        <ModeBtn current={mode} value="iniciante" onSelect={setMode}>
          Iniciante
        </ModeBtn>
        <ModeBtn current={mode} value="pro" onSelect={setMode}>
          Pro
        </ModeBtn>
      </div>
    </header>
  );
}

function ModeBtn({
  current,
  value,
  onSelect,
  children,
}: {
  current: Mode;
  value: Mode;
  onSelect: (m: Mode) => void;
  children: React.ReactNode;
}) {
  const active = current === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "px-3 py-1.5 font-display text-[10px] font-bold uppercase tracking-widest transition-colors",
        active ? "bg-primary text-primary-foreground" : "text-text-dim hover:text-text-muted"
      )}
    >
      {children}
    </button>
  );
}
