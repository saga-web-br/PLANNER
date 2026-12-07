import { toast } from "react-toastify";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormConectorWms } from "./FormConectorWms";

interface DialogConectorWmsProps {
  /** Nulo: fechado. */
  site: { idcSite: number; nome: string } | null;
  onFechar: () => void;
}

export function DialogConectorWms({ site, onFechar }: DialogConectorWmsProps) {
  return (
    <Dialog open={site !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="tw:sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Conector WMS</DialogTitle>
          <DialogDescription>
            O Planner avisa este WMS quando um agendamento do site {site?.nome} é confirmado.
          </DialogDescription>
        </DialogHeader>
        {site && (
          <FormConectorWms
            idcSite={site.idcSite}
            rotuloSalvar="Salvar"
            onCancelar={onFechar}
            onSalvo={() => {
              toast.success("Conector do WMS salvo.");
              onFechar();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
