import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale, Timer, Layers, Droplets, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalcId =
  | "cilindrada" | "taxa" | "vmp" | "rl" | "transmissao" | "carburador"
  | "dutos" | "valvulas" | "bicos" | "potencia" | "escape" | "peso"
  | "comando" | "squish" | "afr" | "avanco";

export const CALCS: {
  id: CalcId; name: string; tag: string; Icon: typeof Cog; isNew?: boolean;
}[] = [
  { id: "cilindrada",  name: "Cilindrada",   tag: "Volume",     Icon: Cog },
  { id: "taxa",        name: "Taxa Comp.",   tag: "Pressão",    Icon: Flame },
  { id: "vmp",         name: "VMP",          tag: "Velocidade", Icon: MoveVertical },
  { id: "rl",          name: "R/L Biela",    tag: "Geometria",  Icon: LinkIcon },
  { id: "transmissao", name: "Transmissão",  tag: "Relação",    Icon: Zap },
  { id: "carburador",  name: "Carb / TBI",   tag: "Mistura",    Icon: Wind },
  { id: "dutos",       name: "Dutos",        tag: "Fluxo",      Icon: Waves },
  { id: "valvulas",    name: "Válvulas",     tag: "Válvula",    Icon: Wrench },
  { id: "bicos",       name: "Bicos Inj.",   tag: "Injeção",    Icon: Syringe },
  { id: "potencia",    name: "Potência",     tag: "Potência",   Icon: TrendingUp },
  { id: "escape",      name: "Escape",       tag: "Escape",     Icon: GaugeIcon },
  { id: "peso",        name: "Peso / Pot.",  tag: "P/Peso",     Icon: Scale },
  { id: "comando",     name: "Comando",      tag: "Came",       Icon: Timer,    isNew: true },
  { id: "squish",      name: "Squish",       tag: "Folga",      Icon: Layers,   isNew: true },
  { id: "afr",         name: "AFR Alvo",     tag: "Mistura λ",  Icon: Droplets, isNew: true },
  { id: "avanco",      name: "Avanço Ign.",  tag: "Ignição",    Icon: Sparkles, isNew: true },
];

export function CalcGrid({
  active,
  onOpen,
}: {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
}) {
  return (
    <div className="px-5 pt-2 pb-6">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[15px] font-bold tracking-tight text-foreground">
          Calculadoras
        </h2>
        <span className="text-[11px] font-semibold text-text-dim">
          {CALCS.length} disponíveis
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {CALCS.map(({ id, name, tag, Icon, isNew }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onOpen(id)}
              className={cn(
                "group relative flex flex-col rounded-3xl bg-bg-elev-1 p-4 text-left shadow-soft transition-all",
                "active:scale-[0.97]",
                isActive
                  ? "ring-1 ring-primary"
                  : "hover:bg-bg-elev-2"
              )}
            >
              <div className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-primary/10">
                <Icon className="size-[18px] text-primary" />
              </div>

              <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-primary/80">
                {tag}
              </span>

              <h3 className="text-[14px] font-bold leading-tight tracking-tight text-foreground">
                {name}
              </h3>

              {isNew && (
                <span className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-primary-foreground">
                  Novo
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
