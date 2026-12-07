using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Veiculo.Responses;
using SagaPlanner_API.Application.DTOs.Wms;
using SagaPlanner_API.Domain.Entities;

namespace SagaPlanner_API.Application.DTOs.Agendamento.Responses
{
    public class AgendamentoResponse
    {
        public long IdcAgendamento { get; set; }

        public long IdcSite { get; set; }

        public string? CodigoAgendamento { get; set; }

        public DateTime Data { get; set; }

        public decimal nrosltmp { get; set; }

        public int? IdcTransportadora { get; set; }

        public string? Observacao { get; set; }

        public long? IdcVeiculo { get; set; }

        public long? IdcMotorista { get; set; }

        public DateTime? DataChegada { get; set; }
        public DateTime? DataInicioAtendimento { get; set; }
        public DateTime? DataSaida { get; set; }

        public decimal SituacaoAgendamento { get; set; }

        public long? IdcRota { get; set; }

        public long IdcTipoPedido { get; set; }

        public long? IdcLocal { get; set; }

        public int? IdcFluxoOperacao { get; set; }

        /// <summary>Aviso ao WMS: nulo = site sem conector, 1 = pendente, 2 = avisado.</summary>
        public int? SituacaoWms { get; set; }

        /// <summary>Resposta do WMS. Só vem na criação do agendamento.</summary>
        public ResultadoWms? Wms { get; set; }

        // relacionados
        public Domain.Entities.Rota? Rota { get; set; }
        public VeiculoResponseDTO? Veiculo { get; set; }
        public Domain.Entities.Motorista? Motorista { get; set; }

        public FluxoOperacao? FluxoOperacao { get; set; }

        public List<OrdemResponseDTO>? Ordens { get; set; }
        public LocalResponseDTO? Local { get; set; }
    }

}
