using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Usuario.Requests
{
    public class UsuarioSenhaUpdateDTO
    {
        [Required]
        public string CurrentPassword { get; set; }

        [Required]
        public string NewPassword { get; set; }
    }
}
