using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SagaPlanner_API.Domain.Entities;
using SagaPlanner_API.Infrastructure.Data;

public class AuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<Usuario?> AuthenticateUserAsync(string username, string password)
    {
        var user = await _context.Usuarios.FirstOrDefaultAsync(u => u.CodigoUsuario == username);

        if (user == null)
            return null;

        try
        {
            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(password, user.Senha);
            return isPasswordValid ? user : null;
        }
        catch
        {
            return null;
        }
    }


    public string GenerateJwtToken(int userId, string codigoUsuario)
    {
        var key = Encoding.ASCII.GetBytes(_configuration["JwtSettings:SecretKey"]);
        var tokenHandler = new JwtSecurityTokenHandler();

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Name, codigoUsuario)  // username
        }),
            Expires = DateTime.UtcNow.AddDays(_configuration.GetValue<int>("JwtSettings:ExpirationDays")),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha512Signature
            )
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }


    public string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password);
    }

    private bool VerifyPassword(string password, string storedHash)
    {
        return BCrypt.Net.BCrypt.Verify(password, storedHash);
    }
}