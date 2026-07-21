namespace SagaPlanner_API.Application.DTOs.Settings
{
    public class AzureSettings
    {
        public required string ClientId { get; set; }
        public required string ClientSecret { get; set; }
        public required string TenantId { get; set; }
        public required string MailUser { get; set; }
    }
}
