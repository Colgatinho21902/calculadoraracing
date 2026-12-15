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
import { potenciaEstimadaCv, escape as calcEscape, pesoPotencia, fmt, clamp01 } from "@/lib/formulas";
import { FUEL } from "@/lib/data/honda";


// ============ POTÊNCIA ESTIMADA ============
export function PotenciaCalc({ onBack }: { onBack: () => void }) {
  const { motor, modal, fuel } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [cc, setCc] = useState(motor ? String(motor.cc) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [taxa, setTaxa] = useState(motor ? String(motor.tc) : "");
  const [r, setR] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const c = num(cc), rp = num(rpm), t = num(taxa);
    if (!(c > 0) || !(rp > 0) || !(t > 0)) return toast({ title: "⚠️ Preencha todos os campos", variant: "destructive" });
    const cv = potenciaEstimadaCv({ cilindradaCc: c, rpm: rp, modal, fuel, taxa: t, valv: motor?.v, arref: motor?.arref });
    setR(cv);
    setLastResult({ tipo: "potencia", dados: { cc: c, rpm: rp, taxa: t, modal, fuel, cv: +cv.toFixed(1) } });
    publishMany("Potência Estimada", { cilindrada_cc: c, rpm_pico: rp, taxa_compressao: t, potencia_cv: +cv.toFixed(1) });
  }
  function clear() { setCc(""); setRpm(""); setTaxa(""); setR(null); setLastResult(null); }

  let tipText = "", alert: { tone: "warning" | "destructive"; text: string } | undefined;
  if (r != null && motor) {
    const ganho = ((r - motor.cv) / motor.cv) * 100;
    tipText = ganho > 0 ? `Estimativa de +${ganho.toFixed(1)}% sobre o original (${motor.cv} CV).` : `Resultado abaixo do original (${motor.cv} CV) — revise inputs.`;
    if (r > motor.cv * 2) alert = { tone: "warning", text: "Estimativa muito acima do original — verifique se os parâmetros são realistas para a base." };
  }

  return (
    <CalcShell title="Potência Estimada" subtitle="Cálculo baseado em cilindrada, RPM, taxa e combustível" onBack={onBack}>
      <NumberField chainKey="cilindrada_cc" onChainApply={setCc} label="Cilindrada (cm³)" value={cc} onChange={(e) => setCc(e.target.value)} prefill={motor ? `${motor.cc}cc` : undefined} placeholder="Ex: 200" />
      <NumberField chainKey="rpm_pico" onChainApply={setRpm} label="RPM de Pico" value={rpm} onChange={(e) => setRpm(e.target.value)} prefill={motor ? `${motor.rpc} rpm` : undefined} placeholder="Ex: 11000" />
      <NumberField chainKey="taxa_compressao" onChainApply={setTaxa} label="Taxa de Compressão" value={taxa} onChange={(e) => setTaxa(e.target.value)} prefill={motor ? `${motor.tc}:1` : undefined} placeholder="Ex: 11.5" />
      <div className="rounded-lg surface-2 px-3 py-2 mb-3.5 text-[11px] text-text-muted">
        Modalidade: <strong className="text-primary">{modal}</strong> · Combustível: <strong className="text-primary">{FUEL[fuel].label}</strong>
      </div>
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Estimar Potência</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r != null && (
        <ResultCard
          title="Potência Estimada"
          gauge={{ pct: clamp01(r / 50), value: fmt(r, 1), unit: "CV" }}
          meta={[
            { value: motor ? `${motor.cv}cv` : "—", label: "Original" },
            { value: fmt(r, 1), label: "Estimado", highlight: "primary" },
            { value: motor ? `${(((r - motor.cv) / motor.cv) * 100).toFixed(0)}%` : "—", label: "Variação" },
          ]}
          diagnostico={tipText || "Estimativa baseada em fórmulas empíricas. O dinamômetro é sempre a referência final."}
          alert={alert}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ ESCAPE ============
export function EscapeCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [cc, setCc] = useState(motor ? String(motor.cc) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [r, setR] = useState<{ diaMm: number; lIdealMm: number; lMinMm: number; lMaxMm: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const c = num(cc), rp = num(rpm);
    if (!(c > 0) || !(rp > 0)) return toast({ title: "⚠️ Preencha cilindrada e RPM", variant: "destructive" });
    const e = calcEscape(c, rp);
    setR(e);
    setLastResult({ tipo: "escape", dados: { cc: c, rpm: rp, dia: +e.diaMm.toFixed(1), comp: +e.lIdealMm.toFixed(0) } });
    publishMany("Escape", { cilindrada_cc: c, rpm_pico: rp });
  }
  function clear() { setCc(""); setRpm(""); setR(null); setLastResult(null); }

  return (
    <CalcShell title="Escape" subtitle="Diâmetro e comprimento do primário" onBack={onBack}>
      <NumberField chainKey="cilindrada_cc" onChainApply={setCc} label="Cilindrada (cm³)" value={cc} onChange={(e) => setCc(e.target.value)} prefill={motor ? `${motor.cc}cc` : undefined} placeholder="Ex: 162.7" />
      <NumberField chainKey="rpm_pico" onChainApply={setRpm} label="RPM de Pico" value={rpm} onChange={(e) => setRpm(e.target.value)} prefill={motor ? `${motor.rpc} rpm` : undefined} placeholder="Ex: 9500" />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Escape</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r && (
        <ResultCard
          title="Escape Recomendado"
          gauge={{ pct: clamp01(r.diaMm / 50), value: fmt(r.diaMm, 1), unit: "mm Ø" }}
          meta={[
            { value: Math.round(r.lMinMm), label: "Mínimo mm" },
            { value: Math.round(r.lIdealMm), label: "Ideal mm", highlight: "primary" },
            { value: Math.round(r.lMaxMm), label: "Máximo mm" },
          ]}
          diagnostico={`Tubo primário Ø ${r.diaMm.toFixed(1)} mm × ~${Math.round(r.lIdealMm)} mm. Comprimento curto = ganho em alta; longo = mais torque embaixo.`}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ PESO / POTÊNCIA ============
export function PesoCalc({ onBack }: { onBack: () => void }) {
  const { motor, modal } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [kg, setKg] = useState("");
  const [cv, setCv] = useState(motor ? String(motor.cv) : "");
  const [r, setR] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const k = num(kg), c = num(cv);
    if (!(k > 0) || !(c > 0)) return toast({ title: "⚠️ Preencha peso e potência", variant: "destructive" });
    const rel = pesoPotencia(k, c);
    setR(rel);
    setLastResult({ tipo: "peso", dados: { kg: k, cv: c, relacao: +rel.toFixed(2) } });
    publishMany("Peso", { potencia_cv: c });
  }
  function clear() { setKg(""); setCv(""); setR(null); setLastResult(null); }

  let cor: "primary" | "warning" | "destructive" | "info" = "primary";
  let tipText = "";
  if (r != null) {
    if (r > 12) { cor = "destructive"; tipText = `${r.toFixed(2)} kg/CV — relação ruim. Motor fraco para o peso. Ganhe CV ou reduza peso.`; }
    else if (r > 9) { cor = "warning"; tipText = `${r.toFixed(2)} kg/CV — relação mediana. Aceitável para rua. Para competição, busque < 9.`; }
    else if (r > 6) { tipText = `${r.toFixed(2)} kg/CV — boa relação! Moto competitiva${modal !== "rua" ? `, ótima para ${modal}` : ""}.`; }
    else { cor = "info"; tipText = `${r.toFixed(2)} kg/CV — EXCELENTE! Relação de superbike.`; }
  }

  return (
    <CalcShell title="Peso / Potência" subtitle="Relação kg por CV" onBack={onBack}>
      <NumberField label="Peso Total (moto + piloto, kg)" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="Ex: 210" hint="Peso da moto + piloto equipado. Quanto menor, mais rápida — especialmente na arrancada." />
      <NumberField chainKey="potencia_cv" onChainApply={setCv} label="Potência (CV)" value={cv} onChange={(e) => setCv(e.target.value)} prefill={motor ? `${motor.cv}cv` : undefined} placeholder="Ex: 14.4" />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Relação</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r != null && (
        <ResultCard
          title="Relação Peso / Potência"
          gauge={{ pct: clamp01(1 - r / 15), value: r.toFixed(2), unit: "kg/CV", color: cor }}
          meta={[
            { value: `${kg}kg`, label: "Peso" },
            { value: r.toFixed(2), label: "kg/CV", highlight: cor },
            { value: `${cv}cv`, label: "Potência" },
          ]}
          diagnostico={tipText}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}
