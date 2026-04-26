import { useNavigate } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";
import { useSetup, type Mode } from "@/hooks/useSetup";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import logo from "@/assets/logo-calculadora-racing.png";

export function TopBar() {
  const { mode, setMode } = useSetup();
  const { isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 flex h-[var(--topbar-h)] flex-shrink-0 items-center justify-between bg-background/80 px-5 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center">
          <img
            src={logo}
            alt="Calculadora Racing"
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70 leading-none">
            Central de Performance
          </p>
          <h1 className="mt-1 text-[15px] font-bold leading-none tracking-tight text-foreground">
            Calculadora <span className="text-primary">Racing</span>
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Toggle iniciante / pro */}
        <div className="relative flex items-center rounded-full bg-bg-elev-2 p-1">
          <span
            className={cn(
              "absolute top-1 h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-full bg-primary shadow-soft transition-transform duration-300 ease-out",
              mode === "pro" ? "translate-x-[calc(100%+0px)]" : "translate-x-0"
            )}
          />
          <ModeBtn current={mode} value="iniciante" onSelect={setMode}>Fácil</ModeBtn>
          <ModeBtn current={mode} value="pro" onSelect={setMode}>Pro</ModeBtn>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => navigate("/admin")}
            aria-label="Painel admin"
            className="size-10 grid place-items-center rounded-full bg-bg-elev-2 text-text-muted hover:text-primary active:scale-95 transition"
          >
            <Shield className="size-[18px]" />
          </button>
        )}
        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate("/login", { replace: true });
          }}
          aria-label="Sair"
          className="size-10 grid place-items-center rounded-full bg-bg-elev-2 text-text-muted hover:text-foreground active:scale-95 transition"
        >
          <LogOut className="size-[18px]" />
        </button>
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
        "relative z-10 px-5 py-2 text-[12px] font-bold uppercase tracking-wider transition-colors",
        active ? "text-primary-foreground" : "text-text-dim"
      )}
    >
      {children}
    </button>
  );
}
