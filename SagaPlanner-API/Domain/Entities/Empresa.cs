using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
    public class Empresa
    {
        [Column("IDCEMP")]
        public int IdcEmpresa { get; set; }

        [Column("CODEMP")]
        public string CodigoEmpresa { get; set; }

        [Column("NOMEMP")]
        public string NomeEmpresa { get; set; }

        [Column("DESEMP")]
        public string DescricaoEmpresa { get; set; }

        [Column("DATCRI")]
        public DateTime DataCriacao { get; set; }

        [Column("MSGCADASTRO")]
        public string? MensagemCadastro { get; set; }

        [Column("MSGAGENDAMENTO")]
        public string? MensagemAgendamento { get; set; }

        [Column("MSGBOASVINDAS")]
        public string? MensagemBoasVindas { get; set; }

        [Column("MSGCHAMADABOX")]
        public string? MensagemChamadaBox { get; set; }

        [Column("MSGSAIDA")]
        public string? MensagemSaida { get; set; }

        [Column("MSGMOVIMENTACAO")]
        public string? MensagemMovimentacao { get; set; }
    }
}
