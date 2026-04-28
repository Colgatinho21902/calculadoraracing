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

// ────────── Pneus ──────────
// Fórmula ISO (métrica): Ø_mm = aro_pol × 25.4 + 2 × (largura_mm × perfil/100)
// Fórmula diagonal (ex 2.75-18): altura ≈ largura_pol × 25.4  (perfil ~100%)
// FATOR_CARGA: pneu sob peso da moto deforma ~3% (rolling diameter real)
export const FATOR_CARGA_PNEU = 0.97;

export type Pneu = { mm: number; label: string; aro: number; tipo: "diag" | "iso" };

function pneuISO(largura: number, perfil: number, aro: number): number {
  return aro * 25.4 + 2 * (largura * perfil / 100);
}
function pneuDiag(largura_pol: number, aro: number): number {
  // altura = largura em pol × 25.4 (perfil 100%)
  return aro * 25.4 + 2 * (largura_pol * 25.4);
}

export const PNEUS: Record<string, Pneu> = {
  // ═══════════════ DIAGONAIS (medidas em polegadas) ═══════════════
  // Aro 14
  "2.50-14":   { mm: pneuDiag(2.50, 14), label: "2.50-14 (cub/cargo)",                    aro: 14, tipo: "diag" },
  "2.75-14":   { mm: pneuDiag(2.75, 14), label: "2.75-14 (cargo/scooter)",                aro: 14, tipo: "diag" },
  "3.00-14":   { mm: pneuDiag(3.00, 14), label: "3.00-14 (cargo)",                        aro: 14, tipo: "diag" },
  // Aro 16
  "2.75-16":   { mm: pneuDiag(2.75, 16), label: "2.75-16 (clássico antigo)",              aro: 16, tipo: "diag" },
  "3.00-16":   { mm: pneuDiag(3.00, 16), label: "3.00-16 (custom traseiro)",              aro: 16, tipo: "diag" },
  "3.50-16":   { mm: pneuDiag(3.50, 16), label: "3.50-16 (custom traseiro largo)",        aro: 16, tipo: "diag" },
  "4.00-16":   { mm: pneuDiag(4.00, 16), label: "4.00-16 (Shadow/Mirage)",                aro: 16, tipo: "diag" },
  // Aro 17
  "2.25-17":   { mm: pneuDiag(2.25, 17), label: "2.25-17 (cub/cargo dianteiro)",          aro: 17, tipo: "diag" },
  "2.50-17":   { mm: pneuDiag(2.50, 17), label: "2.50-17 (CG/Pop/Biz dianteiro)",         aro: 17, tipo: "diag" },
  "2.75-17":   { mm: pneuDiag(2.75, 17), label: "2.75-17 (Biz/CG traseiro)",              aro: 17, tipo: "diag" },
  "3.00-17":   { mm: pneuDiag(3.00, 17), label: "3.00-17 (CG/Titan traseiro)",            aro: 17, tipo: "diag" },
  "3.25-17":   { mm: pneuDiag(3.25, 17), label: "3.25-17 (Bros/Titan reforçado)",         aro: 17, tipo: "diag" },
  "3.50-17":   { mm: pneuDiag(3.50, 17), label: "3.50-17 (Bros/Crosser traseiro)",        aro: 17, tipo: "diag" },
  "4.10-17":   { mm: pneuDiag(4.10, 17), label: "4.10-17 (custom trail)",                 aro: 17, tipo: "diag" },
  // Aro 18 (Kenda/Maggion/Pirelli — CG/CBX/clássicos)
  "2.50-18":   { mm: pneuDiag(2.50, 18), label: "2.50-18 (CG/CBX dianteiro — Kenda)",     aro: 18, tipo: "diag" },
  "2.75-18":   { mm: pneuDiag(2.75, 18), label: "2.75-18 (CG dianteiro/clássico)",        aro: 18, tipo: "diag" },
  "3.00-18":   { mm: pneuDiag(3.00, 18), label: "3.00-18 (CBX/clássico)",                 aro: 18, tipo: "diag" },
  "3.25-18":   { mm: pneuDiag(3.25, 18), label: "3.25-18 (clássico médio)",               aro: 18, tipo: "diag" },
  "3.50-18":   { mm: pneuDiag(3.50, 18), label: "3.50-18 (CBX 200/Strada traseiro)",      aro: 18, tipo: "diag" },
  "4.00-18":   { mm: pneuDiag(4.00, 18), label: "4.00-18 (custom)",                       aro: 18, tipo: "diag" },
  "4.10-18":   { mm: pneuDiag(4.10, 18), label: "4.10-18 (custom largo)",                 aro: 18, tipo: "diag" },
  "4.60-18":   { mm: pneuDiag(4.60, 18), label: "4.60-18 (cruiser)",                      aro: 18, tipo: "diag" },
  // Aro 19
  "2.75-19":   { mm: pneuDiag(2.75, 19), label: "2.75-19 (XR/Tornado dianteiro)",         aro: 19, tipo: "diag" },
  "3.00-19":   { mm: pneuDiag(3.00, 19), label: "3.00-19 (trail clássico)",               aro: 19, tipo: "diag" },
  // Aro 21
  "2.75-21":   { mm: pneuDiag(2.75, 21), label: "2.75-21 (CRF/XR off dianteiro)",         aro: 21, tipo: "diag" },
  "3.00-21":   { mm: pneuDiag(3.00, 21), label: "3.00-21 (off-road dianteiro)",           aro: 21, tipo: "diag" },

  // ═══════════════ ISO (largura/perfil-aro) ═══════════════
  // Aro 10 (scooter)
  "90/90-10":  { mm: pneuISO(90, 90, 10),   label: "90/90-10 (scooter PCX/Lead)",         aro: 10, tipo: "iso" },
  "100/90-10": { mm: pneuISO(100, 90, 10),  label: "100/90-10 (scooter traseiro)",        aro: 10, tipo: "iso" },
  // Aro 12
  "110/70-12": { mm: pneuISO(110, 70, 12),  label: "110/70-12 (PCX/Elite dianteiro)",     aro: 12, tipo: "iso" },
  "130/70-12": { mm: pneuISO(130, 70, 12),  label: "130/70-12 (PCX/Elite traseiro)",      aro: 12, tipo: "iso" },
  // Aro 13
  "120/70-13": { mm: pneuISO(120, 70, 13),  label: "120/70-13 (NMax dianteiro)",          aro: 13, tipo: "iso" },
  "130/70-13": { mm: pneuISO(130, 70, 13),  label: "130/70-13 (NMax/Burgman tr)",         aro: 13, tipo: "iso" },
  "140/70-13": { mm: pneuISO(140, 70, 13),  label: "140/70-13 (scooter 250)",             aro: 13, tipo: "iso" },
  // Aro 14 (Biz/Pop)
  "60/100-14": { mm: pneuISO(60, 100, 14),  label: "60/100-14 (Biz dianteiro)",           aro: 14, tipo: "iso" },
  "70/90-14":  { mm: pneuISO(70, 90, 14),   label: "70/90-14 (Biz/Pop dianteiro)",        aro: 14, tipo: "iso" },
  "80/90-14":  { mm: pneuISO(80, 90, 14),   label: "80/90-14 (Biz traseiro)",             aro: 14, tipo: "iso" },
  "80/100-14": { mm: pneuISO(80, 100, 14),  label: "80/100-14 (Biz traseiro alt)",        aro: 14, tipo: "iso" },
  "90/90-14":  { mm: pneuISO(90, 90, 14),   label: "90/90-14 (Biz reforçado)",            aro: 14, tipo: "iso" },
  "100/80-14": { mm: pneuISO(100, 80, 14),  label: "100/80-14 (Biz esportivo)",           aro: 14, tipo: "iso" },
  "100/90-14": { mm: pneuISO(100, 90, 14),  label: "100/90-14 (cargo/scooter)",           aro: 14, tipo: "iso" },
  // Aro 15
  "120/70-15": { mm: pneuISO(120, 70, 15),  label: "120/70-15 (Burgman dianteiro)",       aro: 15, tipo: "iso" },
  "150/70-15": { mm: pneuISO(150, 70, 15),  label: "150/70-15 (scooter big tr)",          aro: 15, tipo: "iso" },
  // Aro 16
  "100/80-16": { mm: pneuISO(100, 80, 16),  label: "100/80-16 (custom dianteiro)",        aro: 16, tipo: "iso" },
  "130/90-16": { mm: pneuISO(130, 90, 16),  label: "130/90-16 (Shadow/Mirage)",           aro: 16, tipo: "iso" },
  "150/80-16": { mm: pneuISO(150, 80, 16),  label: "150/80-16 (cruiser)",                 aro: 16, tipo: "iso" },
  // Aro 17 (street)
  "60/90-17":  { mm: pneuISO(60, 90, 17),   label: "60/90-17 (CG dianteiro fino)",        aro: 17, tipo: "iso" },
  "70/90-17":  { mm: pneuISO(70, 90, 17),   label: "70/90-17 (CG/Fan dianteiro)",         aro: 17, tipo: "iso" },
  "80/90-17":  { mm: pneuISO(80, 90, 17),   label: "80/90-17 (Fan/Titan dianteiro)",      aro: 17, tipo: "iso" },
  "80/100-17": { mm: pneuISO(80, 100, 17),  label: "80/100-17 (Bros/CG reforçado)",       aro: 17, tipo: "iso" },
  "90/80-17":  { mm: pneuISO(90, 80, 17),   label: "90/80-17 (Factor di)",                aro: 17, tipo: "iso" },
  "90/90-17":  { mm: pneuISO(90, 90, 17),   label: "90/90-17 (CG/Titan traseiro)",        aro: 17, tipo: "iso" },
  "100/80-17": { mm: pneuISO(100, 80, 17),  label: "100/80-17 (Twister/Fazer di)",        aro: 17, tipo: "iso" },
  "100/90-17": { mm: pneuISO(100, 90, 17),  label: "100/90-17 (Bros/Tornado tr)",         aro: 17, tipo: "iso" },
  "110/70-17": { mm: pneuISO(110, 70, 17),  label: "110/70-17 (esportiva di)",            aro: 17, tipo: "iso" },
  "110/80-17": { mm: pneuISO(110, 80, 17),  label: "110/80-17 (XRE 190 traseiro)",        aro: 17, tipo: "iso" },
  "110/90-17": { mm: pneuISO(110, 90, 17),  label: "110/90-17 (Bros/Tornado tr alt)",     aro: 17, tipo: "iso" },
  "120/70-17": { mm: pneuISO(120, 70, 17),  label: "120/70-17 (CB 300/MT-03 di)",         aro: 17, tipo: "iso" },
  "120/80-17": { mm: pneuISO(120, 80, 17),  label: "120/80-17 (Twister tr)",              aro: 17, tipo: "iso" },
  "130/70-17": { mm: pneuISO(130, 70, 17),  label: "130/70-17 (Twister/Fazer tr)",        aro: 17, tipo: "iso" },
  "130/80-17": { mm: pneuISO(130, 80, 17),  label: "130/80-17 (Tornado/Lander tr)",       aro: 17, tipo: "iso" },
  "140/60-17": { mm: pneuISO(140, 60, 17),  label: "140/60-17 (esportiva tr)",            aro: 17, tipo: "iso" },
  "140/70-17": { mm: pneuISO(140, 70, 17),  label: "140/70-17 (CB 300 traseiro)",         aro: 17, tipo: "iso" },
  "150/60-17": { mm: pneuISO(150, 60, 17),  label: "150/60-17 (MT-03 traseiro)",          aro: 17, tipo: "iso" },
  "150/70-17": { mm: pneuISO(150, 70, 17),  label: "150/70-17 (CB 500 traseiro)",         aro: 17, tipo: "iso" },
  "160/60-17": { mm: pneuISO(160, 60, 17),  label: "160/60-17 (MT-07 traseiro)",          aro: 17, tipo: "iso" },
  "160/70-17": { mm: pneuISO(160, 70, 17),  label: "160/70-17 (NC/Versys tr)",            aro: 17, tipo: "iso" },
  "170/60-17": { mm: pneuISO(170, 60, 17),  label: "170/60-17 (esportiva tr)",            aro: 17, tipo: "iso" },
  "180/55-17": { mm: pneuISO(180, 55, 17),  label: "180/55-17 (esportiva tr)",            aro: 17, tipo: "iso" },
  "190/50-17": { mm: pneuISO(190, 50, 17),  label: "190/50-17 (superesportiva tr)",       aro: 17, tipo: "iso" },
  "190/55-17": { mm: pneuISO(190, 55, 17),  label: "190/55-17 (superesportiva alt)",      aro: 17, tipo: "iso" },
  "200/55-17": { mm: pneuISO(200, 55, 17),  label: "200/55-17 (hyper traseiro)",          aro: 17, tipo: "iso" },
  // Aro 18
  "80/100-18": { mm: pneuISO(80, 100, 18),  label: "80/100-18 (trail leve di)",           aro: 18, tipo: "iso" },
  "90/90-18":  { mm: pneuISO(90, 90, 18),   label: "90/90-18 (clássico/cruiser)",         aro: 18, tipo: "iso" },
  "100/90-18": { mm: pneuISO(100, 90, 18),  label: "100/90-18 (XRE 190/Lander)",          aro: 18, tipo: "iso" },
  "110/80-18": { mm: pneuISO(110, 80, 18),  label: "110/80-18 (trail dianteiro)",         aro: 18, tipo: "iso" },
  "110/90-18": { mm: pneuISO(110, 90, 18),  label: "110/90-18 (custom/trail tr)",         aro: 18, tipo: "iso" },
  "120/80-18": { mm: pneuISO(120, 80, 18),  label: "120/80-18 (trail traseiro)",          aro: 18, tipo: "iso" },
  "120/90-18": { mm: pneuISO(120, 90, 18),  label: "120/90-18 (off-road tr)",             aro: 18, tipo: "iso" },
  "130/70-18": { mm: pneuISO(130, 70, 18),  label: "130/70-18 (clássico/touring)",        aro: 18, tipo: "iso" },
  "130/80-18": { mm: pneuISO(130, 80, 18),  label: "130/80-18 (custom/cruiser)",          aro: 18, tipo: "iso" },
  "140/70-18": { mm: pneuISO(140, 70, 18),  label: "140/70-18 (touring tr)",              aro: 18, tipo: "iso" },
  "140/80-18": { mm: pneuISO(140, 80, 18),  label: "140/80-18 (trail/off tr)",            aro: 18, tipo: "iso" },
  "150/70-18": { mm: pneuISO(150, 70, 18),  label: "150/70-18 (adventure tr)",            aro: 18, tipo: "iso" },
  // Aro 19 (trail/adventure dianteiro)
  "90/90-19":  { mm: pneuISO(90, 90, 19),   label: "90/90-19 (XRE 300 dianteiro)",        aro: 19, tipo: "iso" },
  "100/90-19": { mm: pneuISO(100, 90, 19),  label: "100/90-19 (Lander/Tenere di)",        aro: 19, tipo: "iso" },
  "110/80-19": { mm: pneuISO(110, 80, 19),  label: "110/80-19 (adventure di)",            aro: 19, tipo: "iso" },
  "120/70-19": { mm: pneuISO(120, 70, 19),  label: "120/70-19 (BMW GS dianteiro)",        aro: 19, tipo: "iso" },
  // Aro 21 (off-road dianteiro)
  "80/100-21": { mm: pneuISO(80, 100, 21),  label: "80/100-21 (CRF/XR off di)",           aro: 21, tipo: "iso" },
  "90/90-21":  { mm: pneuISO(90, 90, 21),   label: "90/90-21 (XRE/Lander/Tenere di)",     aro: 21, tipo: "iso" },
  "90/100-21": { mm: pneuISO(90, 100, 21),  label: "90/100-21 (motocross di)",            aro: 21, tipo: "iso" },

  custom:      { mm: 0, label: "🛠️ Construir pneu (largura/perfil/aro)", aro: 0, tipo: "iso" },
  manual:      { mm: 0, label: "📏 Diâmetro medido (mm)", aro: 0, tipo: "iso" },
};

// Estado de desgaste — pneu careca rola com Ø menor
export const DESGASTE: Record<string, { fator: number; label: string }> = {
  novo:  { fator: 1.00, label: "Novo (0%)" },
  meia:  { fator: 0.97, label: "Meia-vida (-3%)" },
  careca:{ fator: 0.93, label: "Careca (-7%)" },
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
