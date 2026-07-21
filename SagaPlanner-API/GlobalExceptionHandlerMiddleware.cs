using System.ComponentModel.DataAnnotations;
using System.Net;
using System.Text.Json;
using SagaPlanner_API.Domain.Exceptions;

public class GlobalExceptionHandlerMiddleware
{
    private readonly RequestDelegate _next;

    public GlobalExceptionHandlerMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        HttpStatusCode statusCode;
        string? message = string.Empty; 

        // mapeia as exceções para status codes
        switch (exception)
        {
            case NotFoundException:
                statusCode = HttpStatusCode.NotFound; // 404
                message = exception.Message;
                break;
            case BadRequestException:
                statusCode = HttpStatusCode.BadRequest; // 400
                message = exception.Message;
                break;
            case InvalidBusinessRuleException:
                statusCode = HttpStatusCode.UnprocessableEntity; // 422
                message = exception.Message;
                break;
            case ConflictException:
                statusCode = HttpStatusCode.Conflict; // 409
                message = exception.Message;
                break;
            case NotImplementedException:
                statusCode = HttpStatusCode.NotImplemented; // 501
                message = exception.Message;
                break;
            case NoContentException:
                statusCode = HttpStatusCode.NoContent; // 204
                message = null;
                break;

            default:
                statusCode = HttpStatusCode.InternalServerError; // 500
                message = exception.Message;
                break;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        if (message != null)
        {
            var errorResponse = new { error = message };
            return context.Response.WriteAsync(JsonSerializer.Serialize(errorResponse));
        }

        return Task.CompletedTask; // No content to write for NoContentException
    }
}