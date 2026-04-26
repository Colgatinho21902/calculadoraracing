import { useSetup, type Mode } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";
import logo from "@/assets/logo-calculadora-racing.png";

export function TopBar() {
  const { mode, setMode } = useSetup();
  return (
    <header className="relative z-10 flex h-[var(--topbar-h)] flex-shrink-0 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="chamfer-sm flex size-10 items-center justify-center bg-primary p-1.5">
          <img
            src={logo}
            alt="Calculadora Racing"
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-text-dim leading-none">
            Preparação de Motor
          </p>
          <h1 className="mt-1 font-display text-[16px] font-bold leading-none tracking-tight text-foreground">
            CALCULADORA <span className="text-primary">RACING</span>
          </h1>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-primary neon-dot animate-pulse" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-primary">
            ATIVO
          </span>
        </div>
        <div className="chamfer-sm flex overflow-hidden border border-border-strong">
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
        "px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-widest transition-colors",
        active ? "bg-primary text-primary-foreground" : "bg-bg-elev-2 text-text-dim hover:text-text-muted"
      )}
    >
      {children}
    </button>
  );
}
