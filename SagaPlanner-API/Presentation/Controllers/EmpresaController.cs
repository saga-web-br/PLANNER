using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SagaPlanner_API.Infrastructure.Repository;

namespace SagaPlanner_API.Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class EmpresaController : ControllerBase
    {
        private readonly EmpresaRepository _repository;

        public EmpresaController(EmpresaRepository repository)
        {
            _repository = repository;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var empresas = await _repository.ObterEmpresa();
            return Ok(empresas);
        }

        [HttpGet("id")]
        public async Task<IActionResult> GetEmpresaPorId(int idcEmpresa)
        {
            var empresa = await _repository.ObterEmpresaPorId(idcEmpresa);
            return Ok(empresa);
        }
    }
}
