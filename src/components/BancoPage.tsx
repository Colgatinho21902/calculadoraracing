import { useState } from "react";
import { Database, Download, FileJson, Star, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useBanco } from "@/hooks/useBanco";
import { useToast } from "@/hooks/use-toast";
import { downloadFile, exportCsv, exportJson, type Setup } from "@/lib/storage";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "favoritos", label: "⭐ Fav" },
  { id: "cilindrada", label: "Cilindrada" },
  { id: "taxa", label: "Taxa" },
  { id: "transmissao", label: "Transmissão" },
  { id: "potencia", label: "Potência" },
];

export function BancoPage() {
  const { banco, toggleFav, rename, remove } = useBanco();
  const { toast } = useToast();
  const [filter, setFilter] = useState("todos");
  const [editing, setEditing] = useState<Setup | null>(null);
  const [editNome, setEditNome] = useState("");

  const items = banco
    .filter((m) =>
      filter === "todos" ? true : filter === "favoritos" ? m.fav : m.tipo === filter
    )
    .sort((a, b) => Number(b.fav) - Number(a.fav));

  function doExport(kind: "csv" | "json") {
    if (!banco.length) return toast({ title: "Nada para exportar", variant: "destructive" });
    if (kind === "csv") downloadFile("calculadora_racing.csv", exportCsv(banco), "text/csv");
    else downloadFile("calculadora_racing.json", exportJson(banco), "application/json");
    toast({ title: `📄 Exportado ${kind.toUpperCase()}` });
  }

  function startEdit(m: Setup) {
    setEditing(m);
    setEditNome(m.nome);
  }
  function commitEdit() {
    if (editing && editNome.trim()) {
      rename(editing.id, editNome.trim());
      setEditing(null);
      toast({ title: "Renomeado" });
    }
  }

  return (
    <div className="px-4 py-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold">Banco de Dados</h2>
          <div className="text-[11px] text-text-dim">
            {banco.length} setup{banco.length !== 1 && "s"} salvo{banco.length !== 1 && "s"}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => doExport("csv")}>
            <Download className="size-3.5" /> CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => doExport("json")}>
            <FileJson className="size-3.5" /> JSON
          </Button>
        </div>
      </div>

      <div className="mb-3 flex gap-1.5 overflow-x-auto scrollbar-none">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "flex-shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
              filter === f.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border-strong surface-2 text-text-muted"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!items.length ? (
        <div className="py-12 text-center">
          <Database className="mx-auto size-10 text-text-dim" />
          <p className="mt-3 text-sm text-text-muted">
            {banco.length === 0 ? "Nenhum setup salvo ainda.\nCalcule e salve seus motores!" : "Nenhum resultado neste filtro."}
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((m) => {
            const dadosResumo = Object.entries(m.dados).slice(-3).map(([k, v]) => `${k}: ${v}`).join(" · ");
            return (
              <li
                key={m.id}
                className={cn(
                  "animate-fade-up rounded-lg border border-border surface-1 p-3",
                  m.fav ? "border-l-4 border-l-warning" : "border-l-4 border-l-primary"
                )}
              >
                <div className="font-display text-sm font-bold">{m.nome}</div>
                <div className="mt-0.5 text-[10px] text-text-dim">
                  {m.tipo} · {m.modal || "—"} · {m.fuel || "—"} · {m.data}
                </div>
                <div className="mt-1 text-[12px] text-primary">{dadosResumo}</div>
                <div className="mt-2 flex gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    className={cn("flex-1", m.fav && "bg-warning/15 text-warning hover:bg-warning/25")}
                    onClick={() => toggleFav(m.id)}
                  >
                    <Star className="size-3" /> {m.fav ? "Fav" : "Favoritar"}
                  </Button>
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => startEdit(m)}>
                    <Pencil className="size-3" /> Editar
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1 text-destructive hover:text-destructive"
                    onClick={() => {
                      if (confirm(`Excluir "${m.nome}"?`)) {
                        remove(m.id);
                        toast({ title: "🗑️ Excluído" });
                      }
                    }}
                  >
                    <Trash2 className="size-3" /> Excluir
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Renomear setup</DialogTitle></DialogHeader>
          <Input value={editNome} onChange={(e) => setEditNome(e.target.value)} onKeyDown={(e) => e.key === "Enter" && commitEdit()} autoFocus />
          <DialogFooter className="gap-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button onClick={commitEdit}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
