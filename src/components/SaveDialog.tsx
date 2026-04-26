import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useBanco } from "@/hooks/useBanco";
import { useSetup } from "@/hooks/useSetup";
import { useToast } from "@/hooks/use-toast";

export function SaveDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (b: boolean) => void;
}) {
  const { lastResult, add } = useBanco();
  const { modelo, modal, fuel } = useSetup();
  const { toast } = useToast();
  const [nome, setNome] = useState("");

  useEffect(() => {
    if (open) {
      const base = modelo ? `Setup ${modelo}` : "Setup Personalizado";
      setNome(base);
    }
  }, [open, modelo]);

  function save() {
    if (!lastResult) {
      toast({ title: "Calcule primeiro", variant: "destructive" });
      onOpenChange(false);
      return;
    }
    if (!nome.trim()) {
      toast({ title: "Dê um nome ao setup", variant: "destructive" });
      return;
    }
    add({
      nome: nome.trim(),
      tipo: lastResult.tipo,
      dados: lastResult.dados,
      modelo,
      modal,
      fuel,
    });
    toast({ title: "✅ Salvo no banco" });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display">Salvar Setup</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="setup-nome" className="text-xs uppercase tracking-wide text-text-muted">
            Nome do setup
          </Label>
          <Input
            id="setup-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            autoFocus
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={save}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
