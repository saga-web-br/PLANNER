using SagaPlanner_API.Domain.Entities;
using System.Collections.Generic;

namespace SagaPlanner_API.Configuration
{
    public record MensagemDefinition(string Key, string Titulo, string Descricao);

    public static class MensagensDefaults
    {
        public static readonly List<MensagemDefinition> Definitions = new()
        {
            new("cadastro", "Mensagem de Cadastro", "Mensagem enviada após o cadastro do motorista."),
            new("agendamento", "Mensagem de Agendamento", "Mensagem enviada após a criação de um agendamento."),
            new("boas_vindas", "Mensagem de Boas Vindas", "Mensagem enviada após a chegada do motorista."),
            new("chamada_box", "Mensagem de Chamada Box", "Mensagem de chamada de um motorista para o box."),
            new("saida", "Mensagem de Saída", "Mensagem enviada após a saída do motorista."),
            new("movimentacao", "Mensagem de Movimentação", "Mensagem enviada na movimentação do motorista.")
        };
    }

    // Contextos

    public class ContextoCadastro
    {
        public required Motorista Motorista { get; set; }
        public required Transportadora Transportadora { get; set; }
        public required Empresa Empresa { get; set; }
    }

    public class ContextoAgendamento
    {
        public required Agendamento Agendamento { get; set; }
        public required Site Site { get; set; }
        public required Motorista Motorista { get; set; }
        public required Empresa Empresa { get; set; }
    }

    public class ContextoBoasVindas
    {
        public required Agendamento Agendamento { get; set; }
        public required Motorista Motorista { get; set; }
        public required Empresa Empresa { get; set; }
        public required Site Site { get; set; }
        public required Local Local { get; set; }
    }

    public class ContextoChamadaBox
    {
        public required Agendamento Agendamento { get; set; }
        public required Motorista Motorista { get; set; }
        public required Local Local { get; set; }
        public required Empresa Empresa { get; set; }
    }

    public class ContextoSaida
    {
        public required Agendamento Agendamento { get; set; }
        public required Motorista Motorista { get; set; }
        public required Site Site { get; set; }
        public required Empresa Empresa { get; set; }
    }

    public class ContextoMovimentacao
    {
        public required Agendamento Agendamento { get; set; }
        public required Motorista Motorista { get; set; }
        public required Site Site { get; set; }
        public required Empresa Empresa { get; set; }
        //public required Local LocalOrigem { get; set; }
        public required Local LocalDestino { get; set; }
    }
}
