using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Application.DTOs.Usuario.Responses;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq.Dynamic.Core;
using System.Security.Claims;
using MyPagedResult = SagaPlanner_API.Application.DTOs.Paginacao.PagedResult<SagaPlanner_API.Application.DTOs.Usuario.Responses.UsuarioResponseDTO>;


namespace SagaPlanner_API.Infrastructure.Repository
{
    public class UsuarioRepository
    {
        private const int SituacaoUsuarioAtivo = 1;

        private readonly AppDbContext _context;
        public UsuarioRepository(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("listar-usuarios")]
        public async Task<MyPagedResult> GetAll(int idcEmpresa, int pageNumber, int pageSize, string orderBy, bool ascendente)
        {
            var query =
                        from u in _context.Usuarios
                        join tu in _context.TiposUsuario on u.IdcTipoUsuario equals tu.IdcTipoUsuario
                        join s in _context.SituacoesUsuario on u.IdcSituacaoUsuario equals s.IdcSituacaoUsuario
                        join tr in _context.Transportadoras on u.IdcTransportadora equals tr.IdcTransportadora into trJoin
                        from tr in trJoin.DefaultIfEmpty()
                        where u.IdcEmpresa == idcEmpresa
                        select new UsuarioResponseDTO
                        {
                            IdcUsuario = u.IdcUsuario,
                            CodigoUsuario = u.CodigoUsuario,
                            NomeUsuario = u.NomeUsuario,
                            DataCriacao = u.DataCriacao,
                            NomeTipoUsuario = tu.NomeTipoUsuario,
                            NomeSituacaoUsuario = s.NomeSituacaoUsuario,
                            IdcTipoUsuario = u.IdcTipoUsuario,
                            IdcSituacaoUsuario = u.IdcSituacaoUsuario,
                            NomeTransportadora = tr != null ? tr.NomeTransportadora : null,
                            IdcTransportadora = tr != null ? tr.IdcTransportadora : null
                        };

            var totalCount = await query.CountAsync();

            // Ordenação dinâmica com utilização do dinamic
            if (!string.IsNullOrWhiteSpace(orderBy))
            {
                string sort = ascendente ? orderBy : orderBy + " descending";
                query = query.OrderBy(sort);
            }

            var items = await query
                                    .Skip((pageNumber - 1) * pageSize)
                                    .Take(pageSize)
                                    .ToListAsync();

            return new MyPagedResult
            {
                Items = items,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalCount = totalCount
            };
        }

        [HttpGet("listar-usuario")]
        public async Task<Usuario?> GetById(int id)
        {
            return await _context.Usuarios.FindAsync(id);
        }

        /// <summary>Usuário do token, lido do cadastro: mudança de empresa, tipo ou situação vale na hora. Nulo se não existir ou estiver inativo.</summary>
        public async Task<Usuario?> ObterAtivo(ClaimsPrincipal principal)
        {
            if (!int.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var idcUsuario)) return null;

            var usuario = await GetById(idcUsuario);
            return usuario?.IdcSituacaoUsuario == SituacaoUsuarioAtivo ? usuario : null;
        }

        public async Task<Usuario?> GetByCodigo(string codigoUsuario)
        {
            return await _context.Usuarios
                .FirstOrDefaultAsync(x => x.CodigoUsuario == codigoUsuario);
        }


        public async Task<Usuario> Create(Usuario usuario)
        {
            usuario.Senha = BCrypt.Net.BCrypt.HashPassword(usuario.Senha);
            usuario.DataCriacao = DateTime.Now;
            usuario.CodigoDst = 1;

            _context.Usuarios.Add(usuario);
            await _context.SaveChangesAsync();
            return usuario;
        }

        public async Task AtualizarUsuario(int id, Usuario usuario)
        {
            var usuarioExistente = await GetById(id);
            if (usuarioExistente == null)
            {
                throw new NoContentException();
            }

            usuarioExistente.IdcEmpresa = usuario.IdcEmpresa;
            usuarioExistente.IdcTipoUsuario = usuario.IdcTipoUsuario;
            usuarioExistente.IdcSituacaoUsuario = usuario.IdcSituacaoUsuario;
            usuarioExistente.NomeUsuario = usuario.NomeUsuario;
            usuarioExistente.Senha = usuario.Senha;
            usuarioExistente.CodigoUsuario = usuario.CodigoUsuario;
            usuarioExistente.IdcTransportadora = usuario.IdcTransportadora;
            usuarioExistente.IdcEmpresa = usuario.IdcEmpresa;

            await _context.SaveChangesAsync();
        }

        // Deletar usuário
        public async Task<bool> Delete(int id)
        {
            var usuario = await _context.Usuarios.FindAsync(id);
            if (usuario == null)
                return false;

            _context.Usuarios.Remove(usuario);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<SituacaoUsuario>> ObterSituacoesUsuario()
        {
            return await _context.SituacoesUsuario
                .ToListAsync();
        }

        public async Task<IEnumerable<TipoUsuario>> ObterTiposUsuario()
        {
            return await _context.TiposUsuario
                .ToListAsync();
        }

        public async Task AtualizarSenhaUsuario(string codigoUsuario, string currentPassword, string newPassword)
        {
            var usuario = await GetByCodigo(codigoUsuario);

            if (usuario == null)
                throw new Exception("Usuário não encontrado");

            bool senhaCorreta;

            if (usuario.Senha.StartsWith("$2a$") || usuario.Senha.StartsWith("$2b$") || usuario.Senha.StartsWith("$2y$"))
            {
                senhaCorreta = BCrypt.Net.BCrypt.Verify(currentPassword, usuario.Senha);
            }
            else
            {
                senhaCorreta = usuario.Senha == currentPassword;

                if (senhaCorreta)
                {
                    usuario.Senha = BCrypt.Net.BCrypt.HashPassword(currentPassword);
                    _context.Entry(usuario).Property(u => u.Senha).IsModified = true;
                }
            }

            if (!senhaCorreta)
                throw new Exception("Senha atual incorreta");

            usuario.Senha = BCrypt.Net.BCrypt.HashPassword(newPassword);
            _context.Entry(usuario).Property(u => u.Senha).IsModified = true;

            await _context.SaveChangesAsync();
        }

        public async Task<List<string>> BuscarEmailsUsuariosAssociadosAgendamento(long idcAgendamento)
        {
            var idsUsuariosCriadores = _context.Agendamentos
                .Where(a => a.IdcAgendamento == idcAgendamento && a.IDCUsuarioCriacao != null)
                .Select(a => a.IDCUsuarioCriacao!.Value)
                .Concat(_context.Ordens
                    .Where(o => o.IdcAgendamento == idcAgendamento && o.IDCUsuarioCriacao != null)
                    .Select(o => o.IDCUsuarioCriacao!.Value)
                );

            var emails = await _context.Usuarios
                .Where(u =>
                    (u.IdcTipoUsuario == 1 && u.IdcTransportadora == null) ||
                    idsUsuariosCriadores.Contains(u.IdcUsuario)
                )
                .Where(u => !string.IsNullOrEmpty(u.EmailNotificacao))
                .Select(u => u.EmailNotificacao!)
                .Distinct()
                .ToListAsync();

            return emails;
        }
    }
}
