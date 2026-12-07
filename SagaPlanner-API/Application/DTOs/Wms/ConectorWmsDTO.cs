using System.ComponentModel.DataAnnotations;

namespace SagaPlanner_API.Application.DTOs.Wms
{
    public class ConectorWmsRequest
    {
        /// <summary>Endereço da API do WMS, sem o caminho. Ex.: http://servidor:8091. Em branco, desliga o conector.</summary>
        [MaxLength(150, ErrorMessage = "A URL deve ter no máximo 150 caracteres.")]
        public string? Url { get; set; }

        [MaxLength(100, ErrorMessage = "O usuário deve ter no máximo 100 caracteres.")]
        public string? Usuario { get; set; }

        /// <summary>Em branco, mantém a senha gravada.</summary>
        [MaxLength(100, ErrorMessage = "A senha deve ter no máximo 100 caracteres.")]
        public string? Senha { get; set; }
    }

    /// <summary>A senha nunca volta para a tela: só se sabe se existe uma gravada.</summary>
    public record ConectorWmsResponse(string? Url, string? Usuario, bool TemSenha);
}
