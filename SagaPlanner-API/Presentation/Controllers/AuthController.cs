using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SagaPlanner_API.Infrastructure.Data;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly AppDbContext _context;

    public AuthController(AuthService authService, AppDbContext context)
    {
        _authService = authService;
        _context = context;
    }
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Valide o usuário de forma assíncrona
        var user = await _authService.AuthenticateUserAsync(request.Email, request.Password);

        if (user == null)
            return Unauthorized(new { error = "Usuário ou senha inválidos." });

        // Gere o token
        var token = _authService.GenerateJwtToken(user.IdcUsuario, user.CodigoUsuario);
        return Ok(new
        {
            Token = token,
            User = user.IdcUsuario,
            UserName = user.CodigoUsuario,
            user.IdcEmpresa,
        });
    }
}