import { describe, expect, it } from "vitest";
import { parseNumero } from "@/lib/numero";
import { cilindrada, squishStatus, taxaCompressao, velocidadeKmh } from "@/lib/formulas";

describe("parseNumero pt-BR", () => {
  it("parses comma decimal and thousand separators", () => {
    expect(parseNumero("1.234,56")).toBe(1234.56);
    expect(parseNumero("62,5")).toBe(62.5);
    expect(parseNumero("3.088")).toBe(3.088);
    expect(parseNumero("0.961")).toBe(0.961);
    expect(parseNumero("1234.56")).toBe(1234.56);
    expect(parseNumero("")).toBeNaN();
  });
});

describe("formula guards", () => {
  it("rejects negative/zero inputs", () => {
    expect(cilindrada(62, 53.9, -1)).toBeNaN();
    expect(taxaCompressao(162, 0)).toBeNaN();
    expect(velocidadeKmh({ rpm: 9000, diaPneuMm: 600, fp: 3, rm: 1, coroa: 0, pinhao: 14 })).toBeNaN();
  });
  it("squish zero is danger, NaN is not ok", () => {
    expect(squishStatus(0, 10).status).toBe("perigo");
    expect(squishStatus(NaN, 10).status).toBe("perigo");
  });
});
