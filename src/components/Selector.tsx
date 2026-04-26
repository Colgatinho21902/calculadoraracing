import { FUEL, HONDA, MODAL, MODELOS_HONDA, MODELOS_YAMAHA, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();

  const modeloId = motor
    ? `${motor.marca.slice(0, 1).toUpperCase()}C-${motor.cc}-${(motor.al || "").slice(0, 1).toUpperCase()}`
    : "—";

  return (
    <div className="relative z-10 space-y-5 border-b border-border bg-background/80 px-4 py-5 backdrop-blur-sm">
      {/* === ENGINE === */}
      <section className="space-y-2.5">
        <div className="flex items-end justify-between px-0.5">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-dim">
            01 // Selecionar Moto
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
            COD: {modeloId}
          </span>
        </div>

        <div className={cn(
          "chamfer-card flex items-center gap-3 p-3 metallic-shine transition-all",
          motor
            ? "border border-primary/40 bg-bg-elev-1 glow-green"
            : "border border-border-strong bg-bg-elev-1"
        )}>
          {/* mini-badge tipo "engine plate" */}
          <div className={cn(
            "chamfer-sm flex size-12 shrink-0 items-center justify-center font-display text-base font-bold",
            motor ? "bg-primary text-primary-foreground" : "bg-bg-elev-2 text-text-dim"
          )}>
            {motor ? motor.marca.slice(0, 2).toUpperCase() : "—"}
          </div>

          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-widest text-primary">
              {motor ? motor.marca.toUpperCase() : "MANUAL"}
            </div>
            <Select value={modelo || "__none__"} onValueChange={(v) => setModelo(v === "__none__" ? "" : v)}>
              <SelectTrigger
                className="mt-0.5 h-7 w-full truncate border-0 bg-transparent p-0 font-display text-base font-bold uppercase tracking-tight text-foreground focus:ring-0 focus:ring-offset-0"
                aria-label="Selecionar modelo"
              >
                <SelectValue placeholder="Selecione uma moto" />
              </SelectTrigger>
              <SelectContent className="max-h-[60vh] border-border-strong bg-bg-elev-1">
                <SelectItem value="__none__" className="font-display text-xs uppercase">Manual / Selecione</SelectItem>
                <SelectGroup>
                  <SelectLabel className="font-mono text-[10px] tracking-widest text-primary">── HONDA ──</SelectLabel>
                  {MODELOS_HONDA.map((k) => (
                    <SelectItem key={k} value={k} className="font-display text-xs uppercase">
                      {k} · {HONDA[k].v}V
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel className="font-mono text-[10px] tracking-widest text-primary">── YAMAHA ──</SelectLabel>
                  {MODELOS_YAMAHA.map((k) => (
                    <SelectItem key={k} value={k} className="font-display text-xs uppercase">
                      {k} · {HONDA[k].v}V
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="font-mono text-lg text-primary opacity-50">›</div>
        </div>

        {/* spec line */}
        {motor && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
            <span>{motor.cc}cc</span>
            <span className="text-text-dim">·</span>
            <span>{motor.v}V</span>
            <span className="text-text-dim">·</span>
            <span>Ø{motor.d}×{motor.c}mm</span>
            <span className="text-text-dim">·</span>
            <span>{motor.cv}cv@{motor.rpc}</span>
            <span className="text-text-dim">·</span>
            <span>arref. {motor.arref}</span>
          </div>
        )}
      </section>

      {/* === FUEL + USO === */}
      <section className="grid grid-cols-2 gap-4">
        {/* FUEL */}
        <div className="space-y-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-dim">
            Combustível
          </span>
          <Select value={fuel} onValueChange={(v) => setFuel(v as FuelKey)}>
            <SelectTrigger
              className="chamfer-sm h-9 w-full border border-border-strong bg-bg-elev-1 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-primary focus:border-primary focus:ring-0 focus:ring-offset-0"
              aria-label="Selecionar combustível"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border-strong bg-bg-elev-1">
              {(Object.entries(FUEL) as [FuelKey, typeof FUEL[FuelKey]][]).map(([k, v]) => (
                <SelectItem key={k} value={k} className="font-display text-xs uppercase">
                  {v.emoji} {v.label} · {v.oct}RON
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* MODAL */}
        <div className="space-y-2 text-right">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-dim">
            Modo de Uso
          </span>
          <div className="flex justify-end gap-1.5">
            {(Object.entries(MODAL) as [ModalKey, typeof MODAL[ModalKey]][]).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setModal(k)}
                aria-pressed={modal === k}
                className={cn(
                  "chamfer-sm flex-1 px-2 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all",
                  modal === k
                    ? "border border-primary bg-primary/10 text-primary glow-green"
                    : "border border-border-strong bg-bg-elev-1 text-text-dim hover:text-text-muted"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export { HONDA };
