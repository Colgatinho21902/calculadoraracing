// Banco de motores Honda — dados originais de fábrica
// d=diâmetro pistão (mm), c=curso (mm), cc=cilindrada, tc=taxa compressão,
// b=biela (mm), cv=potência (CV), rpc=RPM pico, tq=torque (kgf.m), rtq=RPM torque,
// al=alimentação, m=marchas, fp=relação primária, cb=relações de cada marcha,
// co=coroa (dentes), pi=pinhão (dentes), v=válvulas

export type MotorData = {
  v: 2 | 4;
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
  "CG 125":         { v:2, d:52.4, c:57.84, cc:124.7, tc:9.2,  b:96,    cv:11.6, rpc:8250, tq:1.06, rtq:6000, al:"Carburador",     m:5, fp:3.090, cb:{1:2.769,2:1.882,3:1.392,4:1.130,5:0.961}, co:40, pi:15, grupo:"2v" },
  "CG 150 Titan":   { v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 150 Fan":     { v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Start":   { v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Fan":     { v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "CG 160 Titan":   { v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.4, rpc:8000, tq:1.41, rtq:6750, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:14, grupo:"2v" },
  "NXR Bros 125":   { v:2, d:52.4, c:57.84, cc:124.7, tc:9.2,  b:96,    cv:11.6, rpc:8250, tq:1.06, rtq:6000, al:"Carburador",     m:5, fp:3.090, cb:{1:2.769,2:1.882,3:1.392,4:1.130,5:0.961}, co:40, pi:13, grupo:"2v" },
  "NXR Bros 150":   { v:2, d:57.3, c:57.8,  cc:149.2, tc:9.5,  b:96,    cv:14.3, rpc:8500, tq:1.41, rtq:7000, al:"Carburador/Inj", m:5, fp:3.088, cb:{1:3.076,2:1.882,3:1.400,4:1.130,5:0.961}, co:43, pi:13, grupo:"2v" },
  "NXR Bros 160":   { v:2, d:57.3, c:63.1,  cc:162.7, tc:9.5,  b:104.5, cv:14.9, rpc:8000, tq:1.40, rtq:7000, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:13, grupo:"2v" },
  "Biz 100":        { v:2, d:50.0, c:49.5,  cc:97.1,  tc:9.0,  b:88,    cv:7.0,  rpc:7000, tq:0.80, rtq:5000, al:"Carburador",     m:4, fp:3.722, cb:{1:3.333,2:1.800,3:1.240,4:0.962}, co:40, pi:14, grupo:"2v" },
  "Biz 110i":       { v:2, d:50.0, c:55.6,  cc:109.1, tc:9.3,  b:96,    cv:8.33, rpc:7250, tq:0.89, rtq:5500, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.333,2:1.666,3:1.130,4:0.851}, co:40, pi:14, grupo:"2v" },
  "Biz 125":        { v:2, d:52.4, c:57.9,  cc:123.9, tc:9.8,  b:96,    cv:9.53, rpc:7500, tq:1.03, rtq:6000, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.333,2:1.666,3:1.130,4:0.851}, co:40, pi:14, grupo:"2v" },
  "Pop 100":        { v:2, d:50.0, c:49.5,  cc:97.1,  tc:9.0,  b:88,    cv:6.5,  rpc:7000, tq:0.78, rtq:5000, al:"Carburador",     m:4, fp:3.722, cb:{1:3.333,2:1.800,3:1.240,4:0.962}, co:40, pi:14, grupo:"2v" },
  "Pop 110i":       { v:2, d:50.0, c:55.6,  cc:109.1, tc:9.5,  b:96,    cv:7.90, rpc:7250, tq:0.90, rtq:5000, al:"Injeção PGM-FI", m:4, fp:3.333, cb:{1:3.142,2:1.866,3:1.391,4:1.136}, co:40, pi:14, grupo:"2v" },
  "XRE 190":        { v:2, d:61.0, c:63.1,  cc:184.4, tc:9.5,  b:104.5, cv:15.9, rpc:8000, tq:1.65, rtq:6000, al:"Injeção PGM-FI", m:5, fp:2.944, cb:{1:3.076,2:1.882,3:1.409,4:1.160,5:0.961}, co:43, pi:15, grupo:"2v" },
  "CBX 200 Strada": { v:4, d:63.5, c:62.2,  cc:196.9, tc:9.5,  b:110,   cv:18.0, rpc:8500, tq:1.70, rtq:7000, al:"Carburador",     m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "CBX 250 Twister":{ v:4, d:73.0, c:59.5,  cc:249.0, tc:10.5, b:116,   cv:21.5, rpc:8500, tq:2.10, rtq:7000, al:"Carburador",     m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "CB 250F Twister":{ v:4, d:71.0, c:63.0,  cc:249.5, tc:11.0, b:118,   cv:22.6, rpc:8500, tq:2.28, rtq:6500, al:"Injeção PGM-FI", m:6, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912,6:0.769}, co:40, pi:14, grupo:"4v" },
  "XRE 300":        { v:4, d:79.0, c:59.5,  cc:291.6, tc:9.0,  b:120,   cv:25.4, rpc:7500, tq:2.76, rtq:6000, al:"Injeção PGM-FI", m:5, fp:3.090, cb:{1:3.000,2:1.933,3:1.444,4:1.120,5:0.912}, co:40, pi:14, grupo:"4v" },
};

export const MODELOS_2V = Object.entries(HONDA).filter(([, m]) => m.grupo === "2v").map(([k]) => k);
export const MODELOS_4V = Object.entries(HONDA).filter(([, m]) => m.grupo === "4v").map(([k]) => k);

// Pneus traseiros — diâmetro externo em mm
export type Pneu = { mm: number; label: string };
export const PNEUS: Record<string, Pneu> = {
  "2.50-18":   { mm: 18 * 25.4 + 2 * (2.50 * 25.4),  label: "2.50-18 (aro 18)" },
  "2.75-18":   { mm: 18 * 25.4 + 2 * (2.75 * 25.4),  label: "2.75-18 (aro 18)" },
  "90/90-18":  { mm: 18 * 25.4 + 2 * (90 * 0.90),    label: "90/90-18 (aro 18)" },
  "90/90-17":  { mm: 17 * 25.4 + 2 * (90 * 0.90),    label: "90/90-17 (aro 17)" },
  "100/80-17": { mm: 17 * 25.4 + 2 * (100 * 0.80),   label: "100/80-17 (aro 17)" },
  "110/80-17": { mm: 17 * 25.4 + 2 * (110 * 0.80),   label: "110/80-17 (aro 17)" },
  manual:      { mm: 0, label: "Inserir manualmente (mm)" },
};

// Combustíveis e suas propriedades de preparação
export type FuelData = {
  label: string;
  oct: number;
  tcmax_rua: number;
  tcmax_comp: number;
  bsfc: number;     // brake specific fuel consumption (kg/kWh aprox)
  fator_ig: number; // fator de avanço de ignição
  base_ig: number;  // avanço base em graus
  emoji: string;
};

export const FUEL: Record<string, FuelData> = {
  gasolina:    { label: "Gasolina",    oct: 87,  tcmax_rua: 10.0, tcmax_comp: 11.0, bsfc: 0.50, fator_ig: 1.5, base_ig: 28, emoji: "⛽" },
  podium:      { label: "Podium",      oct: 95,  tcmax_rua: 12.0, tcmax_comp: 13.0, bsfc: 0.48, fator_ig: 1.2, base_ig: 28, emoji: "🏆" },
  alcool:      { label: "Álcool",      oct: 100, tcmax_rua: 13.0, tcmax_comp: 15.0, bsfc: 0.70, fator_ig: 1.0, base_ig: 30, emoji: "🌿" },
  metanol:     { label: "Metanol",     oct: 114, tcmax_rua: 15.0, tcmax_comp: 17.0, bsfc: 0.90, fator_ig: 0.8, base_ig: 32, emoji: "🧪" },
  nitrometano: { label: "Nitrometano", oct: 120, tcmax_rua: 18.0, tcmax_comp: 20.0, bsfc: 1.40, fator_ig: 0.5, base_ig: 34, emoji: "💥" },
};

export type FuelKey = keyof typeof FUEL;

// Modalidades de uso
export type ModalData = {
  label: string;
  etiqueta_rpm: string;
  ev: number;       // eficiência volumétrica
  k_carb: number;   // constante para cálculo de venturi
  emoji: string;
};

export const MODAL: Record<string, ModalData> = {
  rua:       { label: "Rua",       etiqueta_rpm: "RPM Máximo",  ev: 0.75, k_carb: 2500, emoji: "🏙️" },
  arrancada: { label: "Arrancada", etiqueta_rpm: "RPM de Pico", ev: 0.85, k_carb: 2200, emoji: "🏁" },
  bololo:    { label: "Bololo",    etiqueta_rpm: "RPM de Pico", ev: 0.90, k_carb: 2000, emoji: "⚡" },
};

export type ModalKey = keyof typeof MODAL;
