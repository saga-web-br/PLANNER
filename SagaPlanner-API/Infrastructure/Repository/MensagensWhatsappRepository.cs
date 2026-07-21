using SagaPlanner_API.Infrastructure.Data;

namespace SagaPlanner_API.Repository
{
    public class MensagensWhatsappRepository
    {
        private readonly AppDbContext _context;

        public MensagensWhatsappRepository(AppDbContext context)
        {
            _context = context;
        }
    }
}
