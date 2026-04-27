import { forwardRef } from "react";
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
          "rounded-3xl bg-bg-elev-1 px-4 py-3 shadow-soft transition-all",
          motor ? "ring-1 ring-primary/40" : ""
        )}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-dim">
              {motor ? motor.marca : "Marca"}
            </span>
            {motor && (
              <span className="num-mono text-[10px] font-bold text-primary">
                {motor.cc}cc · {motor.cv}cv
              </span>
            )}
          </div>
          <Select value={modelo || "__none__"} onValueChange={(v) => setModelo(v === "__none__" ? "" : v)}>
            <SelectTrigger
              className="mt-1 h-9 w-full truncate border-0 bg-transparent p-0 text-[17px] font-extrabold tracking-tight text-foreground focus:ring-0 focus:ring-offset-0 [&>svg]:text-primary [&>svg]:opacity-100 [&>svg]:size-5"
              aria-label="Selecionar modelo"
            >
              <SelectValue placeholder="Toque para escolher um modelo" />
            </SelectTrigger>
            <SelectContent className="max-h-[60vh] rounded-2xl border-border bg-bg-elev-1 p-1">
              <SelectItem value="__none__" className="rounded-xl py-2.5 text-xs font-semibold text-text-dim">
                Manual / Selecione
              </SelectItem>
              <SelectGroup>
                <SelectLabel className="px-3 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                  Honda
                </SelectLabel>
                {MODELOS_HONDA.map((k) => (
                  <ModelItem key={k} k={k} />
                ))}
              </SelectGroup>
              <SelectGroup>
                <SelectLabel className="px-3 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                  Yamaha
                </SelectLabel>
                {MODELOS_YAMAHA.map((k) => (
                  <ModelItem key={k} k={k} />
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {motor && (
          <div className="flex flex-wrap items-center gap-2 px-1 pt-1">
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
    <span className="rounded-full bg-bg-elev-2 px-3 py-1.5 text-[11px] font-semibold text-text-muted num-mono leading-none">
      {children}
    </span>
  );
}

const ModelItem = forwardRef<HTMLDivElement, { k: string }>(({ k }, ref) => {
  const m = HONDA[k];
  const arrefLabel = m.arref === "ar" ? "Ar" : m.arref === "agua" ? "Água" : "Óleo";
  return (
    <SelectItem
      ref={ref}
      value={k}
      className="rounded-xl px-3 py-2.5 text-xs focus:bg-bg-elev-2 data-[state=checked]:bg-primary/10"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[13px] font-bold tracking-tight text-foreground">
            {k}
          </span>
          <span className="num-mono mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-dim">
            {m.cc}cc · {m.cv}cv · arref. {arrefLabel}
          </span>
        </div>
        <span className="num-mono shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
          {m.v}V
        </span>
      </div>
    </SelectItem>
  );
});
ModelItem.displayName = "ModelItem";

export { HONDA };
