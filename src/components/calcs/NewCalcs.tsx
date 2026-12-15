import { useState } from "react";
import { parseNumero as num } from "@/lib/numero";
import { Eraser, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalcShell } from "@/components/CalcShell";
import { NumberField } from "@/components/NumberField";
import { ResultCard } from "@/components/ResultCard";
import { SaveDialog } from "@/components/SaveDialog";
import { useSetup } from "@/hooks/useSetup";
import { useBanco } from "@/hooks/useBanco";
import { useChain } from "@/hooks/useChain";
import { useToast } from "@/hooks/use-toast";
import { comando, squishStatus, afrAlvo, avancoIgnicao, fmt, clamp01 } from "@/lib/formulas";
import { FUEL, MODAL } from "@/lib/data/honda";


// ============ COMANDO DE VÁLVULAS ============
export function ComandoCalc({ onBack }: { onBack: () => void }) {
  const { setLastResult } = useBanco();
  const { toast } = useToast();
  const [aoa, setAoa] = useState("");
  const [afa, setAfa] = useState("");
  const [aoe, setAoe] = useState("");
  const [afe, setAfe] = useState("");
  const [r, setR] = useState<ReturnType<typeof comando> | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const a = num(aoa), b = num(afa), c = num(aoe), d = num(afe);
    if ([a, b, c, d].some((x) => !Number.isFinite(x))) return toast({ title: "⚠️ Preencha todos os ângulos", variant: "destructive" });
    const res = comando(a, b, c, d);
    setR(res);
    setLastResult({ tipo: "comando", dados: { aoa: a, afa: b, aoe: c, afe: d, lsa: +res.lsa.toFixed(1), overlap: +res.overlap.toFixed(1) } });
  }
  function clear() { setAoa(""); setAfa(""); setAoe(""); setAfe(""); setR(null); setLastResult(null); }

  return (
    <CalcShell title="Comando de Válvulas" subtitle="LSA, Overlap e Duração" onBack={onBack}>
      <div className="mb-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs text-foreground/85">
        <div className="mb-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary">▲ Como medir</div>
        AOA = Antes do PMS (admissão abre); AFA = Depois do PMI (admissão fecha)<br />
        AOE = Antes do PMI (escape abre); AFE = Depois do PMS (escape fecha)
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <NumberField label="AOA (°)" value={aoa} onChange={(e) => setAoa(e.target.value)} placeholder="Ex: 20" />
        <NumberField label="AFA (°)" value={afa} onChange={(e) => setAfa(e.target.value)} placeholder="Ex: 50" />
        <NumberField label="AOE (°)" value={aoe} onChange={(e) => setAoe(e.target.value)} placeholder="Ex: 50" />
        <NumberField label="AFE (°)" value={afe} onChange={(e) => setAfe(e.target.value)} placeholder="Ex: 20" />
      </div>
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r && (
        <ResultCard
          title="Comando — Resultado"
          gauge={{ pct: clamp01(r.lsa / 130), value: fmt(r.lsa, 1), unit: "° LSA" }}
          meta={[
            { value: `${r.overlap.toFixed(0)}°`, label: "Overlap", highlight: "primary" },
            { value: `${r.duracaoAdm.toFixed(0)}°`, label: "Dur. Adm" },
            { value: `${r.duracaoEsc.toFixed(0)}°`, label: "Dur. Esc" },
          ]}
          diagnostico={`Perfil: ${r.perfil}. LSA menor (~104°) = mais torque alto e topo; LSA maior (~112°) = idle limpo, torque embaixo.`}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ SQUISH ============
export function SquishCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [folga, setFolga] = useState("");
  const [taxa, setTaxa] = useState(motor ? String(motor.tc) : "");
  const [r, setR] = useState<ReturnType<typeof squishStatus> & { folga: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const f = num(folga), t = num(taxa);
    if (!(f >= 0) || !(t > 0)) return toast({ title: "⚠️ Preencha folga e taxa", variant: "destructive" });
    const res = squishStatus(f, t);
    setR({ ...res, folga: f });
    setLastResult({ tipo: "squish", dados: { folga: f, taxa: t, status: res.status } });
    publishMany("Squish", { taxa_compressao: t });
  }
  function clear() { setFolga(""); setTaxa(motor ? String(motor.tc) : ""); setR(null); setLastResult(null); }

  const cor: "primary" | "warning" | "destructive" =
    r?.status === "ok" ? "primary" : r?.status === "atencao" ? "warning" : "destructive";

  return (
    <CalcShell title="Squish" subtitle="Folga pistão ↔ cabeçote" onBack={onBack}>
      <NumberField label="Folga Squish (mm)" value={folga} onChange={(e) => setFolga(e.target.value)} placeholder="Ex: 0.8" hint="Distância pistão (no PMS) até a área plana do cabeçote. Medida com fio de solda esmagado." />
      <NumberField chainKey="taxa_compressao" onChainApply={setTaxa} label="Taxa de Compressão" value={taxa} onChange={(e) => setTaxa(e.target.value)} prefill={motor ? `${motor.tc}:1` : undefined} placeholder="Ex: 12.5" />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Verificar Squish</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r && (
        <ResultCard
          title="Squish"
          gauge={{ pct: clamp01(r.folga / 1.5), value: r.folga.toFixed(2), unit: "mm", color: cor }}
          meta={[
            { value: `${r.folga.toFixed(2)}mm`, label: "Folga", highlight: cor },
            { value: `${num(taxa).toFixed(1)}:1`, label: "Taxa" },
            { value: r.status.toUpperCase(), label: "Status", highlight: cor },
          ]}
          diagnostico={r.text}
          alert={r.status === "perigo" ? { tone: "destructive", text: "Risco real de batida pistão/cabeçote. Aumente a folga." } : undefined}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ AFR ALVO ============
export function AfrCalc({ onBack }: { onBack: () => void }) {
  const { fuel, modal } = useSetup();
  const { setLastResult } = useBanco();
  const [r] = useState(() => afrAlvo(fuel, modal));
  const [saveOpen, setSaveOpen] = useState(false);
  const calc = afrAlvo(fuel, modal);

  function save() {
    setLastResult({ tipo: "afr", dados: { fuel, modal, stoich: +calc.stoich.toFixed(2), alvo: +calc.alvo.toFixed(2) } });
    setSaveOpen(true);
  }
  void r;

  return (
    <CalcShell title="AFR Alvo" subtitle="Mistura ar/combustível ideal" onBack={onBack}>
      <div className="mb-3 rounded-lg surface-2 p-3 text-xs text-text-muted">
        <strong className="text-foreground">Combustível:</strong> {FUEL[fuel].label} <span className="text-text-dim">·</span>{" "}
        <strong className="text-foreground">Modalidade:</strong> {MODAL[modal].label}
      </div>
      <ResultCard
        title="AFR — Plena Carga"
        gauge={{ pct: clamp01(calc.alvo / 15), value: calc.alvo.toFixed(2), unit: ":1" }}
        meta={[
          { value: calc.stoich.toFixed(2), label: "Estequiom." },
          { value: calc.alvo.toFixed(2), label: "Alvo (full)", highlight: "primary" },
          { value: ((calc.alvo / calc.stoich) * 100).toFixed(0) + "%", label: "λ" },
        ]}
        diagnostico={`Em plena carga, mire ~${calc.alvo.toFixed(2)}:1. Mais rico que estequiom. (${calc.stoich.toFixed(2)}) protege o motor da detonação e baixa a temperatura de combustão. Use sonda wideband para validar.`}
        onSave={save}
      />
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ AVANÇO DE IGNIÇÃO ============
export function AvancoCalc({ onBack }: { onBack: () => void }) {
  const { motor, fuel } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [taxa, setTaxa] = useState(motor ? String(motor.tc) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [r, setR] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const t = num(taxa), rp = num(rpm);
    if (!(t > 0) || !(rp > 0)) return toast({ title: "⚠️ Preencha taxa e RPM", variant: "destructive" });
    const v = avancoIgnicao(fuel, t, rp);
    setR(v);
    setLastResult({ tipo: "avanco", dados: { fuel, taxa: t, rpm: rp, avanco: +v.toFixed(1) } });
    publishMany("Avanço", { taxa_compressao: t, rpm_pico: rp });
  }
  function clear() { setTaxa(""); setRpm(""); setR(null); setLastResult(null); }

  return (
    <CalcShell title="Avanço de Ignição" subtitle="Graus APMS (referência)" onBack={onBack}>
      <NumberField chainKey="taxa_compressao" onChainApply={setTaxa} label="Taxa de Compressão" value={taxa} onChange={(e) => setTaxa(e.target.value)} prefill={motor ? `${motor.tc}:1` : undefined} placeholder="Ex: 11.5" />
      <NumberField chainKey="rpm_pico" onChainApply={setRpm} label="RPM Alvo" value={rpm} onChange={(e) => setRpm(e.target.value)} prefill={motor ? `${motor.rpc}` : undefined} placeholder="Ex: 9000" />
      <div className="rounded-lg surface-2 px-3 py-2 mb-3.5 text-[11px] text-text-muted">
        Combustível: <strong className="text-primary">{FUEL[fuel].label}</strong> · Base: <strong className="text-primary">{FUEL[fuel].base_ig}°</strong>
      </div>
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Avanço</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r != null && (
        <ResultCard
          title="Avanço Recomendado"
          gauge={{ pct: clamp01(r / 45), value: fmt(r, 1), unit: "° APMS" }}
          meta={[
            { value: `${FUEL[fuel].base_ig}°`, label: "Base" },
            { value: `${r.toFixed(1)}°`, label: "Total", highlight: "primary" },
            { value: `${num(rpm).toFixed(0)}`, label: "RPM" },
          ]}
          diagnostico={`Avanço sugerido ${r.toFixed(1)}° APMS no RPM alvo. Sempre validar em dinamômetro/banco — detonação é o limite real. Comece 2–3° abaixo e suba até sentir batida, depois recue.`}
          alert={r > 38 ? { tone: "warning", text: "Avanço alto — risco de detonação se a octanagem real estiver abaixo do esperado." } : undefined}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}
