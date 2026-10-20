import { Building2, Truck, UserRound } from "lucide-react";
import { CardSeletor } from "./CardSeletor";
import { formatarPeso } from "../format";
import type { ITransportadora, IVeiculo, Motorista } from "../types";

interface LinhaRecursosProps {
  transportadoras: ITransportadora[];
  transportadora: ITransportadora | null;
  transportadoraFixa: boolean;
  onTransportadora: (t: ITransportadora | null) => void;

  veiculos: IVeiculo[];
  veiculo: IVeiculo | null;
  carregandoVeiculos: boolean;
  onVeiculo: (v: IVeiculo | null) => void;
  onNovoVeiculo: () => void;

  motoristas: Motorista[];
  motorista: Motorista | null;
  onMotorista: (m: Motorista | null) => void;
  onNovoMotorista: () => void;
}

const SEM_TRANSPORTADORA = "Selecione a transportadora primeiro";

/** Transportadora, veículo e motorista: contexto do agendamento, sempre visível. */
export function LinhaRecursos(p: LinhaRecursosProps) {
  const semTransportadora = !p.transportadora;

  return (
    <div className="tw:grid tw:gap-3 tw:md:grid-cols-3">
      <CardSeletor
        icone={<Building2 />}
        rotulo="Transportadora"
        placeholder="Selecione a transportadora"
        opcoes={p.transportadoras}
        selecionado={p.transportadora}
        onSelecionar={p.onTransportadora}
        obterChave={(t) => t.idcTransportadora}
        obterTitulo={(t) => t.nomeTransportadora}
        somenteLeitura={p.transportadoraFixa}
        textoVazio="Nenhuma transportadora encontrada."
      />
      <CardSeletor
        icone={<Truck />}
        rotulo="Veículo"
        placeholder="Selecione o veículo"
        opcoes={p.veiculos}
        selecionado={p.veiculo}
        onSelecionar={p.onVeiculo}
        obterChave={(v) => v.idcVeiculo}
        obterTitulo={(v) => v.placaVeiculo}
        obterDetalhe={(v) =>
          [v.nomeTipoVeiculo, v.nomeModeloVeiculo, v.pesoMax ? formatarPeso(v.pesoMax) : null]
            .filter(Boolean)
            .join(" · ")
        }
        obterTextoBusca={(v) => `${v.nomeTipoVeiculo} ${v.nomeModeloVeiculo}`}
        desabilitado={semTransportadora}
        motivoDesabilitado={semTransportadora ? SEM_TRANSPORTADORA : undefined}
        carregando={p.carregandoVeiculos}
        textoVazio="Nenhum veículo desta transportadora."
        onAdicionar={p.onNovoVeiculo}
        rotuloAdicionar="Cadastrar veículo"
      />
      <CardSeletor
        icone={<UserRound />}
        rotulo="Motorista"
        placeholder="Selecione o motorista"
        opcoes={p.motoristas}
        selecionado={p.motorista}
        onSelecionar={p.onMotorista}
        obterChave={(m) => m.idcMotorista}
        obterTitulo={(m) => m.nomeMotorista}
        obterDetalhe={(m) =>
          m.carteiraHabilitacao
            ? `CNH ${m.carteiraHabilitacao}${m.descricaoCarteiraHabilitacao ? ` · ${m.descricaoCarteiraHabilitacao}` : ""}`
            : undefined
        }
        obterTextoBusca={(m) => m.carteiraHabilitacao ?? ""}
        desabilitado={semTransportadora}
        motivoDesabilitado={semTransportadora ? SEM_TRANSPORTADORA : undefined}
        textoVazio="Nenhum motorista encontrado."
        onAdicionar={p.onNovoMotorista}
        rotuloAdicionar="Cadastrar motorista"
      />
    </div>
  );
}
