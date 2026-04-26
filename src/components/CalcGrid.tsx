import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale, Timer, Layers, Droplets, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalcId =
  | "cilindrada" | "taxa" | "vmp" | "rl" | "transmissao" | "carburador"
  | "dutos" | "valvulas" | "bicos" | "potencia" | "escape" | "peso"
  | "comando" | "squish" | "afr" | "avanco";

export const CALCS: {
  id: CalcId; name: string; subtitle: string; Icon: typeof Cog; isNew?: boolean;
}[] = [
  { id: "cilindrada",  name: "Cilindrada",   subtitle: "Displacement",   Icon: Cog },
  { id: "taxa",        name: "Taxa Comp.",   subtitle: "Compression",    Icon: Flame },
  { id: "vmp",         name: "VMP",          subtitle: "Mean Pist. Spd", Icon: MoveVertical },
  { id: "rl",          name: "R/L Biela",    subtitle: "Rod Ratio",      Icon: LinkIcon },
  { id: "transmissao", name: "Transmissão",  subtitle: "Drivetrain",     Icon: Zap },
  { id: "carburador",  name: "Carb / TBI",   subtitle: "Venturi Size",   Icon: Wind },
  { id: "dutos",       name: "Dutos",        subtitle: "Flow Analysis",  Icon: Waves },
  { id: "valvulas",    name: "Válvulas",     subtitle: "Valve Geometry", Icon: Wrench },
  { id: "bicos",       name: "Bicos Inj.",   subtitle: "Fuel Injection", Icon: Syringe },
  { id: "potencia",    name: "Potência",     subtitle: "Estimated Out.", Icon: TrendingUp },
  { id: "escape",      name: "Escape",       subtitle: "Exhaust Calc",   Icon: GaugeIcon },
  { id: "peso",        name: "Peso / Pot.",  subtitle: "Power / Weight", Icon: Scale },
  { id: "comando",     name: "Comando",      subtitle: "Cam LSA/Overlap",Icon: Timer,     isNew: true },
  { id: "squish",      name: "Squish",       subtitle: "Piston Clearance",Icon: Layers,   isNew: true },
  { id: "afr",         name: "AFR Alvo",     subtitle: "Air/Fuel Ratio", Icon: Droplets,  isNew: true },
  { id: "avanco",      name: "Avanço Ign.",  subtitle: "Spark Advance",  Icon: Sparkles,  isNew: true },
];

export function CalcGrid({
  active,
  onOpen,
}: {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
}) {
  return (
    <div className="relative">
      {/* Grid técnico de fundo */}
      <div className="pointer-events-none absolute inset-0 technical-grid opacity-30" />

      <div className="relative grid grid-cols-2 gap-2.5 p-3">
        {CALCS.map(({ id, name, subtitle, Icon, isNew }, i) => {
          const isActive = active === id;
          const num = String(i + 1).padStart(2, "0");
          return (
            <button
              key={id}
              type="button"
              onClick={() => onOpen(id)}
              className={cn(
                "group relative flex flex-col items-start overflow-hidden border bg-bg-elev-1/50 p-3 text-left transition-all backdrop-blur-sm",
                "active:scale-[0.98] hover:border-primary/40",
                isActive ? "border-primary bg-primary/10" : "border-border"
              )}
            >
              {/* numeração no canto */}
              <span className="corner-tag">{num}</span>

              {/* badge NEW */}
              {isNew && (
                <span className="absolute left-2 top-2 rounded-sm bg-primary/15 px-1 py-px font-mono text-[8px] font-bold uppercase tracking-widest text-primary">
                  NEW
                </span>
              )}

              {/* ícone */}
              <Icon
                className={cn(
                  "mb-1.5 mt-3 size-4 transition-colors",
                  isActive ? "text-primary" : "text-text-muted group-hover:text-primary"
                )}
              />

              {/* subtítulo técnico */}
              <p className="text-[9px] font-semibold uppercase tracking-widest text-text-dim">
                {subtitle}
              </p>

              {/* nome principal */}
              <h3
                className={cn(
                  "font-display text-[15px] font-bold uppercase leading-tight tracking-tight",
                  isActive ? "text-primary" : "text-foreground"
                )}
              >
                {name}
              </h3>

              {/* barra inferior decorativa */}
              <div className="mt-2 h-px w-full bg-border">
                <div
                  className={cn(
                    "h-full bg-primary/60 transition-all",
                    isActive ? "w-full" : "w-1/4 group-hover:w-1/2"
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
