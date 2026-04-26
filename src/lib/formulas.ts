// Fórmulas puras de preparação de motor — todas auditadas.
// Sem efeitos colaterais; fáceis de testar.

import { FUEL, MODAL, evAjustada, type FuelKey, type ModalKey, type Arref } from "@/lib/data/honda";

const PI = Math.PI;

// ────────── Cilindrada ──────────
// V = π × (d/2)² × c × n  [mm³]  →  /1000 = cm³
export function cilindrada(diametroMm: number, cursoMm: number, cilindros = 1) {
  return (PI * Math.pow(diametroMm / 2, 2) * cursoMm * cilindros) / 1000;
}

// ────────── Taxa de compressão ──────────
export function taxaCompressao(volumeUnitarioCc: number, volumeCamaraCc: number) {
  if (volumeCamaraCc <= 0) return 0;
  return (volumeUnitarioCc + volumeCamaraCc) / volumeCamaraCc;
}
export function volumeCamaraParaTaxa(volumeUnitarioCc: number, taxaAlvo: number) {
  if (taxaAlvo <= 1) return 0;
  return volumeUnitarioCc / (taxaAlvo - 1);
}

// ────────── VMP ──────────
// VMP = 2 × curso(m) × RPM / 60  [m/s]
export function vmp(cursoMm: number, rpm: number) {
  return (2 * (cursoMm / 1000) * rpm) / 60;
}

// ────────── R/L ──────────
export function relacaoRL(cursoMm: number, bielaMm: number) {
  if (bielaMm <= 0) return 0;
  return (cursoMm / 2) / bielaMm;
}

// ────────── Velocidade pela transmissão ──────────
// vel(km/h) = (RPM × π × Ø_pneu_mm × 60) / (fp × rm × C/P × 1.000.000)
export function velocidadeKmh(params: {
  rpm: number; diaPneuMm: number; fp: number; rm: number; coroa: number; pinhao: number;
}) {
  const { rpm, diaPneuMm, fp, rm, coroa, pinhao } = params;
  if (!fp || !rm || !pinhao) return 0;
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
  const k = MODAL[modal].k_carb;
  return k * Math.sqrt((cilindradaCc * rpm) / 1000);
}

// ────────── Dutos ──────────
// duto ≈ 0.85 × Ø válvula admissão
export function diametroDutoMm(diaValvulaAdm: number) {
  return diaValvulaAdm * 0.85;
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
  // BSFC efetiva — motos pequenas modernas operam ~0.42 kg/kWh
  const bsfcEf = f.bsfc * 0.85;
  const pwKw = potCv * 0.7355;
  const kgh = pwKw * bsfcEf;
  const lh = kgh / f.densidade;
  const ccMinTotal = (lh * 1000) / 60;
  const fatorPressao = Math.sqrt(3 / Math.max(1, pressaoBar));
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
  const ev = evAjustada(modal, valv, arref);
  // BMEP base por modalidade (bar)
  const bmepBase = modal === "rua" ? 11.5 : modal === "arrancada" ? 13.5 : 15.0;
  const fuelFactor = 1 + (f.oct - 87) * 0.0030;
  const taxaFactor = 1 + Math.max(0, taxa - 9.5) * 0.025;
  const bmep = bmepBase * ev * fuelFactor * taxaFactor;
  const litros = cilindradaCc / 1000;
  const pwKw = (bmep * litros * rpm) / 1200;
  return pwKw / 0.7355;
}

// ────────── Escape — 4T mono ──────────
// L_primário (mm) = (V_som × ED) / (RPM × 12)   onde V_som ≈ 1700 fps gases quentes
// Forma prática brasileira: L (mm) = (850 × 1000 × ED°) / (12 × RPM × 25.4) − offset
// Usamos: L = (850 × ED) / RPM   com ED em graus de virabrequim (≈ 240-280)
// Ø (Bell): Ø(mm) = √(cc / (RPM × 0.00353)) × 2.1
export function escape(cilindradaCc: number, rpmPico: number, edDeg = 250) {
  // Comprimento do primário (4T mono) — fórmula racing prática
  const lIdeal = (850 * edDeg * 1000) / (rpmPico * 25.4 * 12);
  const dia = 2.1 * Math.sqrt(cilindradaCc / (rpmPico * 0.00353));
  return {
    diaMm: dia,
    lIdealMm: lIdeal,
    lMinMm: lIdeal * 0.92,
    lMaxMm: lIdeal * 1.08,
  };
}

// ────────── Peso / Potência ──────────
export function pesoPotencia(pesoKg: number, potCv: number) {
  if (potCv <= 0) return 0;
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
  const stoich = FUEL[fuel].afr_alvo;
  const fator = modal === "rua" ? 0.97 : modal === "arrancada" ? 0.88 : 0.85;
  return { stoich, alvo: stoich * fator };
}

// ────────── AVANÇO DE IGNIÇÃO ──────────
// avanço base + correção por taxa e RPM
export function avancoIgnicao(fuel: FuelKey, taxa: number, rpm: number) {
  const f = FUEL[fuel];
  const corrTC = -(taxa - 10) * f.fator_ig;            // mais TC → menos avanço
  const corrRPM = ((rpm - 6000) / 1000) * 1.0;         // +1°/1000rpm acima de 6k
  const total = f.base_ig + corrTC + corrRPM;
  return Math.max(8, Math.min(42, total));
}

// ────────── Helpers ──────────
export function pctChange(novo: number, original: number): string {
  if (!original) return "—";
  const d = ((novo - original) / original) * 100;
  return (d >= 0 ? "+" : "") + d.toFixed(1) + "%";
}
export function clamp01(n: number) { return Math.min(1, Math.max(0, n)); }
export function fmt(n: number, dig = 2) { return Number.isFinite(n) ? n.toFixed(dig) : "—"; }
