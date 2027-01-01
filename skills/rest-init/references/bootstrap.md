# Minimal API bootstrap example

This example targets .NET 10 and assumes the endpoint-discovery definitions in [endpoint discovery](./endpoint-discovery.md). Use compatible versions of `Microsoft.AspNetCore.OpenApi` and `Scalar.AspNetCore`. Configure authentication, validation, persistence, and output caching only when required. For other target frameworks adapt the APIs and package versions.

```bash
dotnet new web -n ExampleApi -f net10.0
cd ExampleApi
dotnet add package Microsoft.AspNetCore.OpenApi --version "10.*"
dotnet add package Scalar.AspNetCore
dotnet build
```

Choose current compatible package versions rather than assuming these commands are suitable for an existing project. Scalar is optional. Configure the following in `Program.cs`, adapting namespace and application-specific behavior:

```csharp
using System.Diagnostics;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http.HttpResults;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options => options.AddServerHeader = false);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails(options => options.CustomizeProblemDetails = context =>
{
    context.ProblemDetails.Extensions.TryAdd("code", ApiErrors.ForStatus(context.ProblemDetails.Status));
    context.ProblemDetails.Extensions.TryAdd("traceId", context.HttpContext.TraceIdentifier);
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages(async context =>
{
    int status = context.HttpContext.Response.StatusCode;
    await Results.Problem(statusCode: status,
        extensions: new Dictionary<string, object?> { ["code"] = ApiErrors.ForStatus(status) })
        .ExecuteAsync(context.HttpContext);
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.MapApplicationEndpoints();
app.Run();

public partial class Program;

public sealed record DataResponse<T>(T Data);
public static class DataResponse
{
    public static DataResponse<T> From<T>(T data) => new(data);
}

public sealed record PaginationMeta(int Page, int PageSize, int Total, int TotalPages);
public sealed record PagedResult<T>(IReadOnlyList<T> Data, PaginationMeta Meta);

public static class ApiErrors
{
    public const string InternalError = "INTERNAL_ERROR";
    public const string ResourceNotFound = "RESOURCE_NOT_FOUND";

    public static string ForStatus(int? status) => status switch
    {
        400 => "BAD_REQUEST",
        401 => "UNAUTHENTICATED",
        403 => "FORBIDDEN",
        404 => ResourceNotFound,
        405 => "METHOD_NOT_ALLOWED",
        >= 500 => InternalError,
        _ => "HTTP_ERROR"
    };
}

public static class Problems
{
    public static ProblemHttpResult NotFound(string detail) =>
        TypedResults.Problem(statusCode: StatusCodes.Status404NotFound,
            title: "Resource not found", detail: detail,
            extensions: new Dictionary<string, object?> { ["code"] = ApiErrors.ResourceNotFound });
}

public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is BadHttpRequestException badRequest)
        {
            await Results.Problem(statusCode: badRequest.StatusCode,
                extensions: new Dictionary<string, object?> { ["code"] = ApiErrors.ForStatus(badRequest.StatusCode) })
                .ExecuteAsync(context);
            return true;
        }

        logger.LogError(exception, "Unhandled request error; trace {TraceId}", Activity.Current?.Id);
        await Results.Problem(statusCode: StatusCodes.Status500InternalServerError,
            title: "An unexpected error occurred",
            extensions: new Dictionary<string, object?> { ["code"] = ApiErrors.InternalError })
            .ExecuteAsync(context);
        return true;
    }
}

public sealed record HealthResponse(string Status);

public sealed class HealthEndpoints : IEndpoint
{
    public void MapEndpoints(IEndpointRouteBuilder routes)
    {
        routes.MapGet("/health", () => TypedResults.Ok(DataResponse.From(new HealthResponse("ok"))))
            .WithName("GetHealth")
            .WithSummary("Get service health")
            .Produces<DataResponse<HealthResponse>>();
    }
}
```

`UseStatusCodePages` handles otherwise empty error responses; it does not rewrite an existing body. In Development, Minimal APIs throw `BadHttpRequestException` for malformed route values and JSON bodies, so the exception handler returns that exception's client-error status instead of 500. Applications must configure and test binding, validation, authentication, and authorization handlers separately where they write their own responses. Extend the error catalog and map each documented domain failure explicitly. Never expose exception messages to clients.
