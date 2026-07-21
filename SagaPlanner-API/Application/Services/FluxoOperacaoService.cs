using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Fluxo_Operacao;
using SagaPlanner_API.Application.Validators;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Enums;
using SagaPlanner_API.Infrastructure.Repositories;

namespace SagaPlanner_API.Application.Services
{
    public class FluxoOperacaoService
    {
        private readonly FluxoOperacaoRepository _fluxoOperacaoRepository;

        public FluxoOperacaoService(FluxoOperacaoRepository fluxoOperacaoRepository)
        {
            _fluxoOperacaoRepository = fluxoOperacaoRepository;
        }

        public async Task<IEnumerable<FluxoOperacao>> ObterTodos(int idEmpresa)
        {
            return await _fluxoOperacaoRepository.ObterTodos(idEmpresa);
        }

        public async Task<FluxoOperacaoDto?> ObterPorIdComServico(int idcFluxoOperacao)
        {
            var fluxoEntity = await _fluxoOperacaoRepository.ObterPorIdComServicos(idcFluxoOperacao);

            if (fluxoEntity == null)
            {
                return null;
            }

            var fluxoDto = new FluxoOperacaoDto
            {
                IdcFluxoOperacao = fluxoEntity.IdcFluxoOperacao,
                NomeFluxoOperacao = fluxoEntity.NomeFluxoOperacao,
                IdcEmpresa = fluxoEntity.IdcEmpresa,
                Servicos = fluxoEntity.Servicos
                .OrderBy(s => s.NumeroSequenciaOperacao)
                .Select(s => new ServicoFluxoOperacaoDto
                {
                    IdcFluxoOperacaoServico = s.IdcFluxoOperacaoServico,
                    IdcTipoLocal = s.IdcTipoLocal,
                    NumeroSequenciaOperacao = s.NumeroSequenciaOperacao,
                    NomeTipoLocal = TipoLocalValidator.ObterNomeTipoLocal((int)s.IdcTipoLocal),
                    IdcChecklist = s.IdcChecklist
                }).ToList()
            };


            return fluxoDto;
        }
        public async Task<FluxoOperacao> CriarFluxoOperacaoAsync(FluxoOperacaoCreateDto dto)
        {
            ServicoFluxoOperacaoCreateDto? servicoAnterior = null;
            foreach (var servico in dto.Servicos)
            {
                if (servicoAnterior != null)
                {
                    if (servico.IdcTipoLocal == (int)TipoLocalEnum.Patio && servicoAnterior.IdcTipoLocal == (int)TipoLocalEnum.Patio)
                    {
                        throw new InvalidOperationException(
                            $"O serviço com sequência {servico.NumeroSequenciaOperacao} é do tipo Espera," +
                            $"seguido por um outro serviço do tipo Espera. Serviços com locais de Tipo Espera " +
                            $"não podem ser seguidos por outro Serviço do Tipo Espera.");
                    }
                }
                

                if (servico.IdcTipoLocal == (int)TipoLocalEnum.Box && (servicoAnterior == null ||
                                    servicoAnterior.IdcTipoLocal != (int)TipoLocalEnum.Patio)) {
                    throw new InvalidOperationException(
                        $"O serviço com sequência {servico.NumeroSequenciaOperacao} é do tipo Box," +
                        $"mas não possui um local de Espera anterior.") ;
                }

                // define o serviço anterior
                servicoAnterior = servico;
            }

            var fluxo = new FluxoOperacao
            {
                NomeFluxoOperacao = dto.NomeFluxoOperacao,
                IdcEmpresa = dto.IdcEmpresa,
                Servicos = dto.Servicos.Select(s =>
                {
                    int? idcChecklistParaSalvar;

                    if (s.IdcTipoLocal == (int)TipoLocalEnum.Checklist)
                    {
                        if (!s.IdcChecklist.HasValue || s.IdcChecklist.Value == 0)
                        {
                            throw new InvalidOperationException($"O serviço com sequência {s.NumeroSequenciaOperacao} é do tipo Checklist, mas não foi fornecido um IdcChecklist válido.");
                        }

                        idcChecklistParaSalvar = s.IdcChecklist.Value;
                    }
                    else
                    {
                        idcChecklistParaSalvar = null;
                    }

                    return new ServicosFluxoOperacao
                    {
                        IdcTipoLocal = s.IdcTipoLocal,
                        NumeroSequenciaOperacao = s.NumeroSequenciaOperacao,
                        IdcChecklist = idcChecklistParaSalvar
                    };
                }).ToList()
            };

            return await _fluxoOperacaoRepository.AdicionarAsync(fluxo);
        }

        public async Task<bool> RemoverFluxoOperacao(int id)
        {
            var fluxo = await _fluxoOperacaoRepository.ObterPorIdComServicos(id);

            if (fluxo == null)
                return false;

            if (fluxo.Servicos.Any())
            {
                await _fluxoOperacaoRepository.RemoverServicosAsync(fluxo.Servicos);
            }

            await _fluxoOperacaoRepository.RemoverFluxoAsync(fluxo);

            return true;
        }

        public async Task AtualizarFluxo(int id, FluxoOperacaoDto dto)
        {
            var fluxoExistente = await _fluxoOperacaoRepository.ObterPorIdComServicosTracked(id);
            if (fluxoExistente == null)
                throw new Exception("Fluxo não encontrado");

            fluxoExistente.NomeFluxoOperacao = dto.NomeFluxoOperacao;
            fluxoExistente.IdcEmpresa = dto.IdcEmpresa;

            if (fluxoExistente.Servicos.Any())
            {
                fluxoExistente.Servicos.Clear(); 
            }

            ServicoFluxoOperacaoDto? servicoAnterior = null;
            foreach (var servico in dto.Servicos)
            {
                if (servicoAnterior != null)
                {
                    if (servico.IdcTipoLocal == (int)TipoLocalEnum.Patio && servicoAnterior.IdcTipoLocal == (int)TipoLocalEnum.Patio)
                    {
                        throw new InvalidOperationException(
                            $"O serviço com sequência {servico.NumeroSequenciaOperacao} é do tipo Espera," +
                            $"seguido por um outro serviço do tipo Espera. Serviços com locais de Tipo Espera " +
                            $"não podem ser seguidos por outro Serviço do Tipo Espera.");
                    }
                }


                if (servico.IdcTipoLocal == (int)TipoLocalEnum.Box && (servicoAnterior == null ||
                                    servicoAnterior.IdcTipoLocal != (int)TipoLocalEnum.Patio))
                {
                    throw new InvalidOperationException(
                        $"O serviço com sequência {servico.NumeroSequenciaOperacao} é do tipo Box," +
                        $"mas não possui um local de Espera anterior.");
                }

                // define o serviço anterior
                servicoAnterior = servico;
            }

            var novosServicos = dto.Servicos.Select(s =>
            {
                int? idcChecklistParaSalvar;

                if (s.IdcTipoLocal == (int)TipoLocalEnum.Checklist)
                {
                    if (!s.IdcChecklist.HasValue || s.IdcChecklist.Value == 0)
                    {
                        throw new InvalidOperationException($"O serviço com sequência {s.NumeroSequenciaOperacao} é do tipo Checklist, mas não foi fornecido um IdcChecklist válido.");
                    }

                    idcChecklistParaSalvar = s.IdcChecklist.Value;
                }
                else
                {
                    idcChecklistParaSalvar = null;
                }

                return new ServicosFluxoOperacao
                {
                    IdcFluxoOperacao = fluxoExistente.IdcFluxoOperacao,
                    IdcTipoLocal = s.IdcTipoLocal,
                    NumeroSequenciaOperacao = s.NumeroSequenciaOperacao,
                    IdcChecklist = idcChecklistParaSalvar
                };
            }).ToList();

            foreach (var servico in novosServicos)
            {
                fluxoExistente.Servicos.Add(servico);
            }

            await _fluxoOperacaoRepository.SalvarAlteracoes();
        }


    }
}
