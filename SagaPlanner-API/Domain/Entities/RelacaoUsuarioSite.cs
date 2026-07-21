using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.ComponentModel.DataAnnotations.Schema;

namespace SagaPlanner_API.Domain.Entities
{
public class RelacaoUsuarioSite
    {
        [Column("IDCUSR")]
        public int IdcUsuario { get; set; }
        public Usuario? Usuario { get; set; }

        [Column("IDCSTE")]
        public int IdcSite { get; set; }
        public Site? Site { get; set; }

    }
}
