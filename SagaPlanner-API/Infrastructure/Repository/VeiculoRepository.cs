using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Abstractions;
using SagaPlanner_API.Application.DTOs.Veiculo;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Infrastructure.Repository
{
    public class VeiculoRepository
    {

        private readonly AppDbContext _context;
        private readonly JsonLocalizationService _localizer;
        public VeiculoRepository(AppDbContext context, JsonLocalizationService localizer)
        {
            _context = context;
            _localizer = localizer;
        }

        public async Task<IEnumerable<object>> ObterTodosVeiculos(int idcTransportadora, int idcEmpresa)
        {
            IEnumerable<object> resultado;
            if (idcTransportadora != 0)
            {
                resultado = await (
                from v in _context.Veiculos
                join tv in _context.TiposVeiculo on v.IdcTipoVeiculo equals Convert.ToInt32(tv.IdcTipoVeiculo)
                join mv in _context.ModelosVeiculo on v.IdcModeloVeiculo equals mv.IdcModeloVeiculo
                join p in _context.Transportadoras on v.IdcTransportadora equals p.IdcTransportadora
                join s in _context.SituacoesVeiculo on v.IdcSituacaoVeiculo equals s.IdcSituacaoVeiculo
                where v.IdcTransportadora == idcTransportadora
                select new
                {
                    v.IdcVeiculo,
                    v.IdcTransportadora,
                    v.PlacaVeiculo,
                    v.CodigoBrr,
                    v.AnoFabricacao,
                    v.AnoModelo,
                    v.PesoTara,
                    v.CodigoDst,
                    v.SiglaUF,
                    v.Cor,
                    tv.NomeTipoVeiculo,
                    mv.NomeModeloVeiculo,
                    p.NomeTransportadora,
                    s.NomeSituacaoVeiculo,
                    mv.PesoMax,
                    mv.ValorMax,
                    mv.VolumeMax,
                    mv.OrdemMax,
                }
            ).ToListAsync();
            }
            else
            {
                resultado = await (
                from v in _context.Veiculos
                join tv in _context.TiposVeiculo on v.IdcTipoVeiculo equals Convert.ToInt32(tv.IdcTipoVeiculo)
                join mv in _context.ModelosVeiculo on v.IdcModeloVeiculo equals mv.IdcModeloVeiculo
                join p in _context.Transportadoras on v.IdcTransportadora equals p.IdcTransportadora
                join s in _context.SituacoesVeiculo on v.IdcSituacaoVeiculo equals s.IdcSituacaoVeiculo
                select new
                {
                    v.IdcVeiculo,
                    v.IdcTransportadora,
                    v.PlacaVeiculo,
                    v.CodigoBrr,
                    v.AnoFabricacao,
                    v.AnoModelo,
                    v.PesoTara,
                    v.CodigoDst,
                    v.SiglaUF,
                    v.Cor,
                    v.IdcTipoVeiculo,
                    v.IdcModeloVeiculo,
                    tv.NomeTipoVeiculo,
                    mv.NomeModeloVeiculo,
                    p.NomeTransportadora,
                    s.NomeSituacaoVeiculo,
                    mv.PesoMax,
                    mv.ValorMax,
                    mv.VolumeMax,
                    mv.OrdemMax,
                }
            ).ToListAsync();
            }


            return resultado;
        }

        public async Task<object?> ObterVeiculo(long idc)
        {
            var resultado = await (
                from v in _context.Veiculos
                join tv in _context.TiposVeiculo on v.IdcTipoVeiculo equals Convert.ToInt32(tv.IdcTipoVeiculo)
                join mv in _context.ModelosVeiculo on v.IdcModeloVeiculo equals mv.IdcModeloVeiculo
                where v.IdcVeiculo == idc
                select new
                {
                    v.IdcVeiculo,
                    v.IdcTransportadora,
                    v.PlacaVeiculo,
                    v.CodigoBrr,
                    v.AnoFabricacao,
                    v.AnoModelo,
                    v.PesoTara,
                    v.CodigoDst,
                    v.SiglaUF,
                    v.Cor,
                    v.IdcTipoVeiculo,
                    v.IdcModeloVeiculo,
                    tv.NomeTipoVeiculo,
                    mv.NomeModeloVeiculo,
                    mv.PesoMax,
                    mv.ValorMax,
                    mv.VolumeMax,
                    mv.OrdemMax,
                }
            ).FirstOrDefaultAsync();

            return resultado;
        }

        public async Task<Veiculo> ObterVeiculoPorID(long idc)
        {
            return await _context.Veiculos
                 .FirstOrDefaultAsync(m => m.IdcVeiculo == idc);
        }

        public async Task<ModeloVeiculo> ObterModeloVeiculoPorID(long idc)
        {
            return await _context.ModelosVeiculo
                 .FirstOrDefaultAsync(m => m.IdcModeloVeiculo == idc);
        }

        public async Task<IEnumerable<object>> ObterVeiculosPorTipo(long idcTransportadora, long idcTipoVeiculo)
        {
            var resultado = await (
                from v in _context.Veiculos
                join tv in _context.TiposVeiculo on v.IdcTipoVeiculo equals Convert.ToInt32(tv.IdcTipoVeiculo)
                join mv in _context.ModelosVeiculo on v.IdcModeloVeiculo equals mv.IdcModeloVeiculo
                where v.IdcTransportadora == idcTransportadora && v.IdcTipoVeiculo == idcTipoVeiculo
                select new
                {
                    v.IdcVeiculo,
                    v.IdcTransportadora,
                    v.PlacaVeiculo,
                    v.CodigoBrr,
                    v.AnoFabricacao,
                    v.AnoModelo,
                    v.PesoTara,
                    v.CodigoDst,
                    v.SiglaUF,
                    v.Cor,
                    tv.NomeTipoVeiculo,
                    mv.NomeModeloVeiculo,
                    mv.PesoMax,
                    mv.ValorMax,
                    mv.VolumeMax,
                    mv.OrdemMax,
                }
            ).ToListAsync();

            return resultado;
        }

        public async Task<object?> ObterVeiculoPorPlaca(long IdcEmpresa, string placaVeiculo)
        {
            var resultado = await (
                 from v in _context.Veiculos
                 join tv in _context.TiposVeiculo on v.IdcTipoVeiculo equals Convert.ToInt32(tv.IdcTipoVeiculo)
                 join mv in _context.ModelosVeiculo on v.IdcModeloVeiculo equals mv.IdcModeloVeiculo
                 where _context.Transportadoras.Any(t => t.IdcEmpresa == IdcEmpresa && t.IdcTransportadora == v.IdcTransportadora) && v.PlacaVeiculo == placaVeiculo
                 select new
                 {
                     v.IdcVeiculo,
                     v.IdcTransportadora,
                     v.PlacaVeiculo,
                     v.CodigoBrr,
                     v.AnoFabricacao,
                     v.AnoModelo,
                     v.PesoTara,
                     v.CodigoDst,
                     v.SiglaUF,
                     v.Cor,
                     tv.NomeTipoVeiculo,
                     mv.NomeModeloVeiculo,
                     mv.PesoMax,
                     mv.ValorMax,
                     mv.VolumeMax,
                     mv.OrdemMax,
                 }
             ).FirstOrDefaultAsync();

            return resultado;
        }

        public async Task<IEnumerable<SituacaoVeiculo>> ObterSituacoesVeiculo()
        {
            return await _context.SituacoesVeiculo
                .ToListAsync();
        }

        public async Task<bool> VerificarPlacaExistente(string placaVeiculo)
        {
            return await _context.Veiculos
                .Where(x => x.PlacaVeiculo == placaVeiculo)
                .CountAsync() > 0;
        }

        public async Task<IEnumerable<ModeloVeiculo>> ObterModelosVeiculo(long idcTipoVeiculo)
        {
            return await _context.ModelosVeiculo
                .Where(x => x.IdcTipoVeiculo == idcTipoVeiculo)
                .ToListAsync();
        }

        public async Task<IEnumerable<TipoVeiculo>> ObterTiposVeiculo()
        {
            return await _context.TiposVeiculo
                .ToListAsync();
        }

        public async Task<IEnumerable<TipoVeiculo>> ObterListaTipoVeiculoPorId(int idcTipoVeiculo)
        {
            return await _context.TiposVeiculo
                .Where(x => x.IdcTipoVeiculo == idcTipoVeiculo)
                .ToListAsync();
        }

        public async Task<TipoVeiculo?> ObterTipoVeiculoPorId(int idcTipoVeiculo)
        {
            return await _context.TiposVeiculo
                .FirstOrDefaultAsync(x => x.IdcTipoVeiculo == idcTipoVeiculo);
        }


        public async Task<IEnumerable<Transportadora>> ObterTransportadoras(int idcEmpresa)
        {
            return await _context.Transportadoras
                   .Where(x => x.IdcEmpresa == idcEmpresa)
                   .ToListAsync();
        }

        public async Task AtualizarVeiculo(long id, Veiculo veiculo)
        {
            var veiculoExistente = await ObterVeiculoPorID(id);
            if (veiculoExistente == null)
            {
                throw new NoContentException();
            }

            veiculoExistente.IdcTipoVeiculo = veiculo.IdcTipoVeiculo;
            veiculoExistente.IdcModeloVeiculo = veiculo.IdcModeloVeiculo;
            veiculoExistente.IdcSituacaoVeiculo = veiculo.IdcSituacaoVeiculo;
            veiculoExistente.IdcTransportadora = veiculo.IdcTransportadora;
            veiculoExistente.PlacaVeiculo = veiculo.PlacaVeiculo;
            veiculoExistente.CodigoBrr = veiculo.CodigoBrr;
            veiculoExistente.AnoFabricacao = veiculo.AnoFabricacao;
            veiculoExistente.AnoModelo = veiculo.AnoModelo;
            veiculoExistente.PesoTara = veiculo.PesoTara;
            veiculoExistente.SiglaUF = veiculo.SiglaUF;
            veiculoExistente.PesoTara = veiculo.PesoTara;
            veiculoExistente.SiglaUF = veiculo.SiglaUF;
            veiculoExistente.Cor = veiculo.Cor;

            await _context.SaveChangesAsync();
        }

        public async Task AtualizarModeloVeiculo(long id, ModeloVeiculoRequest modeloVeiculo)
        {
            var modeloVeiculoExistente = await ObterModeloVeiculoPorID(id);
            if (modeloVeiculoExistente == null)
            {
                throw new NoContentException();
            }

            modeloVeiculoExistente.NomeModeloVeiculo = modeloVeiculo.NomeModeloVeiculo;
            modeloVeiculoExistente.PesoMax = modeloVeiculo.PesoMax;
            modeloVeiculoExistente.OrdemMax = modeloVeiculo.OrdemMax;
            modeloVeiculoExistente.VolumeMax = modeloVeiculo.VolumeMax;
            modeloVeiculoExistente.ValorMax = modeloVeiculo.ValorMax;

            await _context.SaveChangesAsync();
        }


        public async Task CadastrarTipoVeiculo([FromBody] TipoVeiculoRequest tipoVeiculo)
        {
            var novoTipo = new TipoVeiculo
            {
                NomeTipoVeiculo = tipoVeiculo.NomeTipoVeiculo,
                IdcEmpresa = tipoVeiculo.IdcEmpresa,
            };

            _context.TiposVeiculo.Add(novoTipo);
            await _context.SaveChangesAsync();
        }

        public async Task AtualizarTipoVeiculo(int id, TipoVeiculoRequest tipoVeiculo)
        {
            var tipoVeiculoExistente = await ObterTipoVeiculoPorId(id);
            if (tipoVeiculoExistente == null)
            {
                throw new NoContentException();
            }

            tipoVeiculoExistente.NomeTipoVeiculo = tipoVeiculo.NomeTipoVeiculo;

            await _context.SaveChangesAsync();
        }

        public async Task CadastrarModeloVeiculo([FromBody] ModeloVeiculoRequest modeloVeiculo)
        {
            var novoModelo = new ModeloVeiculo
            {
                NomeModeloVeiculo = modeloVeiculo.NomeModeloVeiculo,
                PesoMax = modeloVeiculo.PesoMax,
                IdcTipoVeiculo = modeloVeiculo.IdcTipoVeiculo,
                IdcEmpresa = modeloVeiculo.IdcEmpresa,
                VolumeMax = modeloVeiculo.VolumeMax,
                OrdemMax = modeloVeiculo.OrdemMax,
                ValorMax = modeloVeiculo.ValorMax
            };

            _context.ModelosVeiculo.Add(novoModelo);
            await _context.SaveChangesAsync();
        }

        public async Task CadastrarNovoVeiculo([FromBody] VeiculoRequest veiculo)
        {
            var novoVeiculo = new Veiculo
            {
                PlacaVeiculo = veiculo.PlacaVeiculo,
                SiglaUF = veiculo.SiglaUF,
                IdcTransportadora = veiculo.IdcTransportadora,
                IdcSituacaoVeiculo = veiculo.IdcSituacaoVeiculo,
                IdcModeloVeiculo = veiculo.IdcModeloVeiculo,
                IdcTipoVeiculo = veiculo.IdcTipoVeiculo,
                AnoFabricacao = veiculo.AnoFabricacao,
                AnoModelo = veiculo.AnoModelo,
                PesoTara = veiculo.PesoTara,
                Cor = veiculo.Cor
            };

            _context.Veiculos.Add(novoVeiculo);
            await _context.SaveChangesAsync();
        }

        public async Task DeletarModelo(int id)
        {
            var modelo = await _context.ModelosVeiculo.FindAsync(id);
            var veiculos = await _context.Veiculos
                                            .Where(m => m.IdcModeloVeiculo == modelo.IdcModeloVeiculo)
                                            .ToListAsync();
            if (veiculos.Any())
                throw new Exception(_localizer["Errors:VeiculoExistente"]);
            _context.ModelosVeiculo.Remove(modelo);
            await _context.SaveChangesAsync();
        }

        public async Task DeletarTipo(int id)
        {
            var tipo = await _context.TiposVeiculo.FindAsync(id);

            var modelosVeiculo = await _context.ModelosVeiculo
                .Where(m => m.IdcTipoVeiculo == id)
                .ToListAsync();

            if (modelosVeiculo.Any())
            {
                var veiculos = await _context.Veiculos
                                             .Where(m => m.IdcModeloVeiculo == modelosVeiculo[0].IdcModeloVeiculo)
                                             .ToListAsync();
                if (veiculos.Any())
                    throw new Exception(_localizer["Errors:VeiculoExistente"]);

            }

            if (modelosVeiculo.Any())
                throw new Exception(_localizer["Errors:ModeloExistente"]);

            _context.TiposVeiculo.Remove(tipo);

            await _context.SaveChangesAsync();
        }




        public async Task<bool> DeletarVeiculo(int id)
        {
            var veiculo = await _context.Veiculos.FindAsync(id);
            _context.Veiculos.Remove(veiculo);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
