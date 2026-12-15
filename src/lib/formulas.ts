// Fórmulas puras de preparação de motor — todas auditadas.
// Sem efeitos colaterais; fáceis de testar.

import { FUEL, MODAL, evAjustada, type FuelKey, type ModalKey, type Arref } from "@/lib/data/honda";

const PI = Math.PI;

// ────────── Cilindrada ──────────
// V = π × (d/2)² × c × n  [mm³]  →  /1000 = cm³
export function cilindrada(diametroMm: number, cursoMm: number, cilindros = 1) {
  if (!(diametroMm > 0) || !(cursoMm > 0) || !(cilindros > 0)) return NaN;
  return (PI * Math.pow(diametroMm / 2, 2) * cursoMm * cilindros) / 1000;
}

// ────────── Taxa de compressão ──────────
export function taxaCompressao(volumeUnitarioCc: number, volumeCamaraCc: number) {
  if (!(volumeUnitarioCc > 0) || !(volumeCamaraCc > 0)) return NaN;
  return (volumeUnitarioCc + volumeCamaraCc) / volumeCamaraCc;
}
export function volumeCamaraParaTaxa(volumeUnitarioCc: number, taxaAlvo: number) {
  if (!(volumeUnitarioCc > 0) || !(taxaAlvo > 1)) return NaN;
  return volumeUnitarioCc / (taxaAlvo - 1);
}

// ────────── VMP ──────────
// VMP = 2 × curso(m) × RPM / 60  [m/s]
export function vmp(cursoMm: number, rpm: number) {
  if (!(cursoMm > 0) || !(rpm > 0)) return NaN;
  return (2 * (cursoMm / 1000) * rpm) / 60;
}

// ────────── R/L ──────────
export function relacaoRL(cursoMm: number, bielaMm: number) {
  if (!(cursoMm > 0) || !(bielaMm > 0)) return NaN;
  return (cursoMm / 2) / bielaMm;
}

// ────────── Velocidade pela transmissão ──────────
// vel(km/h) = (RPM × π × Ø_pneu_mm × 60) / (fp × rm × C/P × 1.000.000)
export function velocidadeKmh(params: {
  rpm: number; diaPneuMm: number; fp: number; rm: number; coroa: number; pinhao: number;
}) {
  const { rpm, diaPneuMm, fp, rm, coroa, pinhao } = params;
  if (!(rpm > 0) || !(diaPneuMm > 0) || !(fp > 0) || !(rm > 0) || !(coroa > 0) || !(pinhao > 0)) return NaN;
  const cp = coroa / pinhao;
  // Ø em metros: diaPneuMm/1000 ; circ = π·Ø ; rpm motor → rpm roda = rpm/(fp·rm·cp)
  // vel m/s = (rpm/(fp·rm·cp)/60) × π × (Ø/1000)
  // vel km/h = vel m/s × 3.6
  return (rpm / (fp * rm * cp)) / 60 * PI * (diaPneuMm / 1000) * 3.6;
}

// ────────── Carburador / TBI — Ø do venturi ──────────
// Fórmula clássica racing: d_mm = K × √(cc × RPM / 1000)
// K ≈ 0.65 (rua), 0.80 (arrancada), 0.90 (competição extrema)
export function diametroVenturiMm(cilindradaCc: number, rpm: number, modal: ModalKey) {
  if (!(cilindradaCc > 0) || !(rpm > 0) || !MODAL[modal]) return NaN;
  const k = MODAL[modal].k_carb;
  return k * Math.sqrt((cilindradaCc * rpm) / 1000);
}

// ────────── Dutos ──────────
// duto ≈ 0.85 × Ø válvula admissão
export function diametroDutoMm(diaValvulaAdm: number) {
  return diaValvulaAdm > 0 ? diaValvulaAdm * 0.85 : NaN;
}

// ────────── Válvulas ──────────
// 2V:  adm ≈ 0.50 (rua) / 0.52 (comp) × Ø cilindro
// 4V:  adm ≈ 0.36 (rua) / 0.38 (comp) × Ø cilindro (cada)
// esc ≈ 0.85 × adm
export function valvulasIdeais(diaCilindroMm: number, perfil: "rua" | "comp" = "rua", valv: 2 | 4 = 2) {
  let fator: number;
  if (valv === 4) fator = perfil === "comp" ? 0.38 : 0.36;
  else fator = perfil === "comp" ? 0.52 : 0.50;
  const adm = diaCilindroMm * fator;
  const esc = adm * 0.85;
  return { adm, esc };
}

// ────────── Bicos injetores ──────────
// vazão_total (cc/min) = (CV × 0.7355 × BSFC / dens) × 1000/60 × 1000
// vazão por bico = total / (n × duty) × √(3/pressão)
export function bicosVazaoCcMin(potCv: number, fuel: FuelKey, nBicos = 1, duty = 0.85, pressaoBar = 3) {
  const f = FUEL[fuel];
  if (!f || !(potCv > 0) || !(nBicos > 0) || !(duty > 0) || duty > 1 || !(pressaoBar > 0)) return NaN;
  // BSFC efetiva — motos pequenas modernas operam ~0.42 kg/kWh
  const bsfcEf = f.bsfc * 0.85;
  const pwKw = potCv * 0.7355;
  const kgh = pwKw * bsfcEf;
  const lh = kgh / f.densidade;
  const ccMinTotal = (lh * 1000) / 60;
  const fatorPressao = Math.sqrt(3 / pressaoBar);
  return (ccMinTotal / (nBicos * duty)) * fatorPressao;
}

// ────────── Potência estimada (PMEF / BMEP) ──────────
// 4T: P (kW) = BMEP(bar) × V(L) × RPM / 1200  →  CV = kW / 0.7355
// BMEP base ajustado para refletir motos brasileiras 1cil
export function potenciaEstimadaCv(params: {
  cilindradaCc: number; rpm: number; modal: ModalKey; fuel: FuelKey; taxa: number;
  valv?: 2 | 4; arref?: Arref;
}) {
  const { cilindradaCc, rpm, modal, fuel, taxa, valv = 2, arref = "ar" } = params;
  const f = FUEL[fuel];
  if (!f || !MODAL[modal] || !(cilindradaCc > 0) || !(rpm > 0) || !(taxa > 0)) return NaN;
  const ev = evAjustada(modal, valv, arref);
  // BMEP base por modalidade (bar)
  const bmepBase = modal === "rua" ? 11.5 : modal === "arrancada" ? 13.5 : 15.0;
  const fuelFactor = 1 + (f.oct - 87) * 0.0030;
  const taxaFactor = 1 + Math.min(0.15, Math.max(-0.05, (taxa - 9.5) * 0.025));
  const bmep = bmepBase * ev * fuelFactor * taxaFactor;
  const litros = cilindradaCc / 1000;
  const pwKw = (bmep * litros * rpm) / 1200;
  return pwKw / 0.7355;
}

// ────────── Escape — 4T mono (SuperFlow / Bell) ──────────
// L_polegadas = (850 × ED°) / RPM   →  L_mm = L_pol × 25.4
// ED ≈ duração efetiva em graus (180° + abertura escape ≈ 250°)
// Ø_mm (Bell, simplificado p/ mono) = 2.1 × √cc — o RPM afeta o comprimento, não o Ø
export function escape(cilindradaCc: number, rpmPico: number, edDeg = 250) {
  if (!(cilindradaCc > 0) || !(rpmPico > 0) || !(edDeg > 0)) return { diaMm: NaN, lIdealMm: NaN, lMinMm: NaN, lMaxMm: NaN };
  const lPolegadas = (850 * edDeg) / rpmPico;
  const lIdeal = lPolegadas * 25.4;
  const dia = 2.1 * Math.sqrt(cilindradaCc);
  return {
    diaMm: dia,
    lIdealMm: lIdeal,
    lMinMm: lIdeal * 0.92,
    lMaxMm: lIdeal * 1.08,
  };
}

// ────────── Peso / Potência ──────────
export function pesoPotencia(pesoKg: number, potCv: number) {
  if (!(pesoKg > 0) || !(potCv > 0)) return NaN;
  return pesoKg / potCv;
}

// ────────── COMANDO DE VÁLVULAS ──────────
// Duração adm = AOA + 180 + AFA ; Duração esc = AOE + 180 + AFE
// LSA (graus de cames) = ((Dur_adm + Dur_esc)/2 + AOE − AFA) / 2
// Overlap = AOA + AFE
export function comando(aoa: number, afa: number, aoe: number, afe: number) {
  const duracaoAdm = aoa + afa + 180;
  const duracaoEsc = aoe + afe + 180;
  // LSA correto: ângulo entre os centros dos lobos (em graus de cames)
  const centroAdm = (duracaoAdm / 2) - aoa;        // pos do centro adm depois do PMS
  const centroEsc = (duracaoEsc / 2) - afe;        // pos do centro esc antes do PMS
  const lsa = (centroAdm + centroEsc) / 2;
  const overlap = aoa + afe;
  let perfil = "Original/Rua";
  if (overlap < 30) perfil = "Original/Econômico";
  else if (overlap < 55) perfil = "Esportivo Rua";
  else if (overlap < 80) perfil = "Preparação";
  else perfil = "Competição (idle ruim)";
  return { lsa, overlap, duracaoAdm, duracaoEsc, perfil };
}

// ────────── SQUISH ──────────
// Folga ideal: 0.6–1.0 mm (rua), 0.8–1.2 mm (alta TC)
export function squishStatus(folgaMm: number, taxa: number) {
  if (!Number.isFinite(folgaMm) || folgaMm < 0) return { status: "perigo", text: "Informe uma folga válida em mm." };
  const min = taxa > 12 ? 0.8 : 0.6;
  const max = taxa > 12 ? 1.2 : 1.0;
  if (folgaMm < min) return { status: "perigo", text: "Folga MUITO pequena — risco de batida pistão/cabeçote ao expandir." };
  if (folgaMm > max + 0.4) return { status: "ruim", text: "Folga grande — perde efeito squish (turbulência), reduz combustão." };
  if (folgaMm > max) return { status: "atencao", text: "Folga acima do ideal — perde alguma turbulência." };
  return { status: "ok", text: `Folga ${folgaMm.toFixed(2)}mm dentro da janela ideal (${min}–${max}mm).` };
}

// ────────── AFR ALVO ──────────
// devolve AFR alvo em carga máxima (mais rico que stoich)
export function afrAlvo(fuel: FuelKey, modal: ModalKey) {
  if (!FUEL[fuel] || !MODAL[modal]) return { stoich: NaN, alvo: NaN };
  const stoich = FUEL[fuel].afr_alvo;
  const fator = modal === "rua" ? 0.97 : modal === "arrancada" ? 0.88 : 0.85;
  return { stoich, alvo: stoich * fator };
}

// ────────── AVANÇO DE IGNIÇÃO ──────────
// avanço base + correção por taxa e RPM
export function avancoIgnicao(fuel: FuelKey, taxa: number, rpm: number) {
  const f = FUEL[fuel];
  if (!f || !(taxa > 0) || !(rpm > 0)) return NaN;
  const corrTC = -(taxa - 10) * f.fator_ig;            // mais TC → menos avanço
  const corrRPM = ((rpm - 6000) / 1000) * 1.0;         // +1°/1000rpm acima de 6k
  const total = f.base_ig + corrTC + corrRPM;
  return Math.max(8, Math.min(42, total));
}

// ────────── Helpers ──────────
export function pctChange(novo: number, original: number): string {
  if (!original || !Number.isFinite(novo) || !Number.isFinite(original)) return "—";
  const d = ((novo - original) / original) * 100;
  return (d >= 0 ? "+" : "") + d.toFixed(1) + "%";
}
export function clamp01(n: number) { return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0; }
export function fmt(n: number, dig = 2) { return Number.isFinite(n) ? n.toFixed(dig) : "—"; }
