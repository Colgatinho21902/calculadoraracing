// Persistência tipada do banco de motores salvos
import { z } from "zod";

export type Setup = {
  id: string;
  nome: string;
  tipo: string;
  dados: Record<string, string | number>;
  modelo?: string;
  modal?: string;
  fuel?: string;
  data: string;
  fav: boolean;
};

export const SetupSchema: z.ZodType<Setup> = z.object({
  id: z.string(),
  nome: z.string().min(1).max(60),
  tipo: z.string(),
  dados: z.record(z.union([z.string(), z.number()])),
  modelo: z.string().optional(),
  modal: z.string().optional(),
  fuel: z.string().optional(),
  data: z.string(),
  fav: z.boolean(),
});

export type Setup = z.infer<typeof SetupSchema>;

const KEY = "calculadoraRacing.banco.v2";

export function loadBanco(): Setup[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((x): x is Setup => SetupSchema.safeParse(x).success);
  } catch {
    return [];
  }
}

export function saveBanco(banco: Setup[]) {
  localStorage.setItem(KEY, JSON.stringify(banco));
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function exportCsv(banco: Setup[]): string {
  const header = "Nome,Tipo,Modelo,Modalidade,Combustível,Data,Dados\n";
  const rows = banco
    .map((m) => {
      const dados = Object.entries(m.dados ?? {})
        .map(([k, v]) => `${k}:${v}`)
        .join("; ");
      return `"${escape(m.nome)}","${m.tipo}","${m.modelo ?? ""}","${m.modal ?? ""}","${m.fuel ?? ""}","${m.data}","${escape(dados)}"`;
    })
    .join("\n");
  return header + rows;
}

export function exportJson(banco: Setup[]): string {
  return JSON.stringify(banco, null, 2);
}

export function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type: `${type};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escape(s: string) {
  return String(s).replace(/"/g, '""');
}
