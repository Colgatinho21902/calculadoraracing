import { FUEL, HONDA, MODAL, MODELOS_HONDA, MODELOS_YAMAHA, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();

  return (
    <div className="relative z-10 border-b border-border bg-background/80 px-4 pb-3 pt-3 backdrop-blur-sm">
      {/* ENGINE — linha completa */}
      <div className={cn(
        "chamfer mb-2 px-3 py-2",
        motor ? "border border-primary bg-primary/10" : "border border-border-strong surface-2"
      )}>
        <p className={cn(
          "text-[8px] font-bold uppercase leading-none tracking-widest",
          motor ? "text-primary/70" : "text-text-dim"
        )}>
          Engine
        </p>
        <Select value={modelo || "__none__"} onValueChange={(v) => setModelo(v === "__none__" ? "" : v)}>
          <SelectTrigger
            className={cn(
              "mt-1 h-7 w-full border-0 bg-transparent p-0 font-display text-[13px] font-bold uppercase tracking-wide focus:ring-0 focus:ring-offset-0",
              motor ? "text-primary" : "text-foreground"
            )}
            aria-label="Selecionar modelo"
          >
            <SelectValue placeholder="Manual / Selecione" />
          </SelectTrigger>
          <SelectContent className="max-h-[60vh] border-border-strong bg-bg-elev-1">
            <SelectItem value="__none__" className="font-display text-xs uppercase">Manual / Selecione</SelectItem>
            <SelectGroup>
              <SelectLabel className="font-display text-[10px] tracking-widest text-primary">── HONDA ──</SelectLabel>
              {MODELOS_HONDA.map((k) => (
                <SelectItem key={k} value={k} className="font-display text-xs uppercase">
                  {k} · {HONDA[k].v}V
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel className="font-display text-[10px] tracking-widest text-primary">── YAMAHA ──</SelectLabel>
              {MODELOS_YAMAHA.map((k) => (
                <SelectItem key={k} value={k} className="font-display text-xs uppercase">
                  {k} · {HONDA[k].v}V
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* FUEL + USO — grid 2 colunas, sem squeeze */}
      <div className="grid grid-cols-2 gap-2">
        {/* FUEL */}
        <div className="chamfer border border-border-strong surface-2 px-2.5 py-1.5">
          <p className="text-[8px] font-bold uppercase leading-none tracking-widest text-text-dim">Fuel</p>
          <Select value={fuel} onValueChange={(v) => setFuel(v as FuelKey)}>
            <SelectTrigger
              className="mt-1 h-7 w-full border-0 bg-transparent p-0 font-display text-[12px] font-bold uppercase tracking-wide text-primary focus:ring-0 focus:ring-offset-0"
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
        <div className="chamfer border border-border-strong surface-2 px-2.5 py-1.5">
          <p className="text-[8px] font-bold uppercase leading-none tracking-widest text-text-dim">Uso</p>
          <div className="mt-1 flex gap-1">
            {(Object.entries(MODAL) as [ModalKey, typeof MODAL[ModalKey]][]).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setModal(k)}
                aria-pressed={modal === k}
                className={cn(
                  "flex-1 rounded-sm px-1 py-0.5 font-display text-[10px] font-bold uppercase tracking-wide transition-colors",
                  modal === k ? "bg-primary text-primary-foreground" : "text-text-muted hover:text-foreground"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Spec line */}
      {motor && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
          <span className="size-1 rounded-full bg-primary neon-dot" />
          <span>{motor.cc}cc</span>
          <span className="text-text-dim">·</span>
          <span>{motor.v}V</span>
          <span className="text-text-dim">·</span>
          <span>Ø{motor.d}×{motor.c}mm</span>
          <span className="text-text-dim">·</span>
          <span>{motor.cv}cv@{motor.rpc}</span>
          <span className="text-text-dim">·</span>
          <span>arref. {motor.arref}</span>
          <span className="text-text-dim">·</span>
          <span className="text-primary">{FUEL[fuel].emoji} {FUEL[fuel].label}</span>
        </div>
      )}
    </div>
  );
}

export { HONDA };
