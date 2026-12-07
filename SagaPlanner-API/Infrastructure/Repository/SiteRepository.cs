using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Local;
using SagaPlanner_API.Application.DTOs.Site.Requests;
using SagaPlanner_API.Application.DTOs.Site.Responses;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;
using System.Diagnostics;
using System.Globalization;
using System.Security.Cryptography;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class SiteRepository
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _environment;
        public SiteRepository(AppDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        public async Task<List<SiteResponseDTO>> GetAll()
        {
            // Etapa 1: Buscar dados brutos do banco de dados de forma eficiente
            var agendamentosData = await _context.Agendamentos
                .AsNoTracking()
                .Select(a => new
                {
                    a.IdcSite,
                    a.IdcTipoPedido,
                    a.DataChegada,
                    a.DataInicioAtendimento,
                    a.DataSaida
                })
                .ToListAsync();

            // Etapa 2: Realizar a agregação complexa em memória (client-side)
            var agendamentosStats = agendamentosData
                .GroupBy(a => a.IdcSite)
                .Select(g => new
                {
                    IdcSite = g.Key,
                    QuantidadeCarga = g.Count(a => a.IdcTipoPedido == 1),
                    QuantidadeDescarga = g.Count(a => a.IdcTipoPedido == 2),
                    TempoEsperaMed = g
                        .Where(a => a.DataInicioAtendimento.HasValue && a.DataChegada.HasValue)
                        .Average(a => (double?)(a.DataInicioAtendimento.Value - a.DataChegada.Value).TotalMinutes),
                    TempoTotalMed = g
                        .Where(a => a.DataSaida.HasValue && a.DataChegada.HasValue)
                        .Average(a => (double?)(a.DataSaida.Value - a.DataChegada.Value).TotalMinutes),
                    QuantidadeAtualVeiculoCarga = g.Count(a => a.IdcTipoPedido == 1 && !a.DataSaida.HasValue),
                    QuantidadeAtualVeiculoDescarga = g.Count(a => a.IdcTipoPedido == 2 && !a.DataSaida.HasValue)
                })
                .ToList();

            var capacidadeLocais = await _context.Locais
                .AsNoTracking()
                .Include(loc => loc.TipoLocal)
                .Where(loc => loc.TipoLocal != null && loc.TipoLocal.IdcTipoOperacao != (int)LocaisTipoOperacaoEnum.Espera)
                .GroupBy(loc => loc.IdcSite)
                .Select(g => new
                {
                    IdcSite = g.Key,
                    CapacidadeMaximaCarga = g.Where(l => l.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Entrada 
                                                    || l.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Interno)
                                             .Sum(l => (int?)l.QuantidadeMaxVeiculo ?? 0),
                    CapacidadeMaximaDescarga = g.Where(l => l.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Saida
                                                    || l.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Interno)
                                                .Sum(l => (int?)l.QuantidadeMaxVeiculo ?? 0)
                })
                .ToListAsync();

            var sites = await _context.Sites.AsNoTracking().ToListAsync();

            var siteDTOs = sites.Select(site =>
            {
                var stats = agendamentosStats.FirstOrDefault(s => s.IdcSite == site.IdcSite);
                var capacidade = capacidadeLocais.FirstOrDefault(c => c.IdcSite == site.IdcSite);

                return new SiteResponseDTO
                {
                    IdcSite = site.IdcSite,
                    CodigoSite = site.CodigoSite,
                    NomeSite = site.NomeSite,
                    DescricaoSite = site.DescricaoSite,
                    Endereco = $"{site.Endereco}, {site.NumeroEndereco} - {site.Bairro}"
                             + (!string.IsNullOrWhiteSpace(site.Complemento) ? $" - {site.Complemento}" : ""),
                    Latitude = site.Latitude,
                    Longitude = site.Longitude,
                    UrlImagemTotem = site.UrlImagemTotem,
                    HoraInicioOperacao = site.HoraInicioOperacao,
                    HoraFimOperacao = site.HoraFimOperacao,
                    HoraInicioAlmoco = site.HoraInicioAlmoco,
                    HoraFimAlmoco = site.HoraFimAlmoco,
                    TempoMaxEspera = site.TempoMaxEspera,
                    TempoToleranciaAgendamento_Antes = site.TempoToleranciaAgendamento_Antes,
                    TempoToleranciaAgendamento_Depois = site.TempoToleranciaAgendamento_Depois,
                    QuantidadeCarga = stats?.QuantidadeCarga ?? 0,
                    QuantidadeDescarga = stats?.QuantidadeDescarga ?? 0,
                    TempoEsperaMed = stats?.TempoEsperaMed,
                    TempoTotalMed = stats?.TempoTotalMed,
                    CapacidadeMaxVeiculoCarga = capacidade?.CapacidadeMaximaCarga ?? 0,
                    CapacidadeMaxVeiculoDescarga = capacidade?.CapacidadeMaximaDescarga ?? 0,
                    QuantidadeAtualVeiculoCarga = stats?.QuantidadeAtualVeiculoCarga ?? 0,
                    QuantidadeAtualVeiculoDescarga = stats?.QuantidadeAtualVeiculoDescarga ?? 0,
                    CapacidadeCarga = site.CapacidadeCarga,
                    CapacidadeDescarga = site.CapacidadeDescarga,
                    CapacidadeAgendamento = site.CapacidadeAgendamento
                };
            }).ToList();

            return siteDTOs;
        }

        public async Task<Site?> BuscarPorIdInterno(int idcSite)
        {
            return await _context.Sites.Where(site => site.IdcSite == idcSite).AsNoTracking().FirstOrDefaultAsync();
        }

        public async Task<Site?> ObterPorAgendamento(long idcAgendamento)
        {
            return await _context.Agendamentos
                .Where(a => a.IdcAgendamento == idcAgendamento)
                .Join(_context.Sites, a => a.IdcSite, s => (long)s.IdcSite, (a, s) => s)
                .AsNoTracking()
                .FirstOrDefaultAsync();
        }

        public async Task SalvarConectorWms(int idcSite, string? url, string? usuario, string? senhaCifrada)
        {
            await _context.Sites
                .Where(s => s.IdcSite == idcSite)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(x => x.UrlWms, url)
                    .SetProperty(x => x.UsuarioWms, usuario)
                    .SetProperty(x => x.SenhaWms, senhaCifrada));
        }



        public async Task<SiteResponseDTO?> BuscarPorId(int idcSite)
        {
            var site = await _context.Sites.AsNoTracking().FirstOrDefaultAsync(s => s.IdcSite == idcSite);
            if (site == null)
            {
                return null;
            }

            // Etapa 1: Buscar dados brutos do site específico
            var agendamentosDoSite = await _context.Agendamentos
                .AsNoTracking()
                .Where(a => a.IdcSite == idcSite)
                .Select(a => new
                {
                    a.IdcTipoPedido,
                    a.DataChegada,
                    a.DataInicioAtendimento,
                    a.DataSaida
                })
                .ToListAsync();

            // Etapa 2: Calcular as estatísticas em memória
            var agendamentoStats = agendamentosDoSite
                .GroupBy(a => 1) // Agrupa em um único grupo para calcular os agregados
                .Select(g => new
                {
                    QuantidadeCarga = g.Count(a => a.IdcTipoPedido == 1),
                    QuantidadeDescarga = g.Count(a => a.IdcTipoPedido == 2),
                    TempoEsperaMed = g.Where(a => a.DataInicioAtendimento.HasValue && a.DataChegada.HasValue).Average(a => (double?)(a.DataInicioAtendimento.Value - a.DataChegada.Value).TotalMinutes),
                    TempoTotalMed = g.Where(a => a.DataSaida.HasValue && a.DataChegada.HasValue).Average(a => (double?)(a.DataSaida.Value - a.DataChegada.Value).TotalMinutes),
                    QuantidadeAtualVeiculoCarga = g.Count(a => a.IdcTipoPedido == 1 && !a.DataSaida.HasValue),
                    QuantidadeAtualVeiculoDescarga = g.Count(a => a.IdcTipoPedido == 2 && !a.DataSaida.HasValue)
                })
                .FirstOrDefault();


            var capacidadeLocaisCarga = await _context.Locais
                .AsNoTracking()
                .Where(loc => loc.IdcSite == idcSite &&
                              loc.TipoLocal != null &&
                              (loc.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Entrada ||
                               loc.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Interno))
                .SumAsync(loc => (int?)loc.QuantidadeMaxVeiculo ?? 0);

            var capacidadeLocaisDescarga = await _context.Locais
                .AsNoTracking()
                .Where(loc => loc.IdcSite == idcSite &&
                              loc.TipoLocal != null &&
                              (loc.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Saida ||
                               loc.TipoLocal.IdcTipoOperacao == (int)LocaisTipoOperacaoEnum.Interno))
                .SumAsync(loc => (int?)loc.QuantidadeMaxVeiculo ?? 0);

            var siteDTO = new SiteResponseDTO
            {
                IdcSite = site.IdcSite,
                IdcEmpresa = site.IdcEmpresa,
                CodigoSite = site.CodigoSite,
                NomeSite = site.NomeSite,
                DescricaoSite = site.DescricaoSite,
                Endereco = site.Endereco,
                Numero = site.NumeroEndereco,
                Bairro = site.Bairro,
                Complemento = site.Complemento,
                Latitude = site.Latitude,
                Longitude = site.Longitude,
                UrlImagemTotem = site.UrlImagemTotem,
                UrlImagemTotem2 = site.UrlImagemTotem2,
                HoraInicioOperacao = site.HoraInicioOperacao,
                HoraFimOperacao = site.HoraFimOperacao,
                HoraInicioAlmoco = site.HoraInicioAlmoco,
                HoraFimAlmoco = site.HoraFimAlmoco,
                TempoMaxEspera = site.TempoMaxEspera,
                TempoToleranciaAgendamento_Antes = site.TempoToleranciaAgendamento_Antes,
                TempoToleranciaAgendamento_Depois = site.TempoToleranciaAgendamento_Depois,
                QuantidadeCarga = agendamentoStats?.QuantidadeCarga ?? 0,
                QuantidadeDescarga = agendamentoStats?.QuantidadeDescarga ?? 0,
                TempoEsperaMed = agendamentoStats?.TempoEsperaMed,
                TempoTotalMed = agendamentoStats?.TempoTotalMed,
                CapacidadeMaxVeiculoCarga = capacidadeLocaisCarga,
                CapacidadeMaxVeiculoDescarga = capacidadeLocaisDescarga,
                QuantidadeAtualVeiculoCarga = agendamentoStats?.QuantidadeAtualVeiculoCarga ?? 0,
                QuantidadeAtualVeiculoDescarga = agendamentoStats?.QuantidadeAtualVeiculoDescarga ?? 0,
                CapacidadeCarga = site.CapacidadeCarga,
                CapacidadeDescarga = site.CapacidadeDescarga,
                CapacidadeAgendamento = site.CapacidadeAgendamento,
                TemConectorWms = !string.IsNullOrWhiteSpace(site.UrlWms)
            };
            return siteDTO;
        }



        public async Task CadastrarSite([FromBody] SiteRequestDTO site)
        {
            var novoSite = new Site
            {
                CodigoSite = site.CodigoSite,
                NomeSite = site.NomeSite,
                DescricaoSite = site.DescricaoSite,
                Endereco = site.Endereco,
                NumeroEndereco = site.Numero,
                Bairro = site.Bairro,
                Complemento = site.Complemento,
                Latitude = site.Latitude,
                Longitude = site.Longitude,
                HoraInicioOperacao = site.HoraInicioOperacao,
                HoraFimOperacao = site.HoraFimOperacao,
                HoraInicioAlmoco = site.HoraInicioAlmoco,
                HoraFimAlmoco = site.HoraFimAlmoco,
                TempoMaxEspera = site.TempoMaxEspera,
                TempoToleranciaAgendamento_Antes = site.TempoToleranciaAgendamento_Antes,
                TempoToleranciaAgendamento_Depois = site.TempoToleranciaAgendamento_Depois,
                CapacidadeCarga = site.CapacidadeCarga,
                CapacidadeDescarga = site.CapacidadeDescarga,
                CapacidadeAgendamento = site.CapacidadeAgendamento,
                IdcEmpresa = Convert.ToInt16(site.IdcEmpresa)
            };

            if (site.ImagemTotem != null && site.ImagemTotem.Length > 0)
            {
                var imageFolder = Path.Combine(Directory.GetCurrentDirectory(), "Images");
                if (!Directory.Exists(imageFolder))
                    Directory.CreateDirectory(imageFolder);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(site.ImagemTotem.FileName)}";
                var filePath = Path.Combine(imageFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await site.ImagemTotem.CopyToAsync(stream);
                }

                novoSite.UrlImagemTotem = $"/images/{fileName}"; // salve no banco se quiser
            }

            if (site.ImagemTotem2 != null && site.ImagemTotem2.Length > 0)
            {
                var imageFolder2 = Path.Combine(Directory.GetCurrentDirectory(), "Images");
                if (!Directory.Exists(imageFolder2))
                    Directory.CreateDirectory(imageFolder2);

                var fileName2 = $"{Guid.NewGuid()}{Path.GetExtension(site.ImagemTotem2.FileName)}";
                var filePath2 = Path.Combine(imageFolder2, fileName2);

                using (var stream2 = new FileStream(filePath2, FileMode.Create))
                {
                    await site.ImagemTotem2.CopyToAsync(stream2);
                }

                novoSite.UrlImagemTotem2 = $"/images/{fileName2}"; // salve no banco se quiser
            }

            novoSite.CodigoDst = 1;
            novoSite.IdcEmpresa = novoSite.IdcEmpresa;
            _context.Sites.Add(novoSite);
            await _context.SaveChangesAsync();
        }

        public async Task AtualizarSite(int id, SiteRequestDTO site)
        {
            var siteExistente = await _context.Sites.FindAsync(id);
            if (siteExistente == null)
            {
                throw new Exception("Site não encontrado.");
            }

            siteExistente.CodigoSite = site.CodigoSite;
            siteExistente.NomeSite = site.NomeSite;
            siteExistente.DescricaoSite = site.DescricaoSite;
            siteExistente.Endereco = site.Endereco;
            siteExistente.NumeroEndereco = site.Numero;
            siteExistente.Bairro = site.Bairro;
            siteExistente.Complemento = site.Complemento;
            siteExistente.Latitude = site.Latitude;
            siteExistente.Longitude = site.Longitude;
            siteExistente.HoraInicioOperacao = site.HoraInicioOperacao;
            siteExistente.HoraFimOperacao = site.HoraFimOperacao;
            siteExistente.HoraInicioAlmoco = site.HoraInicioAlmoco;
            siteExistente.HoraFimAlmoco = site.HoraFimAlmoco;
            siteExistente.TempoMaxEspera = site.TempoMaxEspera;
            siteExistente.TempoToleranciaAgendamento_Antes = site.TempoToleranciaAgendamento_Antes;
            siteExistente.TempoToleranciaAgendamento_Depois = site.TempoToleranciaAgendamento_Depois;
            siteExistente.CapacidadeCarga = site.CapacidadeCarga;
            siteExistente.CapacidadeDescarga = site.CapacidadeDescarga;
            siteExistente.CapacidadeAgendamento = site.CapacidadeAgendamento;

            // Atualizar imagem 1
            if (site.ImagemTotem != null && site.ImagemTotem.Length > 0)
            {
                var imageFolder = Path.Combine(Directory.GetCurrentDirectory(), "Images");
                if (!Directory.Exists(imageFolder))
                    Directory.CreateDirectory(imageFolder);

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(site.ImagemTotem.FileName)}";
                var filePath = Path.Combine(imageFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await site.ImagemTotem.CopyToAsync(stream);
                }

                siteExistente.UrlImagemTotem = $"/images/{fileName}";
            }

            // Atualizar imagem 2
            if (site.ImagemTotem2 != null && site.ImagemTotem2.Length > 0)
            {
                var imageFolder2 = Path.Combine(Directory.GetCurrentDirectory(), "Images");
                if (!Directory.Exists(imageFolder2))
                    Directory.CreateDirectory(imageFolder2);

                var fileName2 = $"{Guid.NewGuid()}{Path.GetExtension(site.ImagemTotem2.FileName)}";
                var filePath2 = Path.Combine(imageFolder2, fileName2);

                using (var stream2 = new FileStream(filePath2, FileMode.Create))
                {
                    await site.ImagemTotem2.CopyToAsync(stream2);
                }

                siteExistente.UrlImagemTotem2 = $"/images/{fileName2}";
            }

            _context.Sites.Update(siteExistente);
            await _context.SaveChangesAsync();
        }


        public async Task<bool> Delete(int id)
        {
            var site = await _context.Sites.FindAsync(id);
            if (site == null)
                return false;

            _context.Sites.Remove(site);
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<Local?> BuscarLocalPorId(int idcLocal)
        {
            return await _context.Locais
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.IdcLocal == idcLocal);
        }

        public async Task<TipoLocal?> BuscarTipoLocalPorId(int idcTipoLocal)
        {
            return await _context.TiposLocais
                .AsNoTracking()
                .FirstOrDefaultAsync(t => t.IdcTipoLocal == idcTipoLocal);
        }

        

        public async Task<DadosCargaSite> BuscarDadosCargaPorSite(int idcSite)
        {
            var hoje = DateTime.Today;
            var amanha = hoje.AddDays(1);

            var quantidadeOrdemPreCarga = await _context.Ordens
                .CountAsync(x =>
                    x.TipoOperacao == 1 &&
                    x.Status == 1 &&
                    x.IdcSite == idcSite &&
                    x.Data >= hoje && x.Data < amanha);

            var quantidadeOrdemCargaAgendada = await _context.Ordens
                .CountAsync(x =>
                    x.TipoOperacao == 1 &&
                    (x.Status == 2 || x.Status == 4) &&
                    x.IdcSite == idcSite &&
                    x.Data >= hoje && x.Data < amanha);


            var capacidadeCarga = await _context.Sites
                .Where(x => x.IdcSite == idcSite)
                .Select(x => x.CapacidadeCarga)
                .FirstOrDefaultAsync();

            return new DadosCargaSite
            {
                QuantidadeOrdemPreCarga = quantidadeOrdemPreCarga,
                QuantidadeAgendadoCarga = quantidadeOrdemCargaAgendada,
                CapacidadeAgendamentoCarga = capacidadeCarga,
            };
        }

        public async Task<DadosDescargaSite> BuscarDadosDescargaPorSite(int idcSite)
        {
            var hoje = DateTime.Today;
            var amanha = hoje.AddDays(1);

            var quantidadeOrdemPreDescarga = await _context.Ordens
                .CountAsync(x =>
                    x.TipoOperacao == 2 &&
                    x.Status == 1 &&
                    x.IdcSite == idcSite &&
                    x.Data >= hoje && x.Data < amanha);

            var quantidadeOrdemDescargaAgendada = await _context.Ordens
                .CountAsync(x =>
                    x.TipoOperacao == 2 &&
                     (x.Status == 2 || x.Status == 4) &&
                    x.IdcSite == idcSite &&
                    x.Data >= hoje && x.Data < amanha);

            var capacidadeDescarga = await _context.Sites
                .Where(x => x.IdcSite == idcSite)
                .Select(x => x.CapacidadeDescarga)
                .FirstOrDefaultAsync();

            return new DadosDescargaSite
            {
                QuantidadeOrdemPreDescarga = quantidadeOrdemPreDescarga,
                QuantidadeAgendadoDescarga = quantidadeOrdemDescargaAgendada,
                CapacidadeAgendamentoDescarga = capacidadeDescarga,
            };
        }

    }
}
