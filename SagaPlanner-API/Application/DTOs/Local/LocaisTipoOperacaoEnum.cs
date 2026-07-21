namespace SagaPlanner_API.Application.DTOs.Local
{
    public enum LocaisTipoOperacaoEnum
    {
        // tipos de operação
        Entrada = 1, // locais para descarga
        Saida = 2, // locais para carga

        Interno = 3, // locais internos (ex.: serviços)
        Espera = 4 // locais de espera (pátio, etc.)
    }
}
