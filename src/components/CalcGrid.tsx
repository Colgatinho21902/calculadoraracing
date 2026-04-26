import { useMemo, useState } from "react";
import { Cog, Flame, MoveVertical, Link as LinkIcon, Zap, Wind, Waves, Wrench, Syringe, TrendingUp, Gauge as GaugeIcon, Scale, Timer, Layers, Droplets, Sparkles, ChevronDown, Search, Star, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/hooks/useFavorites";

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

export const CALC_BY_ID = Object.fromEntries(CALCS.map((c) => [c.id, c])) as Record<CalcId, CalcItem>;

type Props = {
  active: CalcId | null;
  onOpen: (id: CalcId) => void;
  searchQuery?: string;
  onClearSearch?: () => void;
};

export function CalcGrid({ active, onOpen, searchQuery = "", onClearSearch }: Props) {
  const [openId, setOpenId] = useState<string>("motor");
  const { favs, recents, toggleFav, isFav } = useFavorites();

  const q = searchQuery.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return null;
    return CALCS.filter((c) =>
      c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q) || c.id.includes(q)
    );
  }, [q]);

  return (
    <div className="px-5 pt-2 pb-6">
      {/* Resultado da busca */}
      {filtered && (
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Busca: "{searchQuery}"
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="flex items-center gap-1 text-[11px] font-semibold text-text-dim hover:text-foreground"
            >
              <X className="size-3" /> limpar
            </button>
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-bg-elev-1 p-6 text-center text-[13px] text-text-dim">
              Nenhuma calculadora encontrada.
            </div>
          ) : (
            <CalcCardsGrid items={filtered} active={active} onOpen={onOpen} isFav={isFav} toggleFav={toggleFav} />
          )}
        </div>
      )}

      {/* Favoritos + Recentes (só sem busca) */}
      {!filtered && (favs.length > 0 || recents.length > 0) && (
        <div className="mb-4 space-y-3">
          {favs.length > 0 && (
            <ChipRow icon={<Star className="size-3 fill-primary text-primary" />} title="Favoritos">
              {favs.map((id) => {
                const c = CALC_BY_ID[id];
                if (!c) return null;
                return <Chip key={id} item={c} onClick={() => onOpen(id)} />;
              })}
            </ChipRow>
          )}
          {recents.length > 0 && (
            <ChipRow icon={<Clock className="size-3 text-text-muted" />} title="Recentes">
              {recents.map((id) => {
                const c = CALC_BY_ID[id];
                if (!c) return null;
                return <Chip key={id} item={c} onClick={() => onOpen(id)} />;
              })}
            </ChipRow>
          )}
        </div>
      )}

      {/* Categorias (só sem busca) */}
      {!filtered && (
        <>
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
                <div key={g.id} className="overflow-hidden rounded-3xl bg-bg-elev-1 shadow-soft">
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
                      <div className="px-3 pb-3">
                        <CalcCardsGrid items={items} active={active} onOpen={onOpen} isFav={isFav} toggleFav={toggleFav} compact />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function CalcCardsGrid({
  items, active, onOpen, isFav, toggleFav, compact = false,
}: {
  items: CalcItem[]; active: CalcId | null; onOpen: (id: CalcId) => void;
  isFav: (id: CalcId) => boolean; toggleFav: (id: CalcId) => void; compact?: boolean;
}) {
  return (
    <div className={cn("grid grid-cols-2", compact ? "gap-2.5" : "gap-3")}>
      {items.map(({ id, name, tag, Icon, isNew }) => {
        const isActive = active === id;
        const fav = isFav(id);
        return (
          <div key={id} className="relative">
            <button
              type="button"
              onClick={() => onOpen(id)}
              className={cn(
                "group relative flex w-full flex-col rounded-2xl bg-bg-elev-2 p-3 text-left transition-all active:scale-[0.97]",
                compact ? "" : "p-4 rounded-3xl bg-bg-elev-1 shadow-soft",
                isActive ? "ring-1 ring-primary" : "hover:bg-bg-elev-2/70"
              )}
            >
              <div className={cn(
                "mb-2 flex items-center justify-center rounded-xl bg-primary/10",
                compact ? "size-9" : "size-10 mb-3 rounded-2xl"
              )}>
                <Icon className={cn("text-primary", compact ? "size-[16px]" : "size-[18px]")} />
              </div>
              <span className={cn(
                "mb-0.5 font-bold uppercase tracking-wider text-primary/80",
                compact ? "text-[9px]" : "text-[10px] mb-1"
              )}>
                {tag}
              </span>
              <h4 className={cn(
                "font-bold leading-tight tracking-tight text-foreground",
                compact ? "text-[13px]" : "text-[14px]"
              )}>
                {name}
              </h4>
              {isNew && (
                <span className={cn(
                  "absolute rounded-full bg-primary",
                  compact ? "right-2 top-2 size-1.5" : "right-3 top-3 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-primary-foreground"
                )}>
                  {compact ? "" : "Novo"}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); toggleFav(id); }}
              aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              className={cn(
                "absolute z-10 grid place-items-center rounded-full bg-bg-elev-3/80 backdrop-blur transition active:scale-90",
                compact ? "right-1.5 bottom-1.5 size-6" : "right-2 bottom-2 size-7",
                fav ? "text-primary" : "text-text-dim hover:text-foreground"
              )}
            >
              <Star className={cn(compact ? "size-3" : "size-3.5", fav && "fill-current")} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function ChipRow({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 px-1">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wider text-text-dim">{title}</span>
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-1 px-1">{children}</div>
    </div>
  );
}

function Chip({ item, onClick }: { item: CalcItem; onClick: () => void }) {
  const { Icon } = item;
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex shrink-0 items-center gap-2 rounded-full bg-bg-elev-1 px-3 py-2 shadow-soft transition active:scale-95 hover:bg-bg-elev-2"
    >
      <Icon className="size-3.5 text-primary" />
      <span className="text-[12px] font-bold text-foreground">{item.name}</span>
    </button>
  );
}

/** Barra de busca exibida acima do grid (controlada). */
export function CalcSearchBar({
  value, onChange, autoFocus = false,
}: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <div className="px-5 pt-2">
      <div className="flex items-center gap-2 rounded-2xl bg-bg-elev-1 px-3 py-2 shadow-soft ring-1 ring-transparent focus-within:ring-primary">
        <Search className="size-4 text-text-dim" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar calculadora… (Ctrl+K)"
          autoFocus={autoFocus}
          className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-text-dim outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Limpar busca"
            className="grid size-6 place-items-center rounded-full text-text-dim hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
