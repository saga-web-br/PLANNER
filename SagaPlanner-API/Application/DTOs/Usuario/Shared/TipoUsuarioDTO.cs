namespace SagaPlanner_API.Application.DTOs.Usuario.Shared
{
    public class TipoUsuarioDTO
    {
        public int Id { get; set; }
        public string Codigo { get; set; }  // Ex: "ADMIN", "CLIENTE"
        public string Nome { get; set; }   // Ex: "Administrador", "Cliente"
    }
}
