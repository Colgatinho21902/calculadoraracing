import { forwardRef, useState } from "react";
import { Bookmark, BookmarkPlus, Check, Trash2, X } from "lucide-react";
import { FUEL, HONDA, MODAL, MODELOS_HONDA, MODELOS_YAMAHA, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { useSetupPresets } from "@/hooks/useSetupPresets";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();
  const { presets, add, remove } = useSetupPresets();
  const [savingOpen, setSavingOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [presetName, setPresetName] = useState("");

  const canSavePreset = !!modelo;

  function applyPreset(p: { modelo: string; modal: ModalKey; fuel: FuelKey; nome: string }) {
    setModelo(p.modelo);
    setModal(p.modal);
    setFuel(p.fuel);
    setLoadOpen(false);
    toast.success(`Preset "${p.nome}" aplicado`);
  }

  function savePreset() {
    const nome = presetName.trim();
    if (!nome) return toast.error("Dê um nome ao preset");
    if (!modelo) return toast.error("Escolha um modelo primeiro");
    add({ nome, modelo, modal, fuel });
    setPresetName("");
    setSavingOpen(false);
    toast.success(`Preset "${nome}" salvo`);
  }

  return (
    <div className="space-y-4 px-5 pt-2 pb-5">
      {/* === PRESETS === */}
      <section className="flex items-center gap-2">
        <Popover open={loadOpen} onOpenChange={setLoadOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex flex-1 items-center gap-1.5 rounded-2xl bg-bg-elev-1 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-text-muted shadow-soft transition-all hover:text-primary active:scale-[0.98]"
              aria-label="Carregar preset salvo"
            >
              <Bookmark className="size-3.5" />
              <span className="truncate">
                {presets.length > 0 ? `Carregar preset (${presets.length})` : "Sem presets"}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[280px] rounded-2xl border-border bg-bg-elev-1 p-2">
            {presets.length === 0 ? (
              <div className="px-2 py-3 text-center text-[11px] text-text-dim">
                Nenhum preset salvo ainda.<br />Configure e clique em <strong>Salvar</strong>.
              </div>
            ) : (
              <ul className="max-h-[50vh] space-y-1 overflow-y-auto">
                {presets.map((p) => (
                  <li key={p.id} className="flex items-center gap-1 rounded-xl px-2 py-1.5 hover:bg-bg-elev-2">
                    <button
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="flex min-w-0 flex-1 flex-col text-left"
                    >
                      <span className="truncate text-[12px] font-bold text-foreground">{p.nome}</span>
                      <span className="truncate text-[10px] font-semibold text-text-dim">
                        {p.modelo} · {MODAL[p.modal as ModalKey]?.label} · {FUEL[p.fuel as FuelKey]?.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { remove(p.id); toast(`Preset "${p.nome}" removido`); }}
                      aria-label={`Remover preset ${p.nome}`}
                      className="grid size-7 shrink-0 place-items-center rounded-full text-text-dim hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </PopoverContent>
        </Popover>

        <Popover open={savingOpen} onOpenChange={setSavingOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={!canSavePreset}
              className={cn(
                "flex items-center gap-1.5 rounded-2xl px-3 py-2 text-[11px] font-bold uppercase tracking-wider shadow-soft transition-all active:scale-[0.98]",
                canSavePreset
                  ? "bg-primary text-primary-foreground hover:opacity-90"
                  : "bg-bg-elev-1 text-text-dim cursor-not-allowed"
              )}
              aria-label="Salvar setup atual como preset"
            >
              <BookmarkPlus className="size-3.5" />
              Salvar
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[260px] rounded-2xl border-border bg-bg-elev-1 p-3">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-text-dim">
              Nome do preset
            </div>
            <input
              autoFocus
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") savePreset(); if (e.key === "Escape") setSavingOpen(false); }}
              maxLength={40}
              placeholder={motor ? `Ex: ${motor.marca} arrancada` : "Meu setup"}
              className="w-full rounded-xl bg-bg-elev-2 px-3 py-2 text-[13px] font-semibold text-foreground outline-none ring-1 ring-transparent focus:ring-primary"
            />
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => setSavingOpen(false)}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-bg-elev-2 px-3 py-1.5 text-[11px] font-bold text-text-muted active:scale-95"
              >
                <X className="size-3" /> Cancelar
              </button>
              <button
                type="button"
                onClick={savePreset}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground active:scale-95"
              >
                <Check className="size-3" /> Salvar
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </section>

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
