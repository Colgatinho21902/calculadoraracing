/** Parse pt-BR numeric input: "1.234,56", "1234,56", "1234.56", "1.234". */
export function parseNumero(raw: string | number | null | undefined): number {
  if (typeof raw === "number") return raw;
  if (!raw) return NaN;
  let s = String(raw).trim().replace(/\s+/g, "");
  if (!s) return NaN;
  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  if (hasComma && hasDot) s = s.replace(/\./g, "").replace(",", ".");
  else if (hasComma) s = s.replace(",", ".");
  else if (hasDot && /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  return Number(s);
}

/** True only for a finite, strictly positive value. */
export const positivo = (n: number) => Number.isFinite(n) && n > 0;
