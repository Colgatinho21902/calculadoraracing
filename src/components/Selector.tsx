import { FUEL, HONDA, MODAL, MODELOS_2V, MODELOS_4V, type FuelKey, type ModalKey } from "@/lib/data/honda";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";

export function Selector() {
  const { modelo, modal, fuel, motor, setModelo, setModal, setFuel } = useSetup();

  return (
    <div className="flex flex-col gap-2 border-b border-border px-4 py-2.5">
      {/* Modelo */}
      <div className="flex items-center gap-2">
        <span className="min-w-[52px] text-[9px] font-semibold uppercase tracking-widest text-text-dim">
          Modelo
        </span>
        <div className="relative flex-1">
          <select
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            className="w-full appearance-none rounded-lg border border-border-strong surface-2 px-3 py-2 pr-8 font-body text-[13px] text-foreground focus:border-primary focus:outline-none"
            aria-label="Selecionar modelo"
          >
            <option value="">▸ Selecione ou Manual</option>
            <optgroup label="── 2 Válvulas ──">
              {MODELOS_2V.map((k) => (
                <option key={k} value={k}>Honda {k}</option>
              ))}
            </optgroup>
            <optgroup label="── 4 Válvulas ──">
              {MODELOS_4V.map((k) => (
                <option key={k} value={k}>Honda {k}</option>
              ))}
            </optgroup>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-primary">▾</span>
        </div>
      </div>

      {/* Badge */}
      {motor && (
        <div className="flex items-center gap-2 rounded-lg border border-border-strong bg-primary/10 px-2.5 py-1.5">
          <div className="size-1.5 rounded-full bg-primary" />
          <span className="text-[11px] font-semibold text-primary">Honda {modelo}</span>
          <span className="ml-auto text-[10px] text-text-dim">
            {motor.cc}cc · {motor.v}v · {motor.al}
          </span>
        </div>
      )}

      {/* Modalidade */}
      <ChipRow label="Uso">
        {(Object.entries(MODAL) as [ModalKey, typeof MODAL[ModalKey]][]).map(([k, v]) => (
          <Chip key={k} active={modal === k} onClick={() => setModal(k)}>
            {v.emoji} {v.label}
          </Chip>
        ))}
      </ChipRow>

      {/* Combustível */}
      <ChipRow label="Comb.">
        {(Object.entries(FUEL) as [FuelKey, typeof FUEL[FuelKey]][]).map(([k, v]) => (
          <Chip key={k} active={fuel === k} onClick={() => setFuel(k)} small>
            {v.emoji} {v.label}
          </Chip>
        ))}
      </ChipRow>
    </div>
  );
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="min-w-[52px] text-[9px] font-semibold uppercase tracking-widest text-text-dim">
        {label}
      </span>
      <div className="flex flex-1 gap-1.5 overflow-x-auto scrollbar-none">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  small,
  children,
}: {
  active: boolean;
  onClick: () => void;
  small?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex-shrink-0 whitespace-nowrap rounded-full border font-semibold transition-colors",
        small ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-[11px]",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong surface-2 text-text-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

// Util: re-export pra páginas que precisem do motor
export { HONDA };
