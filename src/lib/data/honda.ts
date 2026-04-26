// Banco de motores Honda + Yamaha (Brasil) — dados de fábrica
// d=Ø pistão (mm), c=curso (mm), cc=cilindrada, tc=taxa compressão,
// b=biela (mm), cv=potência (CV), rpc=RPM pico, tq=torque (kgf.m), rtq=RPM torque,
// al=alimentação, m=marchas, fp=relação primária, cb=relações de cada marcha,
// co=coroa, pi=pinhão, v=válvulas, arref=arrefecimento, marca

export type Arref = "ar" | "agua" | "oleo";
export type Marca = "Honda" | "Yamaha";

export type MotorData = {
  marca: Marca;
  v: 2 | 4;
  arref: Arref;
  d: number;
  c: number;
  cc: number;
  tc: number;
  b: number;
  cv: number;
  rpc: number;
  tq: number;
  rtq: number;
  al: string;
  m: number;
  fp: number;
  cb: Record<string, number>;
  co: number;
  pi: number;
  grupo: "2v" | "4v";
};

export const HONDA: Record<string, MotorData> = {
  // ───── Honda 2V ─────
  "CG 125":         { marca:"Honda", arref:"ar",   v:2, d:52.4, c:57.84, cc:124.7, tc:9.2,  b:96,    cv:11.6, rpc:8250, tq:1.06, rtq:6000, al:"Carburador",     m:5, fp:3.090, cb:{1:2.769,2:1.882,3:1.392,4:1.130,5:0.961}, co:40, pi:15, grupo:"2v" },
  "CG 150 Titan":   { marca:"Honda", arref:"ar",   v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 150 Fan":     { marca:"Honda", arref:"ar",   v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Start":   { marca:"Honda", arref:"ar",   v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Fan":     { marca:"Honda", arref:"ar",   v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Titan":   { marca:"Honda", arref:"ar",   v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "NXR Bros 125":   { marca:"Honda", arref:"ar",   v:2, d:52.4, c:57.84, cc:124.7, tc:9.2,  b:96,    cv:11.6, rpc:8250, tq:1.06, rtq:6000, al:"Carburador",     m:5, fp:3.090, cb:{1:2.769,2:1.882,3:1.392,4:1.130,5:0.961}, co:40, pi:13, grupo:"2v" },
  "NXR Bros 150":   { marca:"Honda", arref:"ar",   v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:13, grupo:"2v" },
  "NXR Bros 160":   { marca:"Honda", arref:"ar",   v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.9, rpc:8000, tq:1.40, rtq:7000, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:13, grupo:"2v" },
  "Biz 100":        { marca:"Honda", arref:"ar",   v:2, d:50.0, c:49.5,  cc:97.1,  tc:9.0,  b:88,    cv:7.0,  rpc:7000, tq:0.80, rtq:5000, al:"Carburador",     m:4, fp:3.722, cb:{1:3.333,2:1.800,3:1.240,4:0.962}, co:40, pi:14, grupo:"2v" },
  "Biz 110i":       { marca:"Honda", arref:"ar",   v:2, d:50.0, c:55.6,  cc:109.1, tc:9.3,  b:96,    cv:8.33, rpc:7250, tq:0.89, rtq:5500, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.333,2:1.666,3:1.130,4:0.851}, co:40, pi:14, grupo:"2v" },
  "Biz 125":        { marca:"Honda", arref:"ar",   v:2, d:52.4, c:57.9,  cc:123.9, tc:9.8,  b:96,    cv:9.53, rpc:7500, tq:1.03, rtq:6000, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.333,2:1.666,3:1.130,4:0.851}, co:40, pi:14, grupo:"2v" },
  "Pop 100":        { marca:"Honda", arref:"ar",   v:2, d:50.0, c:49.5,  cc:97.1,  tc:9.0,  b:88,    cv:6.5,  rpc:7000, tq:0.78, rtq:5000, al:"Carburador",     m:4, fp:3.722, cb:{1:3.333,2:1.800,3:1.240,4:0.962}, co:40, pi:14, grupo:"2v" },
  "Pop 110i":       { marca:"Honda", arref:"ar",   v:2, d:50.0, c:55.6,  cc:109.1, tc:9.5,  b:96,    cv:7.90, rpc:7250, tq:0.90, rtq:5000, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.142,2:1.866,3:1.391,4:1.136}, co:40, pi:14, grupo:"2v" },
  "XRE 190":        { marca:"Honda", arref:"ar",   v:2, d:61.0, c:63.1,  cc:184.4, tc:9.5,  b:104.5, cv:15.9, rpc:8000, tq:1.65, rtq:6000, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:15, grupo:"2v" },

  // ───── Honda 4V ─────
  "CBX 200 Strada": { marca:"Honda", arref:"ar",   v:4, d:63.5, c:62.2,  cc:196.9, tc:9.5,  b:110,   cv:18.0, rpc:8500, tq:1.70, rtq:7000, al:"Carburador",     m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "CBX 250 Twister":{ marca:"Honda", arref:"ar",   v:4, d:73.0, c:59.5,  cc:249.0, tc:10.5, b:116,   cv:21.5, rpc:8500, tq:2.10, rtq:7000, al:"Carburador",     m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "CB 250F Twister":{ marca:"Honda", arref:"ar",   v:4, d:71.0, c:63.0,  cc:249.5, tc:11.0, b:118,   cv:22.6, rpc:8500, tq:2.28, rtq:6500, al:"Injeção PGM-FI", m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "XRE 300":        { marca:"Honda", arref:"oleo", v:4, d:79.0, c:59.5,  cc:291.6, tc:9.0,  b:120,   cv:25.4, rpc:7500, tq:2.76, rtq:6000, al:"Injeção PGM-FI", m:5, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912}, co:40, pi:14, grupo:"4v" },
  "CB 300R":        { marca:"Honda", arref:"oleo", v:4, d:76.0, c:63.0,  cc:286.0, tc:10.7, b:120,   cv:25.4, rpc:7500, tq:2.74, rtq:6000, al:"Injeção PGM-FI", m:5, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912}, co:40, pi:14, grupo:"4v" },
  "CB 500F":        { marca:"Honda", arref:"agua", v:4, d:67.0, c:66.8,  cc:471.0, tc:10.7, b:115,   cv:50.0, rpc:8600, tq:4.36, rtq:6500, al:"Injeção PGM-FI", m:6, fp:2.029, cb:{1:2.733,2:1.857,3:1.473,4:1.217,5:1.058,6:0.939}, co:41, pi:15, grupo:"4v" },

  // ───── Yamaha 2V ─────
  "Factor 125":     { marca:"Yamaha", arref:"ar",   v:2, d:54.0, c:54.0,  cc:123.7, tc:9.5,  b:96,    cv:11.0, rpc:7500, tq:1.04, rtq:6000, al:"Injeção",        m:5, fp:3.409, cb:{1:2.833,2:1.875,3:1.368,4:1.043,5:0.870}, co:42, pi:14, grupo:"2v" },
  "Factor 150":     { marca:"Yamaha", arref:"ar",   v:2, d:57.4, c:57.9,  cc:149.0, tc:9.5,  b:96,    cv:12.7, rpc:7500, tq:1.36, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.409, cb:{1:2.833,2:1.875,3:1.368,4:1.043,5:0.870}, co:42, pi:14, grupo:"2v" },
  "YBR 125":        { marca:"Yamaha", arref:"ar",   v:2, d:54.0, c:54.0,  cc:123.7, tc:9.5,  b:96,    cv:11.0, rpc:7500, tq:1.04, rtq:6000, al:"Carburador",     m:5, fp:3.409, cb:{1:2.833,2:1.875,3:1.368,4:1.043,5:0.870}, co:42, pi:14, grupo:"2v" },
  "Crosser 150":    { marca:"Yamaha", arref:"ar",   v:2, d:57.4, c:57.9,  cc:149.0, tc:9.5,  b:96,    cv:12.4, rpc:7500, tq:1.34, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.409, cb:{1:2.833,2:1.875,3:1.368,4:1.043,5:0.870}, co:50, pi:14, grupo:"2v" },

  // ───── Yamaha 4V ─────
  "Fazer 150":      { marca:"Yamaha", arref:"ar",   v:4, d:57.4, c:57.9,  cc:149.0, tc:11.0, b:96,    cv:12.6, rpc:7500, tq:1.36, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.409, cb:{1:2.833,2:1.875,3:1.368,4:1.043,5:0.870}, co:48, pi:14, grupo:"4v" },
  "Fazer 250":      { marca:"Yamaha", arref:"ar",   v:4, d:74.0, c:58.0,  cc:249.0, tc:9.8,  b:108,   cv:21.0, rpc:7500, tq:2.06, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.090, cb:{1:2.733,2:1.733,3:1.313,4:1.045,5:0.875}, co:45, pi:14, grupo:"4v" },
  "Lander 250":     { marca:"Yamaha", arref:"ar",   v:4, d:74.0, c:58.0,  cc:249.0, tc:9.8,  b:108,   cv:21.0, rpc:7500, tq:2.06, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.090, cb:{1:2.733,2:1.733,3:1.313,4:1.045,5:0.875}, co:45, pi:14, grupo:"4v" },
  "MT-03":          { marca:"Yamaha", arref:"agua", v:4, d:68.0, c:44.1,  cc:321.0, tc:11.2, b:101,   cv:42.0, rpc:10750,tq:3.0,  rtq:9000, al:"Injeção FI",     m:6, fp:2.115, cb:{1:2.667,2:2.000,3:1.619,4:1.381,5:1.190,6:1.037}, co:42, pi:14, grupo:"4v" },
  "MT-07":          { marca:"Yamaha", arref:"agua", v:4, d:80.0, c:68.6,  cc:689.0, tc:11.5, b:108,   cv:73.4, rpc:9000, tq:6.83, rtq:6500, al:"Injeção FI",     m:6, fp:1.925, cb:{1:2.846,2:2.125,3:1.632,4:1.300,5:1.091,6:0.964}, co:43, pi:16, grupo:"4v" },
  "XTZ 250 Lander": { marca:"Yamaha", arref:"ar",   v:4, d:74.0, c:58.0,  cc:249.0, tc:9.8,  b:108,   cv:21.0, rpc:7500, tq:2.06, rtq:6000, al:"Injeção Blueflex",m:5,fp:3.090, cb:{1:2.733,2:1.733,3:1.313,4:1.045,5:0.875}, co:45, pi:14, grupo:"4v" },
};

export const MODELOS_2V = Object.entries(HONDA).filter(([, m]) => m.grupo === "2v").map(([k]) => k);
export const MODELOS_4V = Object.entries(HONDA).filter(([, m]) => m.grupo === "4v").map(([k]) => k);

export const MODELOS_HONDA = Object.entries(HONDA).filter(([, m]) => m.marca === "Honda").map(([k]) => k);
export const MODELOS_YAMAHA = Object.entries(HONDA).filter(([, m]) => m.marca === "Yamaha").map(([k]) => k);

// Pneus traseiros — Ø externo (mm)
export type Pneu = { mm: number; label: string };
export const PNEUS: Record<string, Pneu> = {
  "2.50-18":   { mm: 18 * 25.4 + 2 * (2.50 * 25.4),  label: "2.50-18 (aro 18)" },
  "2.75-18":   { mm: 18 * 25.4 + 2 * (2.75 * 25.4),  label: "2.75-18 (aro 18)" },
  "90/90-18":  { mm: 18 * 25.4 + 2 * (90 * 0.90),    label: "90/90-18 (aro 18)" },
  "90/90-17":  { mm: 17 * 25.4 + 2 * (90 * 0.90),    label: "90/90-17 (aro 17)" },
  "100/80-17": { mm: 17 * 25.4 + 2 * (100 * 0.80),   label: "100/80-17 (aro 17)" },
  "110/80-17": { mm: 17 * 25.4 + 2 * (110 * 0.80),   label: "110/80-17 (aro 17)" },
  "140/70-17": { mm: 17 * 25.4 + 2 * (140 * 0.70),   label: "140/70-17 (aro 17)" },
  "150/70-17": { mm: 17 * 25.4 + 2 * (150 * 0.70),   label: "150/70-17 (aro 17)" },
  manual:      { mm: 0, label: "Inserir manualmente (mm)" },
};

// Combustíveis — valores BR (RON)
export type FuelData = {
  label: string;
  oct: number;          // RON BR
  tcmax_ar: number;     // TC máx — motor refrigerado a ar
  tcmax_agua: number;   // TC máx — motor refrigerado a água/óleo
  bsfc: number;         // kg/kWh
  fator_ig: number;
  base_ig: number;      // graus APMS
  afr_alvo: number;     // AFR estequiométrico aproximado
  densidade: number;    // kg/L
  emoji: string;
};

export const FUEL: Record<string, FuelData> = {
  gasolina:    { label: "Gasolina BR",  oct: 87,  tcmax_ar: 10.5, tcmax_agua: 11.5, bsfc: 0.50, fator_ig: 1.5, base_ig: 28, afr_alvo: 13.0, densidade: 0.745, emoji: "⛽" },
  podium:      { label: "Podium 100",   oct: 100, tcmax_ar: 12.0, tcmax_agua: 13.0, bsfc: 0.48, fator_ig: 1.2, base_ig: 28, afr_alvo: 12.8, densidade: 0.750, emoji: "🏆" },
  alcool:      { label: "Etanol BR",    oct: 105, tcmax_ar: 13.5, tcmax_agua: 15.0, bsfc: 0.70, fator_ig: 1.0, base_ig: 30, afr_alvo: 8.5,  densidade: 0.789, emoji: "🌿" },
  metanol:     { label: "Metanol",      oct: 114, tcmax_ar: 15.0, tcmax_agua: 17.0, bsfc: 0.90, fator_ig: 0.8, base_ig: 32, afr_alvo: 6.4,  densidade: 0.791, emoji: "🧪" },
  nitrometano: { label: "Nitrometano",  oct: 120, tcmax_ar: 18.0, tcmax_agua: 20.0, bsfc: 1.40, fator_ig: 0.5, base_ig: 34, afr_alvo: 1.7,  densidade: 1.137, emoji: "💥" },
};
export type FuelKey = keyof typeof FUEL;

// Modalidades de uso
export type ModalData = {
  label: string;
  etiqueta_rpm: string;
  ev: number;        // EV base (será ajustada por 2V/4V)
  k_carb: number;    // constante p/ venturi (clássica racing)
  emoji: string;
};
export const MODAL: Record<string, ModalData> = {
  rua:       { label: "Rua",       etiqueta_rpm: "RPM Máximo",  ev: 0.78, k_carb: 0.65, emoji: "🏙️" },
  arrancada: { label: "Arrancada", etiqueta_rpm: "RPM de Pico", ev: 0.92, k_carb: 0.80, emoji: "🏁" },
  bololo:    { label: "Bololo",    etiqueta_rpm: "RPM de Pico", ev: 0.98, k_carb: 0.90, emoji: "⚡" },
};
export type ModalKey = keyof typeof MODAL;

// Helpers de característica
export function evAjustada(modal: ModalKey, valv: 2 | 4, arref: Arref) {
  const base = MODAL[modal].ev;
  const fatorV = valv === 4 ? 1.06 : 1.0;
  const fatorA = arref === "agua" ? 1.04 : arref === "oleo" ? 1.02 : 1.0;
  return Math.min(1.05, base * fatorV * fatorA);
}

export function tcMaxima(fuel: FuelKey, arref: Arref) {
  return arref === "ar" ? FUEL[fuel].tcmax_ar : FUEL[fuel].tcmax_agua;
}
