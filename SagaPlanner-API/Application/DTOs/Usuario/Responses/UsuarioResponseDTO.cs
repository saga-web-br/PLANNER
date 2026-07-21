namespace SagaPlanner_API.Application.DTOs.Usuario.Responses
{
    public class UsuarioResponseDTO
    {
        public int IdcUsuario { get; set; }
        public string CodigoUsuario { get; set; }
        public string NomeUsuario { get; set; }
        public DateTime DataCriacao { get; set; }
        public string NomeTipoUsuario { get; set; }
        public string NomeSituacaoUsuario { get; set; }
        public string NomeTransportadora { get; set; }
        public int IdcTipoUsuario { get; set; }
        public int IdcSituacaoUsuario { get; set; }
        public int? IdcTransportadora { get; set; }
        public string? Mensagem { get; set; }
    }
}
