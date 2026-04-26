import { describe, it, expect } from "vitest";
import {
  cilindrada, taxaCompressao, vmp, relacaoRL,
  velocidadeKmh, diametroVenturiMm, diametroDutoMm,
  valvulasIdeais, bicosVazaoCcMin, potenciaEstimadaCv,
  escape, pesoPotencia, comando, squishStatus, afrAlvo, avancoIgnicao,
} from "@/lib/formulas";

describe("Cilindrada (validado: Honda CG 160 = 162.7cc)", () => {
  it("CG 160: Ø57.3 × 63.1 ≈ 162.7cc", () => {
    expect(cilindrada(57.3, 63.1)).toBeCloseTo(162.7, 0);
  });
  it("CG 125: Ø52.4 × 57.84 ≈ 124.7cc", () => {
    expect(cilindrada(52.4, 57.84)).toBeCloseTo(124.7, 0);
  });
});

describe("Taxa de Compressão", () => {
  it("162.7cc / 18cc = 10.04:1", () => {
    expect(taxaCompressao(162.7, 18)).toBeCloseTo(10.04, 1);
  });
});

describe("VMP — Honda CG 160 a 8000 rpm = 16.83 m/s", () => {
  it("curso 63.1 × 8000 rpm", () => {
    expect(vmp(63.1, 8000)).toBeCloseTo(16.83, 1);
  });
});

describe("R/L Biela", () => {
  it("CG 160: 63.1 / 104.5 → R/L ≈ 0.302", () => {
    expect(relacaoRL(63.1, 104.5)).toBeCloseTo(0.302, 2);
  });
});

describe("Velocidade km/h — Honda CG 160 5ª, 8000 rpm", () => {
  it("aproxima 100-130 km/h", () => {
    const v = velocidadeKmh({ rpm: 8000, diaPneuMm: 619, fp: 2.944, rm: 0.961, coroa: 43, pinhao: 14 });
    expect(v).toBeGreaterThan(80);
    expect(v).toBeLessThan(160);
  });
});

describe("Venturi — racing classic K=0.65 rua", () => {
  it("162.7cc @ 8000rpm rua → ~23-26mm", () => {
    const d = diametroVenturiMm(162.7, 8000, "rua");
    expect(d).toBeGreaterThan(20);
    expect(d).toBeLessThan(30);
  });
});

describe("Dutos: 0.85 × Ø válvula", () => {
  it("válvula 28 → duto 23.8", () => {
    expect(diametroDutoMm(28)).toBeCloseTo(23.8, 1);
  });
});

describe("Válvulas 2V vs 4V", () => {
  it("CG 160 (2V, Ø57.3, rua) → adm ≈ 28.6mm", () => {
    expect(valvulasIdeais(57.3, "rua", 2).adm).toBeCloseTo(28.65, 1);
  });
  it("CB 250F (4V, Ø71, comp) → adm ≈ 27mm cada", () => {
    expect(valvulasIdeais(71, "comp", 4).adm).toBeCloseTo(26.98, 1);
  });
});

describe("Bicos injetores", () => {
  it("25cv gasolina, 1 bico, 85% duty → ~140-200 cc/min", () => {
    const v = bicosVazaoCcMin(25, "gasolina", 1, 0.85, 3);
    expect(v).toBeGreaterThan(120);
    expect(v).toBeLessThan(220);
  });
});

describe("Potência estimada (PMEF)", () => {
  it("CG 160 stock (162.7cc, 8000rpm, TC 9.5, gasolina, rua) ≈ 13-17 CV", () => {
    const cv = potenciaEstimadaCv({ cilindradaCc: 162.7, rpm: 8000, modal: "rua", fuel: "gasolina", taxa: 9.5, valv: 2, arref: "ar" });
    expect(cv).toBeGreaterThan(11);
    expect(cv).toBeLessThan(20);
  });
});

describe("Escape — Blair 4T", () => {
  it("162.7cc @ 8500 rpm → comprimento ~600-900 mm", () => {
    const e = escape(162.7, 8500);
    expect(e.lIdealMm).toBeGreaterThan(500);
    expect(e.lIdealMm).toBeLessThan(1000);
    expect(e.diaMm).toBeGreaterThan(20);
    expect(e.diaMm).toBeLessThan(45);
  });
});

describe("Peso/potência", () => {
  it("210kg / 14.4cv ≈ 14.58 kg/CV", () => {
    expect(pesoPotencia(210, 14.4)).toBeCloseTo(14.58, 1);
  });
});

describe("Comando", () => {
  it("AOA20 AFA50 AOE50 AFE20 → overlap=40, LSA=105°", () => {
    const r = comando(20, 50, 50, 20);
    expect(r.overlap).toBe(40);
    expect(r.lsa).toBeCloseTo(105, 0);
  });
});

describe("Squish", () => {
  it("0.8mm @ TC 11 → ok", () => {
    expect(squishStatus(0.8, 11).status).toBe("ok");
  });
  it("0.3mm → perigo", () => {
    expect(squishStatus(0.3, 10).status).toBe("perigo");
  });
});

describe("AFR alvo", () => {
  it("etanol em arrancada → mais rico que stoich 8.5", () => {
    const r = afrAlvo("alcool", "arrancada");
    expect(r.alvo).toBeLessThan(r.stoich);
  });
});

describe("Avanço de ignição", () => {
  it("gasolina TC 10, 6000rpm ≈ base 28°", () => {
    const v = avancoIgnicao("gasolina", 10, 6000);
    expect(v).toBeCloseTo(28, 0);
  });
  it("clamp em 42°", () => {
    expect(avancoIgnicao("metanol", 6, 14000)).toBeLessThanOrEqual(42);
  });
});
