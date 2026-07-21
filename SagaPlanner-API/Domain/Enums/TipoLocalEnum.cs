using System.ComponentModel;

namespace SagaPlanner_API.Domain.Enums
{
    public enum TipoLocalEnum
    {
        [Description("Box")]
        Box = 1,

        [Description("Pátio")]
        Patio = 2,

        [Description("Pesagem")]
        Pesagem = 3,

        [Description("Checklist")]
        Checklist = 4
    }

    public static class TipoLocalEnumExtensions
    {
        public static string GetDescription(this TipoLocalEnum tipoLocal)
        {
            var field = tipoLocal.GetType().GetField(tipoLocal.ToString());
            var attribute = (DescriptionAttribute?)Attribute.GetCustomAttribute(field!, typeof(DescriptionAttribute));
            return attribute?.Description ?? tipoLocal.ToString();
        }

        public static bool RequerChecklist(this TipoLocalEnum tipoLocal)
        {
            return tipoLocal == TipoLocalEnum.Checklist;
        }

        public static bool TemAtendimento(this TipoLocalEnum tipoLocal)
        {
            return tipoLocal == TipoLocalEnum.Pesagem || tipoLocal == TipoLocalEnum.Checklist; 
        }
    }
}
