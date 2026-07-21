using SagaPlanner_API.Application.DTOs.Fluxo_Operacao;
using SagaPlanner_API.Domain.Enums;

namespace SagaPlanner_API.Application.Validators
{
    public static class TipoLocalValidator
    {
        public static List<string> ValidarChecklistObrigatorio(IEnumerable<ServicoFluxoOperacaoCreateDto> servicos)
        {
            var erros = new List<string>();

            var servicosChecklist = servicos.Where(s => s.IdcTipoLocal == (int)TipoLocalEnum.Checklist).ToList();
            var servicosSemChecklist = servicosChecklist.Where(s => !s.IdcChecklist.HasValue || s.IdcChecklist.Value == 0).ToList();

            if (servicosSemChecklist.Any())
            {
                var sequencias = string.Join(", ", servicosSemChecklist.Select(s => s.NumeroSequenciaOperacao));
                erros.Add($"Serviços do tipo {TipoLocalEnum.Checklist.GetDescription()} (sequências: {sequencias}) devem ter um checklist associado");
            }

            return erros;
        }

        public static List<string> ValidarChecklistObrigatorio(IEnumerable<ServicoFluxoOperacaoDto> servicos)
        {
            var erros = new List<string>();

            var servicosChecklist = servicos.Where(s => s.IdcTipoLocal == (int)TipoLocalEnum.Checklist).ToList();
            var servicosSemChecklist = servicosChecklist.Where(s => !s.IdcChecklist.HasValue || s.IdcChecklist.Value == 0).ToList();

            if (servicosSemChecklist.Any())
            {
                var sequencias = string.Join(", ", servicosSemChecklist.Select(s => s.NumeroSequenciaOperacao));
                erros.Add($"Serviços do tipo {TipoLocalEnum.Checklist.GetDescription()} (sequências: {sequencias}) devem ter um checklist associado");
            }

            return erros;
        }

        public static bool RequerChecklist(int idcTipoLocal)
        {
            return idcTipoLocal == (int)TipoLocalEnum.Checklist;
        }

        public static bool TemAtendimento(int idcTipoLocal)
        {
            return idcTipoLocal == (int)TipoLocalEnum.Pesagem ||
                   idcTipoLocal == (int)TipoLocalEnum.Checklist;
        }

        public static string ObterNomeTipoLocal(int idcTipoLocal)
        {
            if (Enum.IsDefined(typeof(TipoLocalEnum), idcTipoLocal))
            {
                return ((TipoLocalEnum)idcTipoLocal).GetDescription();
            }
            return $"Tipo desconhecido ({idcTipoLocal})";
        }
    }
}
