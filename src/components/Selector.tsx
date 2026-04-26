import { FUEL, HONDA, MODAL, MODELOS_HONDA, MODELOS_YAMAHA, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();

  return (
    <div className="relative z-10 border-b border-border bg-background/80 px-4 pb-3 pt-3 backdrop-blur-sm">
      {/* Linha de chips chanfrados: Engine / Fuel / Tire(Modal) */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none">
        {/* ENGINE */}
        <div className="relative flex-none">
          <div
            className={cn(
              "chamfer min-w-[150px] px-3 py-1.5",
              motor ? "border border-primary bg-primary/10" : "border border-border-strong surface-2"
            )}
          >
            <p className={cn(
              "text-[8px] font-bold uppercase leading-none tracking-widest",
              motor ? "text-primary/70" : "text-text-dim"
            )}>
              Engine
            </p>
            <select
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              className={cn(
                "mt-0.5 w-full appearance-none bg-transparent font-display text-[13px] font-bold uppercase tracking-wide focus:outline-none",
                motor ? "text-primary" : "text-foreground"
              )}
              aria-label="Selecionar modelo"
            >
              <option value="">Manual / Selecione</option>
              <optgroup label="── HONDA ──">
                {MODELOS_HONDA.map((k) => <option key={k} value={k}>{k} · {HONDA[k].v}V</option>)}
              </optgroup>
              <optgroup label="── YAMAHA ──">
                {MODELOS_YAMAHA.map((k) => <option key={k} value={k}>{k} · {HONDA[k].v}V</option>)}
              </optgroup>
            </select>
          </div>
        </div>

        {/* FUEL */}
        <div className="relative flex-none">
          <div className="chamfer border border-border-strong surface-2 px-3 py-1.5">
            <p className="text-[8px] font-bold uppercase leading-none tracking-widest text-text-dim">
              Fuel
            </p>
            <div className="mt-1 flex gap-1">
              {(Object.entries(FUEL) as [FuelKey, typeof FUEL[FuelKey]][]).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFuel(k)}
                  aria-pressed={fuel === k}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide transition-colors",
                    fuel === k ? "bg-primary text-primary-foreground" : "text-text-muted hover:text-foreground"
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MODAL (uso) */}
        <div className="relative flex-none">
          <div className="chamfer border border-border-strong surface-2 px-3 py-1.5">
            <p className="text-[8px] font-bold uppercase leading-none tracking-widest text-text-dim">
              Uso
            </p>
            <div className="mt-1 flex gap-1">
              {(Object.entries(MODAL) as [ModalKey, typeof MODAL[ModalKey]][]).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setModal(k)}
                  aria-pressed={modal === k}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide transition-colors",
                    modal === k ? "bg-primary text-primary-foreground" : "text-text-muted hover:text-foreground"
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Spec line do motor selecionado */}
      {motor && (
        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-text-muted">
          <span className="size-1 rounded-full bg-primary neon-dot" />
          <span>{motor.cc}cc</span>
          <span className="text-text-dim">·</span>
          <span>{motor.v}V</span>
          <span className="text-text-dim">·</span>
          <span>Ø{motor.d}mm × {motor.c}mm</span>
          <span className="text-text-dim">·</span>
          <span>{motor.cv}cv@{motor.rpc}</span>
          <span className="text-text-dim">·</span>
          <span>arref. {motor.arref}</span>
        </div>
      )}
    </div>
  );
}

// Util: re-export pra páginas que precisem do motor
export { HONDA };
