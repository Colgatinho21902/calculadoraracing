import { useSetup, type Mode } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";
import logo from "@/assets/logo-calculadora-racing.png";

export function TopBar() {
  const { mode, setMode } = useSetup();
  return (
    <header className="relative z-10 flex h-[var(--topbar-h)] flex-shrink-0 items-end justify-between border-b border-primary/20 bg-background px-5 pb-2 pt-3">
      <div className="flex items-center gap-2.5">
        <img
          src={logo}
          alt="Calculadora Racing — logo"
          className="h-10 w-auto object-contain drop-shadow-[0_0_8px_hsl(var(--primary)/0.35)]"
        />
        <div>
          <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-primary/60">
            Engine R&amp;D System
          </p>
          <h1 className="font-display text-base font-bold leading-none tracking-tight">
            CALCULADORA <span className="text-primary">RACING</span>
          </h1>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[9px] uppercase tracking-wider text-primary/40">
            SYS_VER 4.2.0
          </span>
          <span className="size-1.5 rounded-full bg-primary neon-dot animate-pulse" />
        </div>
        <div className="flex overflow-hidden rounded-sm border border-border-strong">
          <ModeBtn current={mode} value="iniciante" onSelect={setMode}>Iniciante</ModeBtn>
          <ModeBtn current={mode} value="pro" onSelect={setMode}>Pro</ModeBtn>
        </div>
      </div>
    </header>
  );
}

function ModeBtn({
  current, value, onSelect, children,
}: {
  current: Mode; value: Mode; onSelect: (m: Mode) => void; children: React.ReactNode;
}) {
  const active = current === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "px-2 py-0.5 font-display text-[9px] font-bold uppercase tracking-widest transition-colors",
        active ? "bg-primary text-primary-foreground" : "surface-2 text-text-dim hover:text-text-muted"
      )}
    >
      {children}
    </button>
  );
}
