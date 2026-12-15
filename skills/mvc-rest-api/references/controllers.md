# Controller example

Adapt this illustrative controller to the project's framework, route conventions, authorization, validation, service interfaces, DTO mapping, and error contract. Configure controller services and mapping only if not already present.

```csharp
[ApiController]
[Route("billing-cycles")]
public sealed class BillingCyclesController(IBillingCycleService service) : ControllerBase
{
    [HttpGet("{id}", Name = "GetBillingCycle")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DataResponse<BillingCycleResponse>>> Get(Guid id, CancellationToken ct)
    {
        var cycle = await service.FindAsync(id, ct);
        if (cycle is null)
        {
            var problem = new ProblemDetails { Status = 404, Title = "Resource not found" };
            problem.Extensions["code"] = "BILLING_CYCLE_NOT_FOUND";
            return NotFound(problem);
        }

        return new DataResponse<BillingCycleResponse>(cycle.ToResponse());
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<ActionResult<DataResponse<BillingCycleResponse>>> Create(CreateBillingCycleRequest request, CancellationToken ct)
    {
        var cycle = await service.CreateAsync(request, ct);
        return CreatedAtRoute("GetBillingCycle", new { id = cycle.Id },
            new DataResponse<BillingCycleResponse>(cycle.ToResponse()));
    }
}
```

`ActionResult<T>` allows the GET success path to return the response object directly while retaining explicit 404 and 201 results. The success response type can be inferred from `T`; verify the generated API documentation for the project's framework and tooling. A plain `T` is appropriate when the action only needs to return that object with 200 OK.

Define the DTOs, service, and transformer explicitly. Use the existing centralized error catalog and helpers. `[ApiController]` can generate validation responses before an action runs; customize and test its invalid-model-state response if stable error codes are part of the contract. Document and test authorization and every additional status actually returned.
