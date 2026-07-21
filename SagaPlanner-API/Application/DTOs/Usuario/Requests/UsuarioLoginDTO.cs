using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Usuario.Requests
{
    public class UsuarioLoginDTO
    {
        [Required(ErrorMessage = "Código de usuário é obrigatório")]
        public string CodigoUsuario { get; set; }

        [Required(ErrorMessage = "Senha é obrigatória")]
        [DataType(DataType.Password)]
        public string Senha { get; set; }

        public bool ManterConectado { get; set; }
    }
}
