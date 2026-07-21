namespace SagaPlanner_API.Application.DTOs.Usuario.Shared
{
    public class SituacaoUsuarioDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; }  // Ex: "Ativo", "Inativo", "Pendente"
    }
}
