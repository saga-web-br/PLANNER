using SagaPlanner_API.Application.Services;
using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Usuario.Requests
{
    public class UsuarioCreateDTO
    {
        public int IdcUsuario { get; set; }
        [Required(ErrorMessage = "Código do usuário é obrigatório")]
        [StringLength(20, ErrorMessage = "Máximo 20 caracteres")]
        public string CodigoUsuario { get; set; }

        [Required(ErrorMessage = "Tipo de usuário é obrigatório")]
        public int IdcTipoUsuario { get; set; }

        [Required(ErrorMessage = "Tipo de situação é obrigatório")]
        public int IdcSituacaoUsuario { get; set; }

        [Required(ErrorMessage = "Nome é obrigatório")]
        [StringLength(100, ErrorMessage = "Máximo 100 caracteres")]
        public string NomeUsuario { get; set; }

        [DataType(DataType.Password)]
        public string Senha { get; set; }

        [Required(ErrorMessage = "Confirmação de senha é obrigatória")]
        [Compare("Senha", ErrorMessage = "Senhas não coincidem")]
        [DataType(DataType.Password)]
        public string ConfirmacaoSenha { get; set; }
        public int? IdcTransportadora { get; set; }

        public string? EmailNotificacao { get; set; }
        public int IdcEmpresa { get; set; }
    }
}
