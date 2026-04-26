// Fórmulas puras de preparação de motor.
// Tudo aqui é determinístico — sem efeitos colaterais, fácil de testar.

import { FUEL, MODAL, type FuelKey, type ModalKey } from "@/lib/data/honda";

const PI = Math.PI;

// ────────── Cilindrada ──────────
// V = π × (d/2)² × c × n / 1000  [cm³]
export function cilindrada(diametroMm: number, cursoMm: number, cilindros = 1) {
  return (PI * Math.pow(diametroMm / 2, 2) * cursoMm * cilindros) / 1000;
}

// ────────── Taxa de compressão ──────────
// TC = (V_swept + V_camara) / V_camara
export function taxaCompressao(volumeUnitarioCc: number, volumeCamaraCc: number) {
  if (volumeCamaraCc <= 0) return 0;
  return (volumeUnitarioCc + volumeCamaraCc) / volumeCamaraCc;
}

// Volume da câmara para atingir taxa alvo, dado cilindrada unitária
export function volumeCamaraParaTaxa(volumeUnitarioCc: number, taxaAlvo: number) {
  if (taxaAlvo <= 1) return 0;
  return volumeUnitarioCc / (taxaAlvo - 1);
}

// ────────── VMP — Velocidade Média do Pistão ──────────
// VMP = 2 × curso(m) × RPM / 60   [m/s]
export function vmp(cursoMm: number, rpm: number) {
  return (2 * (cursoMm / 1000) * rpm) / 60;
}

// ────────── Relação R/L (raio da manivela / comprimento da biela) ──────────
export function relacaoRL(cursoMm: number, bielaMm: number) {
  if (bielaMm <= 0) return 0;
  return (cursoMm / 2) / bielaMm;
}

// ────────── Velocidade pela transmissão ──────────
// vel = (RPM × π × Ø_pneu_mm) / (fp × rm × (coroa/pinhão) × 60000)  [km/h]
export function velocidadeKmh(params: {
  rpm: number;
  diaPneuMm: number;
  fp: number;     // relação primária
  rm: number;     // relação da marcha selecionada
  coroa: number;
  pinhao: number;
}) {
  const { rpm, diaPneuMm, fp, rm, coroa, pinhao } = params;
  if (!fp || !rm || !pinhao) return 0;
  const f3 = coroa / pinhao;
  return (rpm * PI * diaPneuMm) / (fp * rm * f3 * 60000);
}

// ────────── Carburador / TBI — diâmetro do venturi ──────────
// d_carb = K × √(cilindrada × RPM / 1000) / RPM  ≈  K × √(cc/RPM)
// Usamos a forma clássica: d = K * sqrt(cc * rpm) / 1000
export function diametroVenturiMm(cilindradaCc: number, rpm: number, modal: ModalKey) {
  const k = MODAL[modal].k_carb;
  // fórmula racing comum: d = 0.8 * sqrt(cc * rpm / 1000)
  // adaptamos com K por modalidade
  const base = Math.sqrt((cilindradaCc * rpm) / 1000);
  return (base * k) / 3000;
}

// ────────── Dutos de admissão ──────────
// Diâmetro recomendado do duto = ~ 0.85 × diâmetro da válvula de admissão
export function diametroDutoMm(diaValvulaAdm: number) {
  return diaValvulaAdm * 0.85;
}

// ────────── Válvulas — diâmetro ideal admissão/escape ──────────
// Adm ≈ 0.50 × diâmetro do cilindro (carburador)
// Adm ≈ 0.52 × diâmetro do cilindro (injeção de alta perf.)
// Esc ≈ 0.85 × diâmetro adm
export function valvulasIdeais(diaCilindroMm: number, perfil: "rua" | "comp" = "rua") {
  const fator = perfil === "comp" ? 0.52 : 0.50;
  const adm = diaCilindroMm * fator;
  const esc = adm * 0.85;
  return { adm, esc };
}

// ────────── Bicos injetores — vazão necessária (cc/min) ──────────
// vazão = (CV × BSFC × 10.5) / (n_bicos × duty)   [cc/min, simplificada]
export function bicosVazaoCcMin(potCv: number, fuel: FuelKey, nBicos = 1, duty = 0.85) {
  const bsfc = FUEL[fuel].bsfc;
  // potência em kW
  const pwKw = potCv * 0.7355;
  // consumo em kg/h
  const kgh = pwKw * bsfc;
  // densidade aproximada por combustível (kg/L)
  const dens: Record<FuelKey, number> = {
    gasolina: 0.745, podium: 0.750, alcool: 0.789, metanol: 0.791, nitrometano: 1.137,
  };
  const lh = kgh / dens[fuel];
  const ccMinTotal = (lh * 1000) / 60;
  return ccMinTotal / (nBicos * duty);
}

// ────────── Potência estimada ──────────
// Estimativa simplificada baseada em cilindrada × RPM × EV × densidade de ar
// Pot (CV) = (cc × RPM × EV × k_fuel) / 5252  com fatores empíricos
export function potenciaEstimadaCv(params: {
  cilindradaCc: number;
  rpm: number;
  modal: ModalKey;
  fuel: FuelKey;
  taxa: number;
}) {
  const { cilindradaCc, rpm, modal, fuel, taxa } = params;
  const ev = MODAL[modal].ev;
  const f = FUEL[fuel];
  // fator de combustível baseado em octanagem normalizada
  const fuelFactor = 1 + (f.oct - 87) * 0.0035;
  // fator de taxa (cada ponto extra ≈ 3%)
  const taxaFactor = 1 + Math.max(0, taxa - 9.5) * 0.03;
  // base empírica: ~ cc × rpm × ev / 380000 dá CV razoável p/ Honda monocilíndrica
  const base = (cilindradaCc * rpm * ev) / 380000;
  return base * fuelFactor * taxaFactor;
}

// ────────── Escape — diâmetro primário e comprimento ──────────
// Diâmetro primário (mm) ≈ 2.1 × √(cc / 25)
// Comprimento (mm) ≈ (850 × 1000) / (RPM_pico / 2)  (aprox. 4T mono)
export function escape(cilindradaCc: number, rpmPico: number) {
  const diaMm = 2.1 * Math.sqrt(cilindradaCc / 25);
  // Lmin/Lmax recomendados (faixa de 10%)
  const Lr = (850 * 1000) / (rpmPico / 2) / 25; // ajuste empírico em mm
  return {
    diaMm,
    lIdealMm: Lr,
    lMinMm: Lr * 0.9,
    lMaxMm: Lr * 1.1,
  };
}

// ────────── Peso / Potência ──────────
export function pesoPotencia(pesoKg: number, potCv: number) {
  if (potCv <= 0) return 0;
  return pesoKg / potCv;
}

// ────────── Helpers ──────────
export function pctChange(novo: number, original: number): string {
  if (!original) return "—";
  const d = ((novo - original) / original) * 100;
  return (d >= 0 ? "+" : "") + d.toFixed(1) + "%";
}

export function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

export function fmt(n: number, dig = 2) {
  return Number.isFinite(n) ? n.toFixed(dig) : "—";
}
