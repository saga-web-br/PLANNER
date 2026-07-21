using Microsoft.Extensions.DependencyInjection;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Configuration;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Services;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace SagaPlanner_API.Application.Services
{
    public class NotificacaoService
    {
        private readonly IServiceScopeFactory _serviceScopeFactory;

        public NotificacaoService(IServiceScopeFactory serviceScopeFactory)
        {
            _serviceScopeFactory = serviceScopeFactory;
        }

        public void EnviarNotificacaoCriacaoAgendamento(long idcAgendamento)
        {
            _ = Task.Run(async () =>
            {
                using var scope = _serviceScopeFactory.CreateScope();
                var agendamentoRepo = scope.ServiceProvider.GetRequiredService<AgendamentoRepository>();
                var agendamento = await agendamentoRepo.ObterAgendamentoPorIdInterno(idcAgendamento);

                if (agendamento == null)
                {
                    Console.WriteLine($"[Notificação Agendamento] Agendamento com ID {idcAgendamento} não encontrado para notificação de criação.");
                    return;
                }

                await EnviarMensagemWhatsappCriacao(scope, agendamento);
                await EnviarEmailCriacao(scope, agendamento);
            });
        }

        public void EnviarNotificacaoChegada(long idcAgendamento, long idcLocal)
        {
            _ = Task.Run(async () =>
            {
                using var scope = _serviceScopeFactory.CreateScope();
                try
                {
                    var dados = await ObterDadosBaseNotificacao(scope, idcAgendamento);
                    if (!dados.HasValue) return;

                    var (agendamento, motorista, site, empresa) = dados.Value;

                    var localRepo = scope.ServiceProvider.GetRequiredService<LocalRepository>();
                    var local = await localRepo.ObterInterno((int)idcLocal);
                    if (local == null) return;

                    var template = await ObterTemplateMensagem(scope, empresa.IdcEmpresa, "boas_vindas");
                    if (string.IsNullOrWhiteSpace(template)) return;

                    var mensagemFormatterSvc = scope.ServiceProvider.GetRequiredService<MensagemFormatterService>();
                    var contexto = new ContextoBoasVindas { Agendamento = agendamento, Site = site, Motorista = motorista, Empresa = empresa, Local = local };
                    string mensagemFormatada = mensagemFormatterSvc.FormatarMensagem(template, contexto);

                    var whatsappSvc = scope.ServiceProvider.GetRequiredService<WhatsappService>();
                    await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", mensagemFormatada);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Erro ao enviar mensagem de check-in: {ex.Message}");
                }
            });
        }

        public void EnviarNotificacaoSaida(long idcAgendamento)
        {
            _ = Task.Run(async () =>
            {
                using var scope = _serviceScopeFactory.CreateScope();
                try
                {
                    var dados = await ObterDadosBaseNotificacao(scope, idcAgendamento);
                    if (!dados.HasValue) return;

                    var (agendamento, motorista, site, empresa) = dados.Value;

                    var template = await ObterTemplateMensagem(scope, empresa.IdcEmpresa, "saida");
                    if (string.IsNullOrWhiteSpace(template)) return;

                    var mensagemFormatterSvc = scope.ServiceProvider.GetRequiredService<MensagemFormatterService>();
                    var contexto = new ContextoSaida { Agendamento = agendamento, Site = site, Motorista = motorista, Empresa = empresa };
                    string mensagemFormatada = mensagemFormatterSvc.FormatarMensagem(template, contexto);

                    var whatsappSvc = scope.ServiceProvider.GetRequiredService<WhatsappService>();
                    await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", mensagemFormatada);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Erro ao enviar mensagem de saída do pátio: {ex.Message}");
                }
            });
        }

        public void EnviarNotificacaoCriacaoMotorista(long idcMotorista)
        {
            _ = Task.Run(async () =>
            {
                using var scope = _serviceScopeFactory.CreateScope();
                try
                {
                    var motoristaRepo = scope.ServiceProvider.GetRequiredService<MotoristaRepository>();
                    var transportadoraRepo = scope.ServiceProvider.GetRequiredService<TransportadoraRepository>();
                    var empresaRepo = scope.ServiceProvider.GetRequiredService<EmpresaRepository>();
                    var mensagensSvc = scope.ServiceProvider.GetRequiredService<MensagensWhatsappService>();
                    var mensagemFormatterSvc = scope.ServiceProvider.GetRequiredService<MensagemFormatterService>();
                    var whatsappSvc = scope.ServiceProvider.GetRequiredService<WhatsappService>();

                    var motorista = await motoristaRepo.ObterPorId((int)idcMotorista);
                    if (motorista == null || string.IsNullOrWhiteSpace(motorista.NumeroCelular1))
                    {
                        Console.WriteLine($"[Notificacao Motorista] Motorista com ID {idcMotorista} não encontrado ou sem celular para notificação.");
                        return;
                    }

                    var transportadora = await transportadoraRepo.ObterPorId(motorista.IdcTransportadora);
                    if (transportadora == null)
                    {
                        Console.WriteLine($"[Notificacao Motorista] Transportadora do motorista {idcMotorista} não encontrada.");
                        return;
                    }

                    var empresa = await empresaRepo.ObterEmpresaPorId(transportadora.IdcEmpresa);
                    if (empresa == null)
                    {
                        Console.WriteLine($"[Notificacao Motorista] Empresa do motorista {idcMotorista} não encontrada.");
                        return;
                    }

                    var template = await ObterTemplateMensagem(scope, empresa.IdcEmpresa, "cadastro");
                    if (string.IsNullOrWhiteSpace(template)) return;

                    var contexto = new ContextoCadastro
                    {
                        Motorista = motorista,
                        Empresa = empresa,
                        Transportadora = transportadora
                    };
                    string mensagemFormatada = mensagemFormatterSvc.FormatarMensagem(template, contexto);

                    await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1, mensagemFormatada);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Erro em background ao enviar notificação de criação de motorista: {ex.Message}");
                }
            });
        }

        public void EnviarNotificacaoChamadaLocal(long idcAgendamento, long idcLocal)
        {
            _ = Task.Run(async () =>
            {
                using var scope = _serviceScopeFactory.CreateScope();
                try
                {
                    var dados = await ObterDadosBaseNotificacao(scope, idcAgendamento);
                    if (!dados.HasValue) return;

                    var (agendamento, motorista, site, empresa) = dados.Value;

                    var siteRepo = scope.ServiceProvider.GetRequiredService<SiteRepository>();
                    var local = await siteRepo.BuscarLocalPorId((int)idcLocal);
                    if (local == null) return;

                    var tipoLocal = await siteRepo.BuscarTipoLocalPorId((int)local.IdcTipoLocal);

                    string keyTemplate = (tipoLocal?.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Entrada || tipoLocal?.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Saida)
                        ? "chamada_box"
                        : "movimentacao";

                    var template = await ObterTemplateMensagem(scope, empresa.IdcEmpresa, keyTemplate);
                    if (string.IsNullOrWhiteSpace(template)) return;

                    var mensagemFormatterSvc = scope.ServiceProvider.GetRequiredService<MensagemFormatterService>();
                    object contexto = keyTemplate == "chamada_box"
                        ? new ContextoChamadaBox { Agendamento = agendamento, Motorista = motorista, Empresa = empresa, Local = local }
                        : new ContextoMovimentacao { Site = site, Agendamento = agendamento, Motorista = motorista, Empresa = empresa, LocalDestino = local };

                    string mensagemFormatada = mensagemFormatterSvc.FormatarMensagem(template, contexto);

                    var whatsappSvc = scope.ServiceProvider.GetRequiredService<WhatsappService>();
                    await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", mensagemFormatada);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Erro ao enviar mensagem no AssociarLocalAgendamento: {ex.Message}");
                }
            });
        }

        private async Task EnviarMensagemWhatsappCriacao(IServiceScope scope, Agendamento agendamento)
        {
            try
            {
                var dados = await ObterDadosBaseNotificacao(scope, agendamento.IdcAgendamento);
                if (!dados.HasValue) return;

                var (_, motorista, site, empresa) = dados.Value;

                var template = await ObterTemplateMensagem(scope, empresa.IdcEmpresa, "agendamento");
                if (string.IsNullOrWhiteSpace(template)) return;

                var mensagemFormatterSvc = scope.ServiceProvider.GetRequiredService<MensagemFormatterService>();
                var contexto = new ContextoAgendamento { Agendamento = agendamento, Site = site, Motorista = motorista, Empresa = empresa };
                string mensagemFormatada = mensagemFormatterSvc.FormatarMensagem(template, contexto);

                var whatsappSvc = scope.ServiceProvider.GetRequiredService<WhatsappService>();
                await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", mensagemFormatada);
                await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", "📍 Localização no mapa:");
                await whatsappSvc.EnviarMensagem(motorista.NumeroCelular1 ?? motorista.NumeroCelular2 ?? "", $"https://www.google.com/maps?q={site.Latitude},{site.Longitude}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro em background ao enviar mensagem WhatsApp de criação: {ex.Message}");
            }
        }

        private async Task EnviarEmailCriacao(IServiceScope scope, Agendamento agendamento)
        {
            try
            {
                var emailSvc = scope.ServiceProvider.GetRequiredService<EmailService>();
                var usuarioRepo = scope.ServiceProvider.GetRequiredService<UsuarioRepository>();
                var siteRepo = scope.ServiceProvider.GetRequiredService<SiteRepository>();

                var site = await siteRepo.BuscarPorIdInterno((int)agendamento.IdcSite);
                if (site == null) return;

                string subject = $"Agendamento Criado: {agendamento.CodigoAgendamento}";
                string templatePath = Path.Combine(AppContext.BaseDirectory, "Presentation", "Resources", "Emails", "criacao_agendamento.html");

                if (!File.Exists(templatePath))
                {
                    Console.WriteLine($"[NotificacaoService] O template de e-mail não foi encontrado. Caminho verificado: {templatePath}");
                    return;
                }

                string htmlTemplate = await File.ReadAllTextAsync(templatePath);
                string body = htmlTemplate.Replace("{{CODIGO_AGENDAMENTO}}", agendamento.CodigoAgendamento)
                                        .Replace("{{DATA_AGENDAMENTO}}", agendamento.Data.ToString("dd/MM/yyyy HH:mm"))
                                        .Replace("{{SITE}}", site.NomeSite)
                                        .Replace("{{ID_AGENDAMENTO}}", agendamento.IdcAgendamento.ToString());

                body = SubstituirSecoesOpcionaisEmail(body, agendamento);

                var emails = await usuarioRepo.BuscarEmailsUsuariosAssociadosAgendamento(agendamento.IdcAgendamento);
                if (emails.Any())
                {
                    await emailSvc.Enviar(emails, subject, body);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erro ao enviar e-mails de notificação: {ex.Message}");
            }
        }

        private string SubstituirSecoesOpcionaisEmail(string body, Agendamento agendamento)
        {
            string secaoVeiculoMotorista = "";
            if (agendamento.Veiculo != null && agendamento.Motorista != null)
            {
                secaoVeiculoMotorista = $@"
                <tr>
                    <td style='font-size: 16px; color: #333; border-bottom: 1px solid #dddddd;'><strong>Veículo:</strong></td>
                    <td style='font-size: 16px; color: #555; border-bottom: 1px solid #dddddd;'>{agendamento.Veiculo.PlacaVeiculo}</td>
                </tr>
                <tr style='background-color: #f9f9f9;'>
                    <td style='font-size: 16px; color: #333; border-bottom: 1px solid #dddddd;'><strong>Motorista:</strong></td>
                    <td style='font-size: 16px; color: #555; border-bottom: 1px solid #dddddd;'>{agendamento.Motorista.NomeMotorista}</td>
                </tr>";
            }
            body = body.Replace("{{SECAO_VEICULO_MOTORISTA}}", secaoVeiculoMotorista);

            string secaoObservacao = "";
            if (!string.IsNullOrWhiteSpace(agendamento.Observacao))
            {
                secaoObservacao = $@"
                <tr>
                    <td colspan='2' style='padding: 15px 10px; border-top: 1px solid #dddddd;'>
                        <strong style='font-size: 16px; color: #333;'>Observações:</strong>
                        <p style='font-size: 15px; color: #555; margin: 5px 0 0 0; white-space: pre-wrap;'>{agendamento.Observacao}</p>
                    </td>
                </tr>";
            }
            body = body.Replace("{{SECAO_OBSERVACAO}}", secaoObservacao);
            return body;
        }

        private async Task<(Agendamento agendamento, Motorista motorista, Site site, Empresa empresa)?> ObterDadosBaseNotificacao(IServiceScope scope, long idcAgendamento)
        {
            var agendamentoRepo = scope.ServiceProvider.GetRequiredService<AgendamentoRepository>();
            var motoristaRepo = scope.ServiceProvider.GetRequiredService<MotoristaRepository>();
            var siteRepo = scope.ServiceProvider.GetRequiredService<SiteRepository>();
            var empresaRepo = scope.ServiceProvider.GetRequiredService<EmpresaRepository>();

            var agendamento = await agendamentoRepo.ObterAgendamentoPorIdInterno(idcAgendamento);
            if (agendamento == null)
            {
                Console.WriteLine($"[NotificacaoService] Agendamento com ID {idcAgendamento} não encontrado.");
                return null;
            }

            var motorista = await motoristaRepo.ObterPorId(agendamento.IdcMotorista);
            if (motorista == null || string.IsNullOrWhiteSpace(motorista.NumeroCelular1))
            {
                Console.WriteLine($"[NotificacaoService] Motorista do agendamento {idcAgendamento} não encontrado ou sem celular.");
                return null;
            }

            var site = await siteRepo.BuscarPorIdInterno((int)agendamento.IdcSite);
            if (site == null)
            {
                Console.WriteLine($"[NotificacaoService] Site do agendamento {idcAgendamento} não encontrado.");
                return null;
            }

            var empresa = await empresaRepo.ObterEmpresaPorId(site.IdcEmpresa);
            if (empresa == null)
            {
                Console.WriteLine($"[NotificacaoService] Empresa do agendamento {idcAgendamento} não encontrada.");
                return null;
            }

            return (agendamento, motorista, site, empresa);
        }

        private async Task<string> ObterTemplateMensagem(IServiceScope scope, long idcEmpresa, string key)
        {
            var mensagensSvc = scope.ServiceProvider.GetRequiredService<MensagensWhatsappService>();
            var template = await mensagensSvc.ObterMensagemKey((int)idcEmpresa, key);

            if (string.IsNullOrWhiteSpace(template?.Conteudo))
            {
                Console.WriteLine($"[NotificacaoService] Template de mensagem com a chave '{key}' não encontrado para a empresa {idcEmpresa}.");
                return string.Empty;
            }
            return template.Conteudo;
        }
    }
}
