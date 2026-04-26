import { FUEL, HONDA, MODAL, MODELOS_HONDA, MODELOS_YAMAHA, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();

  return (
    <div className="space-y-4 px-5 pt-2 pb-5">
      {/* === MOTO === */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-dim">
            Sua moto
          </span>
          {motor && (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-primary">
              <span className="size-1.5 rounded-full bg-primary neon-dot" />
              Configurada
            </span>
          )}
        </div>

        <div className={cn(
          "flex items-center gap-3 rounded-3xl bg-bg-elev-1 p-3 pr-4 shadow-soft transition-all",
          motor ? "ring-1 ring-primary/40" : ""
        )}>
          <div className={cn(
            "flex size-14 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold tracking-tight",
            motor ? "bg-primary text-primary-foreground shadow-[0_4px_16px_hsl(var(--primary)/0.35)]" : "bg-bg-elev-2 text-text-dim"
          )}>
            {motor ? motor.marca.slice(0, 2).toUpperCase() : "—"}
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-dim">
              {motor ? motor.marca : "Selecione um modelo"}
            </div>
            <Select value={modelo || "__none__"} onValueChange={(v) => setModelo(v === "__none__" ? "" : v)}>
              <SelectTrigger
                className="mt-1 h-8 w-full truncate border-0 bg-transparent p-0 text-[16px] font-extrabold tracking-tight text-foreground focus:ring-0 focus:ring-offset-0 [&>svg]:text-primary [&>svg]:opacity-100 [&>svg]:size-5"
                aria-label="Selecionar modelo"
              >
                <SelectValue placeholder="Toque para escolher" />
              </SelectTrigger>
              <SelectContent className="max-h-[60vh] rounded-2xl border-border bg-bg-elev-1">
                <SelectItem value="__none__" className="text-xs">Manual / Selecione</SelectItem>
                <SelectGroup>
                  <SelectLabel className="text-[10px] font-bold uppercase tracking-widest text-primary">Honda</SelectLabel>
                  {MODELOS_HONDA.map((k) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {k} · {HONDA[k].v}V
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel className="text-[10px] font-bold uppercase tracking-widest text-primary">Yamaha</SelectLabel>
                  {MODELOS_YAMAHA.map((k) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {k} · {HONDA[k].v}V
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {motor && (
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            <SpecChip>{motor.cc}cc</SpecChip>
            <SpecChip>{motor.v}V</SpecChip>
            <SpecChip>Ø{motor.d}×{motor.c}mm</SpecChip>
            <SpecChip>{motor.cv}cv</SpecChip>
            <SpecChip>arref. {motor.arref}</SpecChip>
          </div>
        )}
      </section>

      {/* === COMBUSTÍVEL + USO === */}
      <section className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-text-dim">
            Combustível
          </span>
          <Select value={fuel} onValueChange={(v) => setFuel(v as FuelKey)}>
            <SelectTrigger
              className="h-11 w-full rounded-2xl border-0 bg-bg-elev-1 px-3 text-[12px] font-bold text-foreground shadow-soft focus:ring-1 focus:ring-primary focus:ring-offset-0 [&>svg]:text-primary [&>svg]:opacity-100"
              aria-label="Selecionar combustível"
            >
              <SelectValue>
                <span className="flex items-center gap-2 truncate">
                  <span className="text-base leading-none">{FUEL[fuel].emoji}</span>
                  <span className="truncate">{FUEL[fuel].label}</span>
                  <span className="num-mono text-[10px] font-bold text-primary">{FUEL[fuel].oct}RON</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-border bg-bg-elev-1">
              {(Object.entries(FUEL) as [FuelKey, typeof FUEL[FuelKey]][]).map(([k, v]) => (
                <SelectItem key={k} value={k} className="text-xs">
                  <span className="flex items-center gap-2">
                    <span className="text-base">{v.emoji}</span>
                    <span className="font-semibold">{v.label}</span>
                    <span className="num-mono text-[10px] font-bold text-primary">· {v.oct}RON</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-text-dim">
            Modo de uso
          </span>
          <div className="flex h-11 gap-1 rounded-2xl bg-bg-elev-1 p-1 shadow-soft">
            {(Object.entries(MODAL) as [ModalKey, typeof MODAL[ModalKey]][]).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setModal(k)}
                aria-pressed={modal === k}
                className={cn(
                  "flex-1 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all",
                  modal === k
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-text-dim active:scale-95"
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

function SpecChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-bg-elev-2 px-2.5 py-1 text-[11px] font-semibold text-text-muted num-mono">
      {children}
    </span>
  );
}

export { HONDA };
