import { useState } from "react";
import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale, Timer, Layers, Droplets, Sparkles, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalcId =
  | "cilindrada" | "taxa" | "vmp" | "rl" | "transmissao" | "carburador"
  | "dutos" | "valvulas" | "bicos" | "potencia" | "escape" | "peso"
  | "comando" | "squish" | "afr" | "avanco";

type CalcItem = { id: CalcId; name: string; tag: string; Icon: typeof Cog; isNew?: boolean };

export const CALCS: CalcItem[] = [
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

type Group = { id: string; title: string; subtitle: string; ids: CalcId[] };

const GROUPS: Group[] = [
  { id: "motor",     title: "Motor",     subtitle: "Base do projeto",          ids: ["cilindrada", "taxa", "vmp", "rl"] },
  { id: "admissao",  title: "Admissão",  subtitle: "Ar e combustível",         ids: ["carburador", "dutos", "valvulas", "bicos"] },
  { id: "potencia",  title: "Potência",  subtitle: "Saída e transmissão",      ids: ["potencia", "escape", "transmissao", "peso"] },
  { id: "tuning",    title: "Tuning",    subtitle: "Ajuste fino · Novidades",  ids: ["comando", "squish", "afr", "avanco"] },
];

const CALC_BY_ID = Object.fromEntries(CALCS.map((c) => [c.id, c])) as Record<CalcId, CalcItem>;

export function CalcGrid({
  active,
  onOpen,
}: {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
}) {
  const [openId, setOpenId] = useState<string>("motor");

  return (
    <div className="px-5 pt-2 pb-6">
      <div className="mb-4 flex items-end justify-between px-1">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-foreground">
            Calculadoras
          </h2>
          <p className="mt-0.5 text-[11px] text-text-dim">
            Toque numa categoria para abrir
          </p>
        </div>
        <span className="text-[11px] font-semibold text-text-dim">
          {CALCS.length} no total
        </span>
      </div>

      <div className="space-y-2.5">
        {GROUPS.map((g) => {
          const isOpen = openId === g.id;
          const items = g.ids.map((id) => CALC_BY_ID[id]);
          const hasNew = items.some((i) => i.isNew);
          return (
            <div
              key={g.id}
              className="overflow-hidden rounded-3xl bg-bg-elev-1 shadow-soft"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? "" : g.id)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:scale-[0.99] transition"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-bold tracking-tight text-foreground">
                      {g.title}
                    </h3>
                    {hasNew && (
                      <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-primary">
                        Novo
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-text-dim">
                    {g.subtitle} · {items.length}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "size-[18px] text-text-muted transition-transform duration-300",
                    isOpen && "rotate-180 text-primary"
                  )}
                />
              </button>

              <div
                className={cn(
                  "grid transition-all duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-2 gap-2.5 px-3 pb-3">
                    {items.map(({ id, name, tag, Icon, isNew }) => {
                      const isActive = active === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onOpen(id)}
                          className={cn(
                            "group relative flex flex-col rounded-2xl bg-bg-elev-2 p-3 text-left transition-all active:scale-[0.97]",
                            isActive ? "ring-1 ring-primary" : "hover:bg-bg-elev-2/70"
                          )}
                        >
                          <div className="mb-2 flex size-9 items-center justify-center rounded-xl bg-primary/10">
                            <Icon className="size-[16px] text-primary" />
                          </div>
                          <span className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-primary/80">
                            {tag}
                          </span>
                          <h4 className="text-[13px] font-bold leading-tight tracking-tight text-foreground">
                            {name}
                          </h4>
                          {isNew && (
                            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
