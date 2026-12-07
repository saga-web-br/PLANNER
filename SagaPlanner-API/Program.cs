using AspNetCore.JsonLocalization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Internal;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SagaPlanner_API.Application.DTOs.Settings;
using SagaPlanner_API.Application.Services;
using SagaPlanner_API.Domain.Exceptions;
using SagaPlanner_API.Infrastructure.Data;
using SagaPlanner_API.Infrastructure.DependencyInjection;
using SagaPlanner_API.Infrastructure.Repository;
using System.Globalization;
using System.Text;
using SagaPlanner_API.Repository;
using SagaPlanner_API.Services;

var builder = WebApplication.CreateBuilder(args);

var dataSource = builder.Configuration["Database:DataSource"];
var username = builder.Configuration["Database:Username"];
var password = builder.Configuration["Database:Password"];



var connectionString = $"User Id={username};Password={password};Data Source={dataSource}";

builder.Services.AddProjectServices();

builder.Services.Configure<AzureSettings>(builder.Configuration.GetSection("AzureSettings"));
builder.Services.AddHttpClient();
builder.Services.AddScoped<RelatorioOrdensRepository>();
builder.Services.AddScoped<ChecklistRepository>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirTudo", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader()
              .WithExposedHeaders("X-Total-Count");
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseOracle(connectionString, b =>
    {
        b.UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19);
    })
);

builder.Services.AddSingleton<IDbContextFactory<AppDbContext>>(provider =>
{
    var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
    optionsBuilder.UseOracle(connectionString);

    return new DbContextFactory<AppDbContext>(optionsBuilder.Options);
});

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                builder.Configuration["JwtSettings:SecretKey"]
            )),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    // Mantém o corpo padrão do 400 e só acrescenta o campo "error".
    var respostaPadrao = options.InvalidModelStateResponseFactory;
    options.InvalidModelStateResponseFactory = context =>
    {
        var resposta = respostaPadrao(context);
        if (resposta is ObjectResult { Value: ProblemDetails problema })
        {
            problema.Extensions["error"] = MensagemValidacao.Resumir(context.ModelState);
        }
        return resposta;
    };
});
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<JsonLocalizationService>();
builder.Services.AddSingleton<WhatsappService>();
builder.Services.AddSingleton<MensagemFormatterService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "SAGA Planner", Version = "v1" });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Informe o token JWT no formato: Bearer {token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement()
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                },
                Scheme = "Bearer",
                Name = "Authorization",
                In = ParameterLocation.Header
            },
            new List<string>()
        }
    });
});

builder.Services.AddJsonLocalization(options =>
{
    options.ResourcesPath = "Resources";
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("PermitirTudo");

app.UseStaticFiles();

app.UseMiddleware<GlobalExceptionHandlerMiddleware>();
app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<LanguageMiddleware>();

var supportedCultures = new[] { "en", "pt-BR" };
app.UseRequestLocalization(new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture("pt-BR"),
    SupportedCultures = supportedCultures.Select(c => new CultureInfo(c)).ToList(),
    SupportedUICultures = supportedCultures.Select(c => new CultureInfo(c)).ToList()
});

app.MapGet("/", () => "Api running.");
app.MapControllers();

app.Run();
