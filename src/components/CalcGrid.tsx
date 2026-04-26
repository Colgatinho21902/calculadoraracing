import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale, Timer, Layers, Droplets, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalcId =
  | "cilindrada" | "taxa" | "vmp" | "rl" | "transmissao" | "carburador"
  | "dutos" | "valvulas" | "bicos" | "potencia" | "escape" | "peso"
  | "comando" | "squish" | "afr" | "avanco";

export const CALCS: {
  id: CalcId; name: string; tag: string; Icon: typeof Cog; isNew?: boolean;
}[] = [
  { id: "cilindrada",  name: "Cilindrada",   tag: "VOLUME",     Icon: Cog },
  { id: "taxa",        name: "Taxa Comp.",   tag: "PRESSÃO",    Icon: Flame },
  { id: "vmp",         name: "VMP",          tag: "VELOCIDADE", Icon: MoveVertical },
  { id: "rl",          name: "R/L Biela",    tag: "RAZÃO",      Icon: LinkIcon },
  { id: "transmissao", name: "Transmissão",  tag: "RELAÇÃO",    Icon: Zap },
  { id: "carburador",  name: "Carb / TBI",   tag: "MISTURA",    Icon: Wind },
  { id: "dutos",       name: "Dutos",        tag: "FLUXO",      Icon: Waves },
  { id: "valvulas",    name: "Válvulas",     tag: "VÁLVULA",    Icon: Wrench },
  { id: "bicos",       name: "Bicos Inj.",   tag: "INJEÇÃO",    Icon: Syringe },
  { id: "potencia",    name: "Potência",     tag: "POTÊNCIA",   Icon: TrendingUp },
  { id: "escape",      name: "Escape",       tag: "ESCAPE",     Icon: GaugeIcon },
  { id: "peso",        name: "Peso / Pot.",  tag: "P/PESO",     Icon: Scale },
  { id: "comando",     name: "Comando",      tag: "CAME",       Icon: Timer,    isNew: true },
  { id: "squish",      name: "Squish",       tag: "FOLGA",      Icon: Layers,   isNew: true },
  { id: "afr",         name: "AFR Alvo",     tag: "MISTURA λ",  Icon: Droplets, isNew: true },
  { id: "avanco",      name: "Avanço Ign.",  tag: "IGNIÇÃO",    Icon: Sparkles, isNew: true },
];

export function CalcGrid({
  active,
  onOpen,
}: {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
}) {
  return (
    <div className="px-4 py-5">
      <div className="mb-3 flex items-end justify-between px-0.5">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-text-dim">
          02 // Calculadoras
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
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
                "chamfer-card group relative flex flex-col p-4 text-left transition-all metallic-shine",
                "active:scale-[0.98]",
                isActive
                  ? "border border-primary bg-primary/10 glow-green"
                  : "border border-border-strong bg-bg-elev-1 hover:border-primary/50"
              )}
            >
              {/* tag superior */}
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={cn(
                    "font-mono text-[10px] font-bold tracking-widest transition-colors",
                    isActive ? "text-primary" : "text-primary/70 group-hover:text-primary"
                  )}
                >
                  [ {tag} ]
                </span>
                <Icon
                  className={cn(
                    "size-3.5 transition-colors",
                    isActive ? "text-primary" : "text-text-dim group-hover:text-primary"
                  )}
                />
              </div>

              {/* nome do módulo */}
              <h3
                className={cn(
                  "font-display text-[13px] font-bold uppercase leading-tight tracking-tight transition-colors",
                  isActive ? "text-primary" : "text-foreground group-hover:text-primary"
                )}
              >
                {name}
              </h3>

              {/* rodapé com badge NEW ou linha decorativa */}
              <div className="mt-4 flex items-end justify-between">
                {isNew ? (
                  <span className="chamfer-sm bg-primary/15 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-primary">
                    NOVO
                  </span>
                ) : (
                  <span className="font-mono text-[9px] uppercase text-text-dim">abrir</span>
                )}
                <span
                  className={cn(
                    "font-mono text-xs transition-transform",
                    isActive ? "text-primary translate-x-0.5" : "text-text-dim group-hover:text-primary group-hover:translate-x-0.5"
                  )}
                >
                  →
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
