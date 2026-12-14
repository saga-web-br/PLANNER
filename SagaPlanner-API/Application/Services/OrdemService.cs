using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Ordem.Requests;
using SagaPlanner_API.Application.DTOs.Ordem.Responses;
using SagaPlanner_API.Application.DTOs.Ordem.Shared;
using SagaPlanner_API.Application.DTOs.Paginacao;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Application.Services
{
    public class OrdemService
    {
        private readonly OrdemRepository _ordemRepository;
        private readonly ILogger<OrdemService> _logger;

        public OrdemService(OrdemRepository ordemRepository, ILogger<OrdemService> logger)
        {
            _ordemRepository = ordemRepository;
            _logger = logger;
        }

        public async Task<PagedResult<OrdemResponseDTO>> ObterOrdens(long idcSite, FiltroOrdemDTO filtro)
        {
            return await _ordemRepository.ObterPaginaDeOrdens(idcSite, filtro);
        }

        /// <summary>
        /// Percorre as ordens do filtro na ordem da prioridade e marca cada uma que ainda cabe nos
        /// quatro limites. A que não cabe é pulada (a próxima, menor, pode caber); o limite de pedidos encerra.
        /// </summary>
        public async Task<PreenchimentoOrdensResponseDTO> PreencherOrdens(PreenchimentoOrdensRequestDTO dto)
        {
            var limites = dto.Limites;
            if (limites.PesoMax <= 0 || limites.VolumeMax <= 0 || limites.OrdemMax <= 0 || limites.ValorMax <= 0)
            {
                throw new BadRequestException("O modelo do veículo precisa ter os quatro limites cadastrados (peso, volumes, pedidos e valor).");
            }

            (string? orderBy, bool ascendente) = dto.Prioridade switch
            {
                PrioridadePreenchimento.Antigas => ("data", true),
                PrioridadePreenchimento.Peso => ("peso", false),
                PrioridadePreenchimento.Valor => ("valor", false),
                PrioridadePreenchimento.Tabela => (dto.Filtro.OrderBy, dto.Filtro.Ascendente),
                _ => throw new BadRequestException($"Prioridade '{dto.Prioridade}' inválida."),
            };

            // Só ordens pendentes podem ser agendadas, independente do que vier no filtro.
            var filtro = dto.Filtro with { StatusCode = (int)StatusOrdem.Pendente };
            var selecionadas = dto.IdcOrdensSelecionadas.Distinct().ToList();

            var (pedidos, peso, volumes, valor) = await _ordemRepository.SomarOrdens(dto.IdcSite, selecionadas);
            var candidatas = await _ordemRepository.ObterCandidatasPreenchimento(
                dto.IdcSite, filtro, orderBy, ascendente, selecionadas);

            var resposta = new PreenchimentoOrdensResponseDTO();
            foreach (var ordem in candidatas)
            {
                if (pedidos + 1 > limites.OrdemMax)
                {
                    resposta.LimiteAtingido ??= "pedidos";
                    break;
                }

                string? estoura =
                    peso + ordem.Peso > limites.PesoMax ? "peso" :
                    volumes + ordem.NumeroVolume > limites.VolumeMax ? "volumes" :
                    valor + ordem.Valor > limites.ValorMax ? "valor" :
                    null;
                if (estoura != null)
                {
                    resposta.LimiteAtingido ??= estoura;
                    continue;
                }

                resposta.OrdensAdicionadas.Add(ordem);
                pedidos++;
                peso += ordem.Peso;
                volumes += ordem.NumeroVolume;
                valor += ordem.Valor;
            }

            return resposta;
        }

        public async Task<OrdemResponseDTO> ObterOrdemPorId(long idc)
        {
            var ordem = await _ordemRepository.ObterPorId(idc);
            if (ordem == null)
            {
                throw new NoContentException();
            }
            return ordem;
        }

        public async Task<OrdemResponseDTO> ObterOrdemPorNumero(long idcSite, string numero)
        {
            var ordem = await _ordemRepository.ObterPorNumero(idcSite, numero);
            if (ordem == null)
            {
                throw new NotFoundException("Ordem não encontrada");
            }
            return ordem;
        }

        public async Task<OrdemResponseDTO> CriarOrdem(OrdemCreateDTO dto)
        {
            if (dto.TipoOperacao != 1 && dto.TipoOperacao != 2)
            {
                throw new BadRequestException("TipoOperacao deve ser 1 (Carga) ou 2 (Descarga).");
            }

            var ordemExistente = await _ordemRepository.ObterPorNumeroInterno(dto.IdcSite, dto.Numero);
            if (ordemExistente != null)
            {
                throw new ConflictException($"Uma ordem com o número '{dto.Numero}' já existe para este site.");
            }

            int? idcRotaEncontrada = null;
            if (!string.IsNullOrWhiteSpace(dto.ListaCEP))
            {
                idcRotaEncontrada = await EncontrarRotaPorCeps(dto.ListaCEP, dto.IdcTransportadora);
            }

            var ordem = new Ordem
            {
                IdcSite = dto.IdcSite,
                IdcLoteWMS = dto.IdcLoteWMS ?? 0,
                Numero = dto.Numero,
                Data = dto.Data ?? DateTime.Now,
                IdcProprietario = dto.IdcProprietario,
                IdcTransportadora = dto.IdcTransportadora,
                Peso = dto.Peso,
                NumeroVolume = dto.NumeroVolume,
                Valor = dto.Valor,
                OBS = dto.Observação,
                TipoOperacao = dto.TipoOperacao,
                IdcAgendamento = dto.IdcAgendamento,
                IdcLocalPrevisto = dto.IdcLocalPrevisto,
                NumeroAgrupamento = dto.NumeroAgrupamento,
                ListaCEP = dto.ListaCEP,
                // Mesma regra da atualização: rota encontrada pelo CEP; senão, a informada.
                IdcRota = idcRotaEncontrada ?? (int?)dto.IdcRota,
                Status = (int)StatusOrdem.Pendente,
                QuantidadeSKU = dto.QuantidadeSKU,
                IDCUsuarioCriacao = dto.IDCUsuarioCriacao,
                IdcFluxoOperacao = dto.IdcFluxoOperacao
            };

            var ordemCriada = await _ordemRepository.CriarOrdem(ordem);

            return await ObterOrdemPorId(ordemCriada.IdcOrdem);
        }

        /// <summary>Os códigos são procurados só dentro da empresa informada (a do usuário autenticado).</summary>
        public async Task<OrdemResponseDTO> CriarOuAtualizarPorCodigo(OrdemRequestCodigoDTO dto, int idcEmpresa)
        {
            // Junta tudo o que falta cadastrar, para o cliente não descobrir um código por tentativa.
            var naoEncontrados = new List<string>();

            var site = await _ordemRepository.ObterSitePorCodigo(dto.CodigoSite, idcEmpresa);
            if (site == null)
            {
                naoEncontrados.Add($"Site com código '{dto.CodigoSite}' não encontrado no Planner.");
            }

            Transportadora? transportadora = await _ordemRepository.ObterPessoaPorCodigo(dto.CodigoTransportadora, idcEmpresa);
            if (transportadora == null)
            {
                naoEncontrados.Add($"Transportadora com código '{dto.CodigoTransportadora}' não encontrada no Planner.");
            }

            long? idcProprietario = null;
            if (!string.IsNullOrWhiteSpace(dto.CodigoProprietario))
            {
                var proprietario = await _ordemRepository.ObterPessoaPorCodigo(dto.CodigoProprietario, idcEmpresa);
                if (proprietario == null)
                {
                    naoEncontrados.Add($"Proprietário com código '{dto.CodigoProprietario}' não encontrado no Planner.");
                }
                idcProprietario = proprietario?.IdcTransportadora;
            }

            Local? localPrevisto = null;
            if (site != null && !string.IsNullOrEmpty(dto.CodigoLocalPrevisto))
            {
                localPrevisto = await _ordemRepository.ObterLocalPorCodigo(dto.CodigoLocalPrevisto, site.IdcSite);
                if (localPrevisto == null)
                {
                    naoEncontrados.Add($"Local com código '{dto.CodigoLocalPrevisto}' não encontrado no site '{dto.CodigoSite}' do Planner.");
                }
            }

            int? idcCidade = dto.IdcCidade;
            if (idcCidade.HasValue && !await _ordemRepository.CidadeExiste(idcCidade.Value))
            {
                naoEncontrados.Add($"Cidade com ID '{dto.IdcCidade}' não encontrada no Planner.");
            }
            else if (!idcCidade.HasValue && !string.IsNullOrWhiteSpace(dto.NomeCidade))
            {
                // Cidade fora do cadastro do Planner não barra a ordem: grava sem cidade.
                idcCidade = await _ordemRepository.ObterIdcCidadePorNome(dto.NomeCidade, dto.UF, dto.Pais);
            }

            if (site == null || transportadora == null || naoEncontrados.Count > 0)
            {
                throw new NotFoundException(string.Join(" ", naoEncontrados));
            }

            int? idcRotaEncontrada = null;
            if (!string.IsNullOrWhiteSpace(dto.ListaCEP))
            {
                idcRotaEncontrada = await EncontrarRotaPorCeps(dto.ListaCEP, transportadora.IdcTransportadora);
            }

            var ordemExistente = await _ordemRepository.ObterPorNumeroInterno(site.IdcSite, dto.Numero);

            // Ordem e mercadorias gravam juntas: falha nas mercadorias desfaz a ordem.
            await using var transacao = await _ordemRepository.IniciarTransacao();

            // Cidade fora do cadastro: cadastra junto com a ordem (desfeita se a ordem falhar).
            if (!idcCidade.HasValue && !string.IsNullOrWhiteSpace(dto.NomeCidade) && !string.IsNullOrWhiteSpace(dto.UF))
            {
                idcCidade = await CadastrarCidade(dto);
            }

            if (ordemExistente != null)
            {
                if (idcRotaEncontrada == null && dto.IdcRota.HasValue && !await _ordemRepository.RotaExiste(dto.IdcRota.Value))
                {
                    throw new NotFoundException($"Rota com ID '{dto.IdcRota}' não encontrada no Planner.");
                }

                ordemExistente.Data = dto.Data ?? ordemExistente.Data;
                ordemExistente.Peso = dto.Peso ?? ordemExistente.Peso;
                ordemExistente.NumeroVolume = dto.NumeroVolume ?? ordemExistente.NumeroVolume;
                ordemExistente.Valor = dto.Valor ?? ordemExistente.Valor;
                ordemExistente.OBS = dto.Observação ?? ordemExistente.OBS;
                ordemExistente.TipoOperacao = dto.TipoOperacao ?? ordemExistente.TipoOperacao;
                ordemExistente.NumeroAgrupamento = dto.NumeroAgrupamento ?? ordemExistente.NumeroAgrupamento;
                ordemExistente.ListaCEP = dto.ListaCEP;
                ordemExistente.IdcRota = idcRotaEncontrada ?? dto.IdcRota ?? ordemExistente.IdcRota;
                ordemExistente.IdcTransportadora = transportadora.IdcTransportadora;
                ordemExistente.IdcProprietario = idcProprietario ?? ordemExistente.IdcProprietario;
                ordemExistente.IdcLocalPrevisto = localPrevisto?.IdcLocal;
                ordemExistente.IdcCidade = idcCidade ?? ordemExistente.IdcCidade;
                ordemExistente.Endereco = dto.Endereco ?? ordemExistente.Endereco;
                ordemExistente.NumeroComplemento = dto.NumeroComplemento ?? ordemExistente.NumeroComplemento;
                ordemExistente.Bairro = dto.Bairro ?? ordemExistente.Bairro;
                ordemExistente.CEP = dto.CEP ?? ordemExistente.CEP;
                ordemExistente.Latitude = dto.Latitude ?? ordemExistente.Latitude;
                ordemExistente.Longitude = dto.Longitude ?? ordemExistente.Longitude;

                await _ordemRepository.SalvarAlteracoes();
                if (dto.ListaSKUs != null)
                {
                    await _ordemRepository.SubstituirSkusOrdem(ordemExistente.IdcOrdem, dto.ListaSKUs);
                }
                await transacao.CommitAsync();

                return await ObterOrdemPorId(ordemExistente.IdcOrdem);
            }
            else
            {
                if (dto.TipoOperacao == null)
                {
                    throw new BadRequestException("Tipo de operação é obrigatório para ordem nova: 1 (carga) ou 2 (descarga).");
                }

                var novaOrdem = new Ordem
                {
                    Numero = dto.Numero,
                    IdcSite = site.IdcSite,
                    Data = dto.Data ?? DateTime.Now,
                    Peso = dto.Peso ?? 0,
                    NumeroVolume = dto.NumeroVolume ?? 0,
                    Valor = dto.Valor ?? 0,
                    OBS = dto.Observação,
                    TipoOperacao = dto.TipoOperacao.Value,
                    NumeroAgrupamento = dto.NumeroAgrupamento,
                    IdcTransportadora = transportadora.IdcTransportadora,
                    IdcLocalPrevisto = localPrevisto?.IdcLocal,
                    IdcProprietario = idcProprietario,
                    IdcLoteWMS = 0,
                    ListaCEP = dto.ListaCEP,
                    IdcRota = idcRotaEncontrada,
                    Status = (int)StatusOrdem.Pendente,
                    IdcCidade = idcCidade,
                    Endereco = dto.Endereco,
                    NumeroComplemento = dto.NumeroComplemento,
                    Bairro = dto.Bairro,
                    CEP = dto.CEP,
                    Latitude = dto.Latitude,
                    Longitude = dto.Longitude
                };

                var ordemCriada = await _ordemRepository.CriarOrdem(novaOrdem);
                if (dto.ListaSKUs != null)
                {
                    await _ordemRepository.SubstituirSkusOrdem(ordemCriada.IdcOrdem, dto.ListaSKUs);
                }
                await transacao.CommitAsync();

                return await ObterOrdemPorId(ordemCriada.IdcOrdem);
            }
        }

        public async Task AtualizarOrdem(long id, OrdemUpdateDTO dto)
        {
            if (id != dto.IdcOrdem)
            {
                throw new BadRequestException("ID da rota não corresponde ao ID da ordem.");
            }

            if (dto.IdcAgendamento != null && dto.Data != null)
            {
                throw new BadRequestException("Não é possível atualizar a data de uma ordem enquanto ela estiver agendada.");
            }

            var ordemExistente = await _ordemRepository.ObterPorIdInterno(id);
            if (ordemExistente == null)
            {
                throw new NoContentException();
            }

            int? idcRotaEncontrada = null;
            if (!string.IsNullOrWhiteSpace(dto.ListaCEP))
            {
                idcRotaEncontrada = await EncontrarRotaPorCeps(dto.ListaCEP, dto.IdcTransportadora ?? ordemExistente.IdcTransportadora);
            }

            ordemExistente.IdcSite = dto.IdcSite;
            ordemExistente.Numero = dto.Numero;
            ordemExistente.IdcTransportadora = dto.IdcTransportadora ?? ordemExistente.IdcTransportadora;
            ordemExistente.Data = dto.Data ?? ordemExistente.Data;
            ordemExistente.Peso = dto.Peso ?? ordemExistente.Peso;
            ordemExistente.NumeroVolume = dto.NumeroVolume ?? ordemExistente.NumeroVolume;
            ordemExistente.Valor = dto.Valor ?? ordemExistente.Valor;
            ordemExistente.OBS = dto.Observacao ?? ordemExistente.OBS;
            ordemExistente.TipoOperacao = dto.TipoOperacao ?? ordemExistente.TipoOperacao;
            ordemExistente.IdcLocalPrevisto = dto.IdcLocalPrevisto ?? ordemExistente.IdcLocalPrevisto;
            ordemExistente.IdcAgendamento = dto.IdcAgendamento ?? ordemExistente.IdcAgendamento;
            ordemExistente.ListaCEP = dto.ListaCEP;
            ordemExistente.IdcRota = idcRotaEncontrada ?? (int?)dto.IdcRota ?? ordemExistente.IdcRota;
            ordemExistente.IdcFluxoOperacao = dto.IdcFluxoOperacao;

            await _ordemRepository.SalvarAlteracoes();
        }

        public async Task DeletarOrdem(long idc)
        {
            var ordem = await _ordemRepository.ObterPorIdInterno(idc);

            if (ordem == null)
            {
                throw new NoContentException();
            }
            if (ordem.Status != (int)StatusOrdem.Pendente)
            {
                throw new InvalidBusinessRuleException("Somente Ordens ainda pendentes podem ser deletadas.");
            }
            await _ordemRepository.DeletarOrdem(ordem);
        }

        private async Task<int?> EncontrarRotaPorCeps(string listaCeps, long? idcTransportadora)
        {
            if (string.IsNullOrWhiteSpace(listaCeps) || !idcTransportadora.HasValue)
            {
                return null;
            }

            var cepsFornecidos = listaCeps.Split(',')
                .Select(cep => System.Text.RegularExpressions.Regex.Replace(cep.Trim(), "[^0-9]", ""))
                .Where(cep => !string.IsNullOrEmpty(cep))
                .ToList();

            if (!cepsFornecidos.Any())
            {
                return null;
            }

            var rotasDaTransportadora = await _ordemRepository.ObterTodasRotasComFaixas(idcTransportadora.Value);

            Rota? melhorRota = null;
            int maxCepsCorrespondentes = 0;

            foreach (var rota in rotasDaTransportadora)
            {
                int cepsCorrespondentesAtuais = 0;
                foreach (var cepStr in cepsFornecidos)
                {
                    if (long.TryParse(cepStr, out long cepNum))
                    {
                        if (rota.FaixasCep != null && rota.FaixasCep.Any(faixa =>
                        {
                            var cepIniStr = System.Text.RegularExpressions.Regex.Replace(faixa.CodigoCepInicial, "[^0-9]", "");
                            var cepFimStr = System.Text.RegularExpressions.Regex.Replace(faixa.CodigoCepFinal, "[^0-9]", "");

                            if (long.TryParse(cepIniStr, out long cepIni) && long.TryParse(cepFimStr, out long cepFim))
                            {
                                var minCep = Math.Min(cepIni, cepFim);
                                var maxCep = Math.Max(cepIni, cepFim);
                                return cepNum >= minCep && cepNum <= maxCep;
                            }
                            return false;
                        }))
                        {
                            cepsCorrespondentesAtuais++;
                        }
                    }
                }

                if (cepsCorrespondentesAtuais > maxCepsCorrespondentes)
                {
                    maxCepsCorrespondentes = cepsCorrespondentesAtuais;
                    melhorRota = rota;
                }
            }

            const double percentualMinimo = 0.5;
            if (melhorRota != null && maxCepsCorrespondentes >= cepsFornecidos.Count * percentualMinimo)
            {
                return melhorRota.IdcRota;
            }

            throw new BadRequestException("Não existe uma rota disponível/condizente com a lista de CEPs fornecida.");
        }

        /// <summary>
        /// Cadastra a cidade da ordem que não está no SAG_CADCID. Não impede a ordem: se a UF não existir
        /// ou o banco recusar (nome maior que a coluna, índice único), grava a ordem sem cidade e registra aviso.
        /// </summary>
        private async Task<int?> CadastrarCidade(OrdemRequestCodigoDTO dto)
        {
            try
            {
                int? idcCidade = await _ordemRepository.CadastrarCidade(dto.NomeCidade!, dto.UF, dto.Pais);
                if (idcCidade == null)
                {
                    _logger.LogWarning("Ordem {Ordem}: cidade '{Cidade}' não cadastrada, UF '{UF}' / país '{Pais}' não encontrados no Planner.",
                        dto.Numero, dto.NomeCidade, dto.UF, dto.Pais);
                }
                else
                {
                    _logger.LogInformation("Ordem {Ordem}: cidade '{Cidade}' / UF '{UF}' / país '{Pais}' cadastrada com IDCCID {IdcCidade}.",
                        dto.Numero, dto.NomeCidade, dto.UF, dto.Pais, idcCidade);
                }
                return idcCidade;
            }
            catch (System.Data.Common.DbException ex)
            {
                _logger.LogWarning(ex, "Ordem {Ordem}: não foi possível cadastrar a cidade '{Cidade}' / UF '{UF}' / país '{Pais}'. Ordem gravada sem cidade.",
                    dto.Numero, dto.NomeCidade, dto.UF, dto.Pais);
                return null;
            }
        }
    }
}
