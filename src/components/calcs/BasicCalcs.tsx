import { useState } from "react";
import { parseNumero as num } from "@/lib/numero";
import { Button } from "@/components/ui/button";
import { CalcShell } from "@/components/CalcShell";
import { NumberField } from "@/components/NumberField";
import { ResultCard } from "@/components/ResultCard";
import { useSetup } from "@/hooks/useSetup";
import { useBanco } from "@/hooks/useBanco";
import { useChain } from "@/hooks/useChain";
import { cilindrada, taxaCompressao, vmp, relacaoRL, fmt, pctChange, clamp01 } from "@/lib/formulas";
import { tcMaxima, FUEL } from "@/lib/data/honda";
import { Eraser, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SaveDialog } from "@/components/SaveDialog";

// Pequeno utilitário para extrair número

// ============ CILINDRADA ============
export function CilindradaCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [d, setD] = useState(motor ? String(motor.d) : "");
  const [c, setC] = useState(motor ? String(motor.c) : "");
  const [n, setN] = useState("1");
  const [result, setResult] = useState<{ cc: number; orig: number | null } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const dv = num(d), cv = num(c), nv = num(n) || 1;
    if (!(dv > 0) || !(cv > 0) || dv <= 0 || cv <= 0) return toast({ title: "⚠️ Preencha diâmetro e curso", variant: "destructive" });
    const vol = cilindrada(dv, cv, nv);
    const cc = Math.round(vol);
    const orig = motor?.cc ?? null;
    setResult({ cc, orig });
    setLastResult({ tipo: "cilindrada", dados: { diametro: dv, curso: cv, cilindros: nv, resultado: cc } });
    publishMany("Cilindrada", { cilindrada_cc: cc, diametro_pistao_mm: dv, curso_mm: cv });
  }

  function clear() { setD(""); setC(""); setN("1"); setResult(null); setLastResult(null); }

  let tipText = "";
  let alert: { tone: "warning" | "destructive"; text: string } | undefined;
  if (result) {
    if (result.cc <= 110) tipText = "Motor pequeno, ótimo para economia. Foque em leveza e torque baixo.";
    else if (result.cc <= 165) tipText = "Cilindrada popular brasileira. Excelente para arrancada. +5–15% traz ganhos reais sem comprometer confiabilidade.";
    else if (result.cc <= 220) tipText = "Motor intermediário com bom potencial. Pode-se explorar variações maiores de comando e carburador.";
    else tipText = "Motor grande para a plataforma Honda. Atenção ao reforço de biela e lubrificação.";
    if (motor && result.cc > motor.cc * 1.4) alert = { tone: "warning", text: "Aumento acima de 40% do original. Verifique compatibilidade do bloco, biela e cabeçote." };
  }

  return (
    <CalcShell title="Cilindrada" subtitle="Volume total do motor" onBack={onBack}>
      <NumberField chainKey="diametro_pistao_mm" onChainApply={setD} label="Diâmetro do Pistão (mm)" value={d} onChange={(e) => setD(e.target.value)} prefill={motor ? `${motor.d}mm` : undefined} placeholder={motor ? String(motor.d) : "Ex: 57.3"} hint="O diâmetro é a abertura do cilindro — como medir a boca do copo. O pistão precisa caber com folga mínima." />
      <NumberField chainKey="curso_mm" onChainApply={setC} label="Curso do Pistão (mm)" value={c} onChange={(e) => setC(e.target.value)} prefill={motor ? `${motor.c}mm` : undefined} placeholder={motor ? String(motor.c) : "Ex: 63.1"} hint="O curso é a distância que o pistão sobe e desce — como o braço de uma bomba d'água." />
      <NumberField advanced label="Número de Cilindros" value={n} onChange={(e) => setN(e.target.value)} min={1} max={4} placeholder="1" hint="Moto de 1 cilindro = 1. Esta calculadora é otimizada para motos monocilíndricas." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc} className="w-full"><Play className="size-4" /> Calcular</Button>
        <Button onClick={clear} variant="secondary" className="w-full"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {result && (
        <ResultCard
          title="Cilindrada Calculada"
          gauge={{ pct: clamp01(result.cc / 350), value: result.cc, unit: "cm³" }}
          meta={result.orig ? [
            { value: `${result.orig}cc`, label: "Original" },
            { value: `${result.cc}cc`, label: "Calculado", highlight: "primary" },
            { value: pctChange(result.cc, result.orig), label: "Variação", highlight: result.cc > result.orig ? "primary" : "warning" },
          ] : [
            { value: `${result.cc}cc`, label: "Volume", highlight: "primary" },
            { value: num(d).toFixed(1), label: "Ø mm" },
            { value: num(c).toFixed(1), label: "Curso mm" },
          ]}
          diagnostico={tipText}
          alert={alert}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ TAXA DE COMPRESSÃO ============
export function TaxaCalc({ onBack }: { onBack: () => void }) {
  const { motor, fuel, modal } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const cilUnit = motor ? motor.cc / motor.v : 0; // proxy não exato; recalc abaixo
  const [vCil, setVCil] = useState(motor ? String(Math.round(motor.cc)) : "");
  const [vCam, setVCam] = useState("");
  const [result, setResult] = useState<{ tc: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const u = num(vCil), c = num(vCam);
    if (!(u > 0) || !(c > 0)) return toast({ title: "⚠️ Preencha cilindrada e câmara", variant: "destructive" });
    const tc = taxaCompressao(u, c);
    setResult({ tc });
    setLastResult({ tipo: "taxa", dados: { cilindrada: u, camara: c, taxa: +tc.toFixed(2) } });
    publishMany("Taxa", { taxa_compressao: +tc.toFixed(2), cilindrada_cc: u });
  }
  function clear() { setVCil(""); setVCam(""); setResult(null); setLastResult(null); }

  let tipText = "", alert: { tone: "warning" | "destructive"; text: string } | undefined;
  if (result) {
    const t = result.tc;
    const arref = motor?.arref ?? "ar";
    const limTC = tcMaxima(fuel, arref);
    if (t < 9) tipText = "Taxa baixa — motor seguro, perde performance. Adequada para gasolina comum.";
    else if (t < 11) tipText = "Taxa moderada — bom equilíbrio entre performance e durabilidade.";
    else if (t < 13) tipText = "Taxa alta — exige Podium ou Etanol. Ganho real de potência.";
    else tipText = "Taxa muito alta — apenas Etanol/Metanol. Risco de detonação.";
    if (t > limTC) {
      const arrefLabel = arref === "ar" ? "ar" : arref === "agua" ? "água" : "óleo";
      alert = { tone: "destructive", text: `Taxa ${t.toFixed(2)} excede o máximo para ${FUEL[fuel].label} em motor a ${arrefLabel} (${limTC.toFixed(1)}:1). Risco de detonação.` };
    }
  }

  return (
    <CalcShell title="Taxa de Compressão" subtitle="Razão volume total / câmara" onBack={onBack}>
      <NumberField chainKey="cilindrada_cc" onChainApply={setVCil} label="Cilindrada Unitária (cm³)" value={vCil} onChange={(e) => setVCil(e.target.value)} prefill={motor ? `${motor.cc}cc` : undefined} placeholder="Ex: 162.7" hint="Volume varrido pelo pistão em uma subida (deslocamento do cilindro)." />
      <NumberField label="Volume da Câmara (cm³)" value={vCam} onChange={(e) => setVCam(e.target.value)} placeholder="Ex: 18.0" hint="Espaço acima do pistão no PMS (incluindo junta, assento de válvula). Medido com bureta ou líquido calibrado." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Taxa</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {result && (
        <ResultCard
          title="Taxa de Compressão"
          gauge={{ pct: clamp01(result.tc / 20), value: result.tc.toFixed(2), unit: ":1" }}
          meta={[
            { value: vCil, label: "cc Cilindro" },
            { value: vCam, label: "cc Câmara" },
            { value: `${result.tc.toFixed(2)}:1`, label: "Taxa", highlight: "primary" },
          ]}
          diagnostico={tipText}
          alert={alert}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ VMP ============
export function VmpCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [c, setC] = useState(motor ? String(motor.c) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [result, setResult] = useState<{ v: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const cv = num(c), r = num(rpm);
    if (!(cv > 0) || !(r > 0)) return toast({ title: "⚠️ Preencha curso e RPM", variant: "destructive" });
    const v = vmp(cv, r);
    setResult({ v });
    setLastResult({ tipo: "vmp", dados: { curso: cv, rpm: r, vmp: +v.toFixed(2) } });
    publishMany("VMP", { curso_mm: cv, rpm_pico: r });
  }
  function clear() { setC(""); setRpm(""); setResult(null); setLastResult(null); }

  let tipText = "", alert: { tone: "warning" | "destructive"; text: string } | undefined;
  if (result) {
    const v = result.v;
    if (v < 16) tipText = "VMP baixa — motor confiável e durável. Margem para subir RPM.";
    else if (v < 22) tipText = "VMP típica de rua/preparação leve. Boa durabilidade.";
    else if (v < 26) tipText = "VMP de competição. Exige acompanhamento de motor profissional.";
    else { tipText = "VMP extrema — risco de quebra de biela/anéis. Apenas com componentes forjados."; alert = { tone: "destructive", text: "Acima de 26 m/s — apenas com biela/anéis forjados e óleo de competição." }; }
  }

  return (
    <CalcShell title="VMP" subtitle="Velocidade Média do Pistão" onBack={onBack}>
      <NumberField chainKey="curso_mm" onChainApply={setC} label="Curso do Pistão (mm)" value={c} onChange={(e) => setC(e.target.value)} prefill={motor ? `${motor.c}mm` : undefined} placeholder="Ex: 63.1" />
      <NumberField chainKey="rpm_pico" onChainApply={setRpm} label="RPM" value={rpm} onChange={(e) => setRpm(e.target.value)} prefill={motor ? `${motor.rpc} rpm` : undefined} placeholder="Ex: 9000" hint="Use o RPM máximo de uso. Quanto maior, maior o estresse mecânico." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular VMP</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {result && (
        <ResultCard
          title="VMP Calculada"
          gauge={{ pct: clamp01(result.v / 30), value: fmt(result.v, 1), unit: "m/s", color: result.v > 24 ? "destructive" : result.v > 20 ? "warning" : "primary" }}
          meta={[
            { value: c, label: "Curso mm" },
            { value: rpm, label: "RPM" },
            { value: fmt(result.v, 1), label: "m/s", highlight: "primary" },
          ]}
          diagnostico={tipText}
          alert={alert}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

// ============ R/L Biela ============
export function RlCalc({ onBack }: { onBack: () => void }) {
  const { motor } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [c, setC] = useState(motor ? String(motor.c) : "");
  const [b, setB] = useState(motor ? String(motor.b) : "");
  const [result, setResult] = useState<{ rl: number } | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const cv = num(c), bv = num(b);
    if (!(cv > 0) || !(bv > 0)) return toast({ title: "⚠️ Preencha curso e biela", variant: "destructive" });
    const rl = relacaoRL(cv, bv);
    setResult({ rl });
    setLastResult({ tipo: "rl", dados: { curso: cv, biela: bv, rl: +rl.toFixed(3) } });
    publishMany("R/L", { curso_mm: cv, biela_mm: bv });
  }
  function clear() { setC(""); setB(""); setResult(null); setLastResult(null); }

  let tipText = "";
  if (result) {
    const r = result.rl;
    if (r > 0.32) tipText = "R/L alta — pistão sofre mais lateralmente. Curso longo, motor pulsador, torque em baixa.";
    else if (r > 0.27) tipText = "R/L média — equilíbrio entre torque e giro. Faixa típica de motos populares.";
    else tipText = "R/L baixa — biela longa. Motor solto, gira mais fácil, ideal para alta rotação.";
  }

  return (
    <CalcShell title="R/L da Biela" subtitle="Relação raio manivela ÷ biela" onBack={onBack}>
      <NumberField chainKey="curso_mm" onChainApply={setC} label="Curso (mm)" value={c} onChange={(e) => setC(e.target.value)} prefill={motor ? `${motor.c}mm` : undefined} placeholder="Ex: 63.1" />
      <NumberField chainKey="biela_mm" onChainApply={setB} label="Comprimento da Biela (mm)" value={b} onChange={(e) => setB(e.target.value)} prefill={motor ? `${motor.b}mm` : undefined} placeholder="Ex: 104.5" hint="Distância entre centros do olho maior (virabrequim) e olho menor (pistão) da biela." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular R/L</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {result && (
        <ResultCard
          title="Relação R/L"
          gauge={{ pct: clamp01(result.rl / 0.4), value: result.rl.toFixed(3), unit: "R/L" }}
          meta={[
            { value: c, label: "Curso mm" },
            { value: b, label: "Biela mm" },
            { value: result.rl.toFixed(3), label: "R/L", highlight: "primary" },
          ]}
          diagnostico={tipText}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}
