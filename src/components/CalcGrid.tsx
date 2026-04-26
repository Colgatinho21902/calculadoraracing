import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalcId =
  | "cilindrada" | "taxa" | "vmp" | "rl" | "transmissao" | "carburador"
  | "dutos" | "valvulas" | "bicos" | "potencia" | "escape" | "peso";

export const CALCS: { id: CalcId; name: string; Icon: typeof Cog; isNew?: boolean }[] = [
  { id: "cilindrada",  name: "Cilindrada",     Icon: Cog },
  { id: "taxa",        name: "Taxa Comp.",     Icon: Flame },
  { id: "vmp",         name: "VMP",            Icon: MoveVertical },
  { id: "rl",          name: "R/L Biela",      Icon: LinkIcon },
  { id: "transmissao", name: "Transmissão",    Icon: Zap },
  { id: "carburador",  name: "Carb / TBI",     Icon: Wind },
  { id: "dutos",       name: "Dutos",          Icon: Waves },
  { id: "valvulas",    name: "Válvulas",       Icon: Wrench },
  { id: "bicos",       name: "Bicos Inj.",     Icon: Syringe, isNew: true },
  { id: "potencia",    name: "Potência Est.",  Icon: TrendingUp, isNew: true },
  { id: "escape",      name: "Escape",         Icon: GaugeIcon, isNew: true },
  { id: "peso",        name: "Peso / Pot.",    Icon: Scale, isNew: true },
];

export function CalcGrid({
  active,
  onOpen,
}: {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 p-3.5">
      {CALCS.map(({ id, name, Icon, isNew }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onOpen(id)}
            className={cn(
              "group relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border bg-bg-elev-1 p-3 transition-all",
              "active:scale-95",
              isActive
                ? "border-primary bg-primary/10"
                : "border-border hover:border-border-strong"
            )}
          >
            {isNew && (
              <span className="absolute right-1.5 top-1.5 rounded bg-primary px-1 py-px text-[7px] font-bold uppercase tracking-wider text-primary-foreground">
                Novo
              </span>
            )}
            <Icon
              className={cn(
                "size-6 transition-colors",
                isActive ? "text-primary" : "text-text-muted group-hover:text-foreground"
              )}
            />
            <span
              className={cn(
                "text-center font-display text-[10px] font-semibold uppercase leading-tight tracking-wide transition-colors",
                isActive ? "text-primary" : "text-text-muted group-hover:text-foreground"
              )}
            >
              {name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
