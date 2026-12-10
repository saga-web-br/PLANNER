using Microsoft.Extensions.DependencyInjection;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Application.Services.LocalServico;
using SagaPlanner_API.Application.Services.LocalServico.Handlers;
using SagaPlanner_API.Infrastructure.Repositories;
using SagaPlanner_API.Infrastructure.Repository;
using SagaPlanner_API.Services;

namespace SagaPlanner_API.Infrastructure.DependencyInjection
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddProjectServices(this IServiceCollection services)
        {
            services.AddScoped<MotoristaRepository>();
            services.AddScoped<MotoristaService>();

            services.AddScoped<VeiculoRepository>();

            services.AddScoped<AgendamentoRepository>();
            services.AddScoped<AgendamentoService>();

            services.AddScoped<UsuarioRepository>();

            services.AddScoped<OrdemRepository>();
            services.AddScoped<OrdemService>();

            services.AddScoped<SiteRepository>();

            services.AddScoped<EmpresaRepository>();

            services.AddScoped<LocalRepository>();
            services.AddScoped<LocalService>();

            services.AddScoped<TransportadoraService>();
            services.AddScoped<TransportadoraRepository>();

            services.AddScoped<AuthService>();

            services.AddScoped<RotaService>();
            services.AddScoped<RotaRepository>();

            services.AddHttpClient<IbgeService>();

            // relatorios
            services.AddScoped<RelatorioRepository>();
            services.AddScoped<RelatorioAbertosRepository>();
            services.AddScoped<IndicadoresDiariosRepository>();

            // fluxos operacionais
            services.AddScoped<FluxoOperacaoService>();
            services.AddScoped<FluxoOperacaoRepository>();

            // notificacoes whatsapp e email
            services.AddScoped<WhatsappService>();
            services.AddScoped<NotificacaoService>();
            services.AddScoped<EmailService>();
            services.AddScoped<MensagensWhatsappService>();
            services.AddScoped<MensagemFormatterService>();

            services.AddScoped<PackageGatewayService>();

            services.AddScoped<WmsService>();
            services.AddHttpClient(nameof(WmsService))
                .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler { ConnectTimeout = WmsService.TempoConexao });
            services.AddSingleton<CifraCredencial>();

            // LocalServico handlers and service
            services.AddScoped<PesagemAtendimentoHandler>();
            services.AddScoped<ChecklistAtendimentoHandler>();
            services.AddScoped<BoxAtendimentoHandler>();
            services.AddScoped<LocalServicoService>();

            // calculo de carga (cubagem)
            services.AddScoped<CargaService>();

            return services;
        }
    }
}
