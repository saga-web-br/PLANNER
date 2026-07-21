namespace SagaPlanner_API.Application.DTOs.Autenticacao
{
    public class RegistroRequest
    {
        public string Name { get; set; } = "";
        public string CodigoUsuario { get; set; } = "";
        public string Password { get; set; } = "";
    }
}
