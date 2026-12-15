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
import { diametroDutoMm, valvulasIdeais, bicosVazaoCcMin, fmt, clamp01 } from "@/lib/formulas";
import { FUEL } from "@/lib/data/honda";


// ============ DUTOS ============
export function DutosCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [vAdm, setVAdm] = useState("");
  const [r, setR] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const v = num(vAdm);
    if (!(v > 0)) return toast({ title: "⚠️ Preencha o diâmetro da válvula", variant: "destructive" });
    const d = diametroDutoMm(v);
    setR(d);
    setLastResult({ tipo: "dutos", dados: { valvula: v, duto: +d.toFixed(1) } });
    publishMany("Dutos", { valv_adm_mm: v });
  }
  function clear() { setVAdm(""); setR(null); setLastResult(null); }

  // sugestão a partir do motor (válvula ≈ 0.5 × cilindro)
  const sugValv = motor ? (motor.d * 0.50).toFixed(1) : undefined;

  return (
    <CalcShell title="Dutos de Admissão" subtitle="Diâmetro recomendado" onBack={onBack}>
      <NumberField chainKey="valv_adm_mm" onChainApply={setVAdm} label="Diâmetro da Válvula de Admissão (mm)" value={vAdm} onChange={(e) => setVAdm(e.target.value)} prefill={sugValv ? `~${sugValv}mm` : undefined} placeholder="Ex: 28.5" hint="Diâmetro da cabeça da válvula de admissão. Use a calculadora de Válvulas para descobrir o ideal." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Duto</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r != null && (
        <ResultCard
          title="Diâmetro do Duto"
          gauge={{ pct: clamp01(r / 40), value: fmt(r, 1), unit: "mm" }}
          meta={[
            { value: vAdm, label: "Válvula mm" },
            { value: fmt(r, 1), label: "Duto mm", highlight: "primary" },
            { value: "0.85×", label: "Fator" },
          ]}
          diagnostico="Duto bem dimensionado mantém a velocidade do ar para boa atomização. Mais largo perde velocidade; mais estreito vira gargalo."
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ VÁLVULAS ============
export function ValvulasCalc({ onBack }: { onBack: () => void }) {
  const { motor, mode } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [d, setD] = useState(motor ? String(motor.d) : "");
  const [perfil, setPerfil] = useState<"rua" | "comp">("rua");
  const [r, setR] = useState<{ adm: number; esc: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const dv = num(d);
    if (!(dv > 0)) return toast({ title: "⚠️ Preencha o diâmetro do cilindro", variant: "destructive" });
    const v = valvulasIdeais(dv, perfil, motor?.v ?? 2);
    setR(v);
    setLastResult({ tipo: "valvulas", dados: { cilindro: dv, perfil, valv: motor?.v ?? 2, adm: +v.adm.toFixed(1), esc: +v.esc.toFixed(1) } });
    publishMany("Válvulas", { diametro_pistao_mm: dv, valv_adm_mm: +v.adm.toFixed(1) });
  }
  function clear() { setD(""); setR(null); setLastResult(null); }

  return (
    <CalcShell title="Válvulas" subtitle="Diâmetro ideal admissão e escape" onBack={onBack}>
      <NumberField chainKey="diametro_pistao_mm" onChainApply={setD} label="Diâmetro do Cilindro (mm)" value={d} onChange={(e) => setD(e.target.value)} prefill={motor ? `${motor.d}mm` : undefined} placeholder="Ex: 57.3" />
      {mode === "pro" && (
        <div className="mb-3.5">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Perfil de Uso</label>
          <select value={perfil} onChange={(e) => setPerfil(e.target.value as "rua" | "comp")} className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none">
            <option value="rua">Rua / Carburador (0.50×)</option>
            <option value="comp">Competição / Injeção (0.52×)</option>
          </select>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Válvulas</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r && (
        <ResultCard
          title="Válvulas Recomendadas"
          gauge={{ pct: clamp01(r.adm / 50), value: fmt(r.adm, 1), unit: "mm adm" }}
          meta={[
            { value: fmt(r.adm, 1), label: "Adm mm", highlight: "primary" },
            { value: fmt(r.esc, 1), label: "Esc mm" },
            { value: d, label: "Cilindro mm" },
          ]}
          diagnostico={`${motor?.v === 4 ? "Motor 4V — cada válvula" : "Motor 2V — válvula única"}: admissão ~${r.adm.toFixed(1)}mm, escape ~${r.esc.toFixed(1)}mm. Use também na calculadora de Dutos.`}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ BICOS INJETORES ============
export function BicosCalc({ onBack }: { onBack: () => void }) {
  const { motor, fuel } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [cv, setCv] = useState(motor ? String(motor.cv) : "");
  const [nBicos, setNBicos] = useState("1");
  const [duty, setDuty] = useState("85");
  const [pressao, setPressao] = useState("3");
  const [r, setR] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const p = num(cv), n = num(nBicos) || 1, du = (num(duty) || 85) / 100, pr = num(pressao) || 3;
    if (!(p > 0)) return toast({ title: "⚠️ Preencha a potência", variant: "destructive" });
    const v = bicosVazaoCcMin(p, fuel, n, du, pr);
    setR(v);
    setLastResult({ tipo: "bicos", dados: { cv: p, fuel, n, duty: +duty, pressao: pr, vazao: +v.toFixed(1) } });
    publishMany("Bicos", { potencia_cv: p });
  }
  function clear() { setCv(""); setNBicos("1"); setDuty("85"); setPressao("3"); setR(null); setLastResult(null); }

  return (
    <CalcShell title="Bicos Injetores" subtitle="Vazão necessária por bico" onBack={onBack}>
      <NumberField chainKey="potencia_cv" onChainApply={setCv} label="Potência (CV)" value={cv} onChange={(e) => setCv(e.target.value)} prefill={motor ? `${motor.cv}cv` : undefined} placeholder="Ex: 25" hint="Use a potência alvo (não a original). Use a calculadora de Potência Estimada." />
      <NumberField advanced label="Número de Bicos" value={nBicos} onChange={(e) => setNBicos(e.target.value)} placeholder="1" min={1} max={4} />
      <NumberField advanced label="Duty Cycle Máximo (%)" value={duty} onChange={(e) => setDuty(e.target.value)} placeholder="85" min={50} max={95} hint="Tempo máximo de abertura do bico. 80–85% é seguro; acima de 90% sobreaquece." />
      <NumberField advanced label="Pressão da Linha (bar)" value={pressao} onChange={(e) => setPressao(e.target.value)} placeholder="3" min={2} max={6} hint="Pressão de combustível. PGM-FI Honda usa 3 bar; alguns kits racing usam 4 bar (eleva vazão ~15%)." />
      <div className="rounded-lg surface-2 px-3 py-2 mb-3.5 text-[11px] text-text-muted">
        Combustível selecionado: <strong className="text-primary">{FUEL[fuel].label}</strong> (BSFC {FUEL[fuel].bsfc} kg/kWh)
      </div>
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Vazão</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {r != null && (
        <ResultCard
          title="Vazão por Bico"
          gauge={{ pct: clamp01(r / 800), value: Math.round(r), unit: "cc/min" }}
          meta={[
            { value: cv, label: "CV alvo" },
            { value: Math.round(r), label: "cc/min", highlight: "primary" },
            { value: nBicos, label: "Bicos" },
          ]}
          diagnostico={`Cada bico precisa entregar ~${Math.round(r)} cc/min. Bicos comerciais comuns: 190/250/310/440/550/650/800 cc/min. Escolha o próximo acima.`}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}
