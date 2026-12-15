# Minimal API examples

These examples are illustrative. Follow the project's target framework, dependency injection, validation, authorization, error helpers, DTOs, and response contract. For a new project, a resource class can implement the [endpoint-discovery pattern](./endpoint-discovery.md).

```csharp
public sealed class BillingCycleEndpoints : IEndpoint
{
    public void MapEndpoints(IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/billing-cycles").WithTags("billing-cycles");

        group.MapGet("/{id}", async (Guid id, IBillingCycleService service, CancellationToken ct) =>
            {
                var cycle = await service.FindAsync(id, ct);
                return cycle is null
                    ? Results.Problem(statusCode: 404, title: "Resource not found",
                        extensions: new Dictionary<string, object?> { ["code"] = "BILLING_CYCLE_NOT_FOUND" })
                    : Results.Ok(new DataResponse<BillingCycleResponse>(cycle.ToResponse()));
            })
            .WithName("GetBillingCycle")
            .WithSummary("Get a billing cycle")
            .Produces<DataResponse<BillingCycleResponse>>()
            .ProducesProblem(StatusCodes.Status404NotFound);

        group.MapPost("/", async (CreateBillingCycleRequest request,
                IBillingCycleService service, CancellationToken ct) =>
            {
                var cycle = await service.CreateAsync(request, ct);
                return TypedResults.Created($"/billing-cycles/{cycle.Id}",
                    new DataResponse<BillingCycleResponse>(cycle.ToResponse()));
            })
            .WithName("CreateBillingCycle")
            .WithSummary("Create a billing cycle")
            .Produces<DataResponse<BillingCycleResponse>>(StatusCodes.Status201Created);
    }
}
```

Define the service, request and response types, mapping, and envelope in the application. Apply its authorization and validation policies, document all additional statuses actually returned, and use its centralized error helpers. Add a list endpoint with bounded pagination and a stable order when required. If output caching is enabled, invalidate the relevant tags on every write and configure safe identity-aware caching for private data.
