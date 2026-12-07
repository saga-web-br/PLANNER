using System.Security.Cryptography;
using System.Text;

namespace SagaPlanner_API.Application.Services
{
    /// <summary>
    /// Cifra credenciais de outros sistemas que o Planner precisa reenviar (por isso não é hash).
    /// A chave deriva de JwtSettings:SecretKey: se ela mudar, as credenciais gravadas precisam ser informadas de novo.
    /// </summary>
    public class CifraCredencial
    {
        private const int TamanhoNonce = 12;
        private const int TamanhoTag = 16;
        private readonly byte[] _chave;

        public CifraCredencial(IConfiguration configuration)
        {
            var segredo = configuration["JwtSettings:SecretKey"]
                ?? throw new InvalidOperationException("JwtSettings:SecretKey não configurada.");

            _chave = HKDF.DeriveKey(HashAlgorithmName.SHA256, Encoding.UTF8.GetBytes(segredo), 32,
                info: Encoding.UTF8.GetBytes("SagaPlanner.CifraCredencial"));
        }

        public string Cifrar(string texto)
        {
            var dados = Encoding.UTF8.GetBytes(texto);
            var saida = new byte[TamanhoNonce + TamanhoTag + dados.Length];
            var nonce = saida.AsSpan(0, TamanhoNonce);
            RandomNumberGenerator.Fill(nonce);

            using var aes = new AesGcm(_chave, TamanhoTag);
            aes.Encrypt(nonce, dados, saida.AsSpan(TamanhoNonce + TamanhoTag), saida.AsSpan(TamanhoNonce, TamanhoTag));

            return Convert.ToBase64String(saida);
        }

        /// <summary>Nulo quando o valor não pode ser lido com a chave atual.</summary>
        public string? Decifrar(string cifrado)
        {
            try
            {
                var entrada = Convert.FromBase64String(cifrado);
                if (entrada.Length < TamanhoNonce + TamanhoTag) return null;

                var dados = new byte[entrada.Length - TamanhoNonce - TamanhoTag];
                using var aes = new AesGcm(_chave, TamanhoTag);
                aes.Decrypt(entrada.AsSpan(0, TamanhoNonce), entrada.AsSpan(TamanhoNonce + TamanhoTag),
                    entrada.AsSpan(TamanhoNonce, TamanhoTag), dados);

                return Encoding.UTF8.GetString(dados);
            }
            catch (Exception ex) when (ex is FormatException or CryptographicException)
            {
                return null;
            }
        }
    }
}
