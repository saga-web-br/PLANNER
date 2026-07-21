using SagaPlanner_API.Configuration;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Models;
using SagaPlanner_API.Models.DTOs.Mensagens;
using SagaPlanner_API.Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SagaPlanner_API.Services
{
    public class MensagensWhatsappService
    {
        private readonly EmpresaRepository _empresaRepository;

        public MensagensWhatsappService(EmpresaRepository empresaRepository)
        {
            _empresaRepository = empresaRepository;
        }

        public async Task<List<MensagemWhatsappResponseDTO>> ObterMensagens(int idcEmpresa)
        {
            var empresa = await _empresaRepository.ObterEmpresaPorId(idcEmpresa);
            if (empresa == null)
            {
                throw new NotFoundException("Empresa não encontrada.");
            }

            var mensagens = MensagensDefaults.Definitions.Select(definition =>
                new MensagemWhatsappResponseDTO
                {
                    Key = definition.Key,
                    Titulo = definition.Titulo,
                    Descricao = definition.Descricao,
                    Conteudo = GetConteudoFromKey(empresa, definition.Key)
                }).ToList();

            return mensagens;
        }

        public async Task<MensagemWhatsappResponseDTO> ObterMensagemKey(int idcEmpresa, string key)
        {
            var empresa = await _empresaRepository.ObterEmpresaPorId(idcEmpresa);
            if (empresa == null)
            {
                throw new NotFoundException("Empresa não encontrada.");
            }

            var definition = MensagensDefaults.Definitions.FirstOrDefault(d => d.Key.Equals(key, StringComparison.OrdinalIgnoreCase));
            if (definition == null)
            {
                throw new NotFoundException($"A configuração para a mensagem com a chave '{key}' não foi encontrada.");
            }

            var mensagem = new MensagemWhatsappResponseDTO
            {
                Key = definition.Key,
                Titulo = definition.Titulo,
                Descricao = definition.Descricao,
                Conteudo = GetConteudoFromKey(empresa, definition.Key)
            };

            return mensagem;
        }

        public async Task AtualizarMensagem(int idcEmpresa, string key, string conteudo)
        {
            var empresa = await _empresaRepository.ObterEmpresaPorId(idcEmpresa);
            if (empresa == null)
            {
                throw new NotFoundException("Empresa não encontrada.");
            }

            switch (key)
            {
                case "cadastro":
                    empresa.MensagemCadastro = conteudo;
                    break;
                case "agendamento":
                    empresa.MensagemAgendamento = conteudo;
                    break;
                case "boas_vindas":
                    empresa.MensagemBoasVindas = conteudo;
                    break;
                case "chamada_box":
                    empresa.MensagemChamadaBox = conteudo;
                    break;
                case "saida":
                    empresa.MensagemSaida = conteudo;
                    break;
                case "movimentacao":
                    empresa.MensagemMovimentacao = conteudo;
                    break;
                default:
                    throw new BadRequestException("Chave de mensagem inválida.");
            }

            await _empresaRepository.SalvarAlteracoes();
        }


        private static string GetConteudoFromKey(Empresa empresa, string key)
        {
            return key switch
            {
                "cadastro" => empresa.MensagemCadastro ?? "",
                "agendamento" => empresa.MensagemAgendamento ?? "",
                "boas_vindas" => empresa.MensagemBoasVindas ?? "",
                "chamada_box" => empresa.MensagemChamadaBox ?? "",
                "saida" => empresa.MensagemSaida ?? "",
                "movimentacao" => empresa.MensagemMovimentacao ?? "",
                _ => ""
            };
        }
    }
}
