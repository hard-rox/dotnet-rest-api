---
name: aspnet-rest-api
description: >
    Design, implement, and review ASP.NET Core REST APIs. Use for resource routes,
    HTTP semantics, request and response contracts, DTOs, pagination, errors,
    relationship embedding, caching, OpenAPI, and HTTP-level endpoint tests.
license: MIT
compatibility: ASP.NET Core projects; examples target .NET 10 and require adaptation for earlier versions.
---

# ASP.NET Core REST API Skill (Minimal APIs)

Follow the user's requirements, repository instructions, existing architecture, dependencies, and API contracts before the defaults below. Do not migrate controllers, documentation tools, identifiers, or response formats unless requested. For a new API without established conventions, use the defaults in this skill. See [REST practices](references/book-practices.md) and [attribution](NOTICE.md); paths are relative to this skill directory.

The examples target .NET 10 and are illustrative, not a complete application. Adapt APIs and package versions to the target framework; `AddValidation()` requires .NET 10 and `Guid.CreateVersion7()` requires .NET 9 or later. Installation of this skill does not require the .NET SDK.

## Workflow

1. Inspect the target framework, repository instructions, existing routes, contracts, dependencies, and tests.
2. Plan the resource and apply compatible guidance without breaking existing clients.
3. Implement and verify the relevant HTTP success and failure paths using the project's test conventions.
4. Report changes, verification, and any unverified assumptions.

## Core rules

1. **Use Minimal APIs for new APIs.** Consider one `IEndpoint` class per resource, discovered automatically (section 5).
2. **Document the API.** For new APIs, generate OpenAPI with `Microsoft.AspNetCore.OpenApi` and consider Scalar for the UI.
3. **Expose resources, not actions.** Use plural nouns and put the verb in the HTTP method. Searching uses query parameters on the list endpoint.
4. **Never serialize entities.** Every response goes through an explicit DTO or mapper (a "transformer").
5. **Keep the response shape consistent.** The payload goes in `data` and pagination goes in `meta`.
6. **Return errors as Problem Details.** Each error has the correct HTTP status and a unique, documented error `code`. Never return `200` with an error.
7. **Test at the HTTP level** with `WebApplicationFactory`, including the unhappy paths.

## 1. Plan endpoints before coding

Collect requirements from every consumer (web, mobile, partners). Then write an action plan for each resource:

```text
BillingCycles:  Create · Read · Update · Delete · List (status, from, to) · Invoices
```

- Not every action needs its own endpoint. For example, "favorite" can be a field on the update request.
- Stub every route first, then fill them in.

## 2. URLs and HTTP methods

| Method | Route | Meaning |
|---|---|---|
| `GET` | `/places` | Paginated list in a sensible default order; filters via query string |
| `GET` | `/places/{id}` | One resource |
| `GET` | `/places/{ids}` (`a,b,c`) | Several resources (optional) |
| `POST` | `/places` | Create with a server-generated id → `201` + `Location` |
| `PUT` | `/places/{id}` or `/places/{id}/image` | Full replacement or idempotent write to a known URL |
| `PATCH`/`POST` | `/places/{id}` | Partial update (pick one convention and document it) |
| `DELETE` | `/places/{id}`, `/places/{id}/image` | Delete a resource or sub-resource (`204`) |
| `GET` | `/places/{id}/checkins` | Sub-resource collection |

- **Use plural nouns everywhere**, in lowercase kebab-case, e.g. `/billing-cycles`.
- **Choose the method by meaning, not by CRUD action.** Use PUT for idempotent writes to a URL the client already knows, and POST when the server assigns the id.
- **Choose identifiers deliberately.** For new APIs, consider `Ulid` or `Guid.CreateVersion7()`; identifiers are not a substitute for authorization.
- **Nest at most one level.** Prefer `/checkins/{id}` over `/users/{u}/checkins/{id}`.
- **Don't create RPC URLs.** Use `GET /places?lat=..&lon=..`, not `/getPlacesByLatLon`.
- **Don't expose a bulk `DELETE /places`**.
- **Declare routes explicitly** in the `IEndpoint` class, with no convention-based magic.
- **Reuse handlers for routes that return the same data.** `/users/{id}/checkins` and `/checkins?userId=` should share one handler rather than copy-pasted logic.

## 3. Requests and responses

**Requests**
- Bodies are JSON with `Content-Type: application/json`. Don't accept form-urlencoded bodies, which lose types, and never embed JSON inside form fields. `multipart/form-data` is fine for file uploads.
- Support only the formats you need. JSON only; don't add XML formatters.
- Bind to dedicated request records (`CreateBillingCycleRequest`), never to entities, to prevent over-posting.

**Responses: use a consistent envelope**


```json
{ "data": { "id": "01J9Z3K8Q2R5T7V9X1Y3Z5A7B9", "name": "October 2026", "isClosed": false, "status": "Open", "startsAt": "2026-10-01T00:00:00Z" } }
```

```json
{
  "data": [ { "id": "01J9Z…" }, { "id": "01J9Y…" } ],
  "meta": { "page": 2, "pageSize": 20, "total": 134, "totalPages": 7 }
}
```

- Single items and collections are both wrapped in `data`. Nested relationships are wrapped in `data` too.
- Use consistent property names, such as camelCase (`JsonNamingPolicy.CamelCase`).
- Use real JSON types: booleans, numbers, ISO-8601 UTC timestamps, and enums as strings.
- Paginate every list and cap `pageSize` (e.g. max 100).
- Don't leak the server stack (turn off the Kestrel `Server` header), and set caching deliberately.

## 4. Status codes and errors

| Code | When |
|---|---|
| 200 | Successful GET/PUT/PATCH with a body |
| 201 | Created (`TypedResults.Created(location, body)`) |
| 202 | Accepted for async processing |
| 204 | Success with no body (DELETE) |
| 400 | Malformed input or validation failed |
| 401 | Not authenticated |
| 403 | Authenticated but not allowed |
| 404 | Route or resource doesn't exist |
| 405 | Method not allowed on the route |
| 409 | Conflict with current state (duplicate, concurrency) |
| 410 | Resource existed but is deleted, deactivated, or suspended |
| 500 | Unhandled server fault (never leak stack traces) |
| 503 | Temporarily unavailable (send `Retry-After`) |

Choose the statuses that match the API's documented behavior.

- **Every error has a stable, machine-readable `code`,** so clients never have to parse `detail` text.
- **Error codes are unique and documented.** Keep them all in one `ApiErrors` catalog.
- **Never return `200` with an error**.
- **Don't use `404` for everything.** Distinguish `403` and `410`, and add a code.
- **Use shared error helpers** (`Problems.NotFound(...)`) instead of building errors ad hoc.
- **Use ProblemDetails (RFC 9457) with a `code` extension** for new APIs where it fits the contract.

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.5",
  "title": "Resource not found",
  "status": 404,
  "detail": "No billing cycle exists with id 01J9Z3K8Q2R5T7V9X1Y3Z5A7B9.",
  "code": "BILLING_CYCLE_NOT_FOUND",
  "traceId": "00-…"
}
```

## 5. Minimal API implementation

### Program.cs

```csharp
using System.Text.Json;
using System.Text.Json.Serialization;
using Cysharp.Serialization.Json;                   // UlidJsonConverter (ships in the Ulid package)
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails(o => o.CustomizeProblemDetails = ctx =>
    ctx.ProblemDetails.Extensions["traceId"] = ctx.HttpContext.TraceIdentifier);
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddValidation();                   // .NET 10+
builder.Services.AddOutputCache();
builder.Services.AddAuthentication();               // chain your scheme, e.g. .AddJwtBearer(...)
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(AuthorizationPolicies.Authenticated, p => p.RequireAuthenticatedUser());

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new UlidJsonConverter());
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();                           // bare 401/404/405 → ProblemDetails
app.UseAuthentication();
app.UseAuthorization();
app.UseOutputCache();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();                               // /openapi/v1.json
    app.MapScalarApiReference();                    // /scalar
}

app.MapApplicationEndpoints();
app.Run();

public partial class Program;                       // for WebApplicationFactory<Program>
```

```bash
dotnet add package Microsoft.AspNetCore.OpenApi
dotnet add package Scalar.AspNetCore
dotnet add package Ulid      # 1.4+ includes UlidJsonConverter; adding Ulid.SystemTextJson as well causes CS0433
```

For new APIs, Scalar is an optional OpenAPI UI. Preserve an existing documentation stack unless migration is requested. Only expose the UI outside Development if explicitly agreed and protected appropriately.

### Endpoint discovery

Each resource is one class that implements `IEndpoint`. At startup the app scans the assembly and maps every such class.


```csharp
public interface IEndpoint
{
    void MapEndpoints(IEndpointRouteBuilder routeBuilder);
}

internal static class EndpointExtension
{
    public static IEndpointRouteBuilder MapApplicationEndpoints(this IEndpointRouteBuilder routeBuilder)
    {
        Type[] endpointTypes =
        [
            .. typeof(Program).Assembly
                .GetTypes()
                .Where(type => type is { IsAbstract: false, IsInterface: false } &&
                               type.IsAssignableTo(typeof(IEndpoint)))
        ];

        foreach (Type type in endpointTypes)
        {
            IEndpoint endpoint = (IEndpoint)Activator.CreateInstance(type)!;
            endpoint.MapEndpoints(routeBuilder);
        }

        return routeBuilder;
    }
}

public static class AuthorizationPolicies
{
    public const string Authenticated = "Authenticated";
}
```

Endpoint classes need a parameterless constructor because they are created with `Activator.CreateInstance`. Inject dependencies as handler parameters instead.

### Sample endpoint class

```csharp
public sealed class BillingCycleEndpoints : IEndpoint
{
    private const string CacheTag = "billing-cycles";

    public void MapEndpoints(IEndpointRouteBuilder routeBuilder)
    {
        RouteGroupBuilder group = routeBuilder.MapGroup("billing-cycles")
            .RequireAuthorization(AuthorizationPolicies.Authenticated)
            .WithName("BillingCycles")
            .WithTags("billing-cycles")
            .WithSummary("Billing Cycles endpoints")
            .WithDescription("Endpoints for Billing Cycles");

        group.MapGet("/",
                async ([AsParameters] GetBillingCyclesQuery query, IBillingCycleService service, CancellationToken ct) =>
                {
                    PagedResult<BillingCycleResponse> page = await service.ListAsync(query, ct);
                    return TypedResults.Ok(page);
                })
            .WithName("ListBillingCycles")
            .WithSummary("List billing cycles")
            .WithDescription("Retrieve a paged list of billing cycles")
            .Produces<PagedResult<BillingCycleResponse>>()
            .ProducesProblem(StatusCodes.Status500InternalServerError)
            .CacheOutput(p => p.Tag(CacheTag));

        group.MapGet("/{id}",
                async Task<Results<Ok<DataResponse<BillingCycleDetailsResponse>>, ProblemHttpResult>> (
                    Ulid id, IBillingCycleService service, CancellationToken ct) =>
                {
                    BillingCycle? cycle = await service.FindAsync(id, ct);
                    return cycle is null
                        ? Problems.NotFound(ApiErrors.BillingCycleNotFound, $"No billing cycle exists with id {id}.")
                        : TypedResults.Ok(DataResponse.From(cycle.ToDetailsResponse()));
                })
            .WithName("GetBillingCycleById")
            .WithSummary("Get billing cycle")
            .WithDescription("Retrieve a billing cycle by identifier")
            .Produces<DataResponse<BillingCycleDetailsResponse>>()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status500InternalServerError)
            .CacheOutput(p => p.Tag(CacheTag));

        group.MapPost("/",
                async (CreateBillingCycleRequest request, IBillingCycleService service,
                    IOutputCacheStore cache, CancellationToken ct) =>
                {
                    BillingCycle cycle = await service.CreateAsync(request, ct);
                    await cache.EvictByTagAsync(CacheTag, ct);
                    return TypedResults.Created($"/billing-cycles/{cycle.Id}",
                        DataResponse.From(cycle.ToDetailsResponse()));
                })
            .WithName("CreateBillingCycle")
            .WithSummary("Create billing cycle")
            .WithDescription("Create a new billing cycle")
            .Produces<DataResponse<BillingCycleDetailsResponse>>(StatusCodes.Status201Created)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status500InternalServerError);

        // PUT/PATCH and DELETE follow the same pattern; every write evicts CacheTag.
    }
}
```

Endpoint guidelines:
- **Name and document every endpoint.** Each needs its own `WithName`, plus `WithSummary`, `WithDescription`, and `Produces…`/`ProducesProblem` for every status it can return, because Scalar is built from this metadata. If an endpoint skips `WithName`, it inherits the group's name. Two such endpoints then have duplicate names, which fails at startup.
- **Keep handlers thin:** bind the request, call a service, map the result to a DTO, and return `TypedResults`. Business logic belongs in services.
- **Pass `CancellationToken` all the way down.** Never use `.Result` or `.Wait()`.
- **Malformed ids must never cause a `500`**. A `Ulid` that fails to bind already returns `400`. To return `404` instead, register a custom `ulid` route constraint and use `/{id:ulid}`.
- **Output caching:**
  - Every write must call `EvictByTagAsync(CacheTag)`.
  - The default policy does **not** cache authenticated requests, so `CacheOutput` alone does nothing on an authorized group.
  - To cache authorized responses, use a custom policy that varies by user. Never share one user's cached response with another user.
- **Validation:** on .NET 10, `AddValidation()` validates DataAnnotations on minimal API parameters. On .NET 8/9, use an endpoint filter that returns `TypedResults.ValidationProblem(errors)`.

### Envelopes, transformers, and error helpers

```csharp
public sealed record DataResponse<T>(T Data);
public static class DataResponse
{
    public static DataResponse<T> From<T>(T data) => new(data);
}

public sealed record PaginationMeta(int Page, int PageSize, int Total, int TotalPages);
public sealed record PagedResult<T>(IReadOnlyList<T> Data, PaginationMeta Meta);

public static class BillingCycleMappings              // the "transformer"
{
    public static BillingCycleDetailsResponse ToDetailsResponse(this BillingCycle c) => new(
        c.Id,
        c.Name,
        IsClosed: c.Status is BillingCycleStatus.Closed or BillingCycleStatus.LegacyArchived, // hide schema changes
        c.Status,
        c.StartsAt);
}

public static class ApiErrors                          // unique, documented codes
{
    public const string BillingCycleNotFound = "BILLING_CYCLE_NOT_FOUND";
    public const string BillingCycleGone = "BILLING_CYCLE_GONE";
    public const string InvalidEmbed = "INVALID_EMBED";
    public const string InternalError = "INTERNAL_ERROR";
}

public static class Problems
{
    public static ProblemHttpResult NotFound(string code, string detail) =>
        TypedResults.Problem(detail: detail, statusCode: StatusCodes.Status404NotFound,
            title: "Resource not found", extensions: new Dictionary<string, object?> { ["code"] = code });
}
```

- **Never serialize entities directly.** It causes problems with performance, display, security (leaked passwords and tokens), and stability (schema changes break clients).
- **Transformers list their fields and types explicitly** and are shared by every endpoint that returns the resource.
- **Keep external field names and values stable when the schema changes.** Map renamed or legacy values inside the transformer.
- **`GlobalExceptionHandler : IExceptionHandler`** logs the exception and returns a generic `500` ProblemDetails with `code = ApiErrors.InternalError`. It never includes exception messages or stack traces.

## 6. Relationships: optional embedding

Sub-resources alone cause N+1 requests. Foreign-key arrays and side-loading leave clients to stitch data together. Use optional embedding instead:

- **Opt-in embedding:** clients request related data with `?embed=invoices,owner`. Nested embeds use dot notation, e.g. `embed=owner.team`.
- **Whitelist public embed names** and map them to navigation properties. Return `400` with `INVALID_EMBED` for unknown names.
- **Eager-load what was requested** with EF Core `Include` or projections, to avoid N+1 queries.
- **Wrap embedded collections in `{ "data": [...] }`** so they can carry their own `meta`.

## 7. Testing

Use `WebApplicationFactory<Program>` with xUnit to make real HTTP calls. Write at least one test per action per resource, and one for each guard clause:


```csharp
public class BillingCycleApiTests(WebApplicationFactory<Program> factory)
    : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Get_unknown_billing_cycle_returns_404_problem_with_code()
    {
        var response = await _client.GetAsync($"/billing-cycles/{Ulid.NewUlid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("BILLING_CYCLE_NOT_FOUND", problem.GetProperty("code").GetString());
    }
}
```

Cases you must cover:
- The happy path for each verb, with the correct status code and a `Location` header on create.
- Missing fields or wrong value types return `400` with validation errors.
- A malformed or unknown id returns `400`/`404`, never `500`.
- A search with no matches returns `200` and `"data": []`.
- The `data` envelope is present, and every property exists with the expected JSON type.
- Pagination `meta` is present and `pageSize` is capped.
- Errors include `code`, and `401`, `403`, and `410` are returned where applicable.
- `embed` works for each allowed name and rejects unknown names.

Configure base URLs and other environment-specific settings through configuration or `WithWebHostBuilder(b => b.ConfigureTestServices(...))`, never hard-coded.

## Review checklist

Adapt this checklist to the project's existing conventions and API contracts.

- [ ] There is one `IEndpoint` class per resource, discovered by `MapApplicationEndpoints`, with a parameterless constructor.
- [ ] Every endpoint has a unique `WithName`, plus `WithSummary`, `WithDescription`, and `Produces`/`ProducesProblem` for each status it can return.
- [ ] Routes and identifiers follow the API's documented conventions.
- [ ] The HTTP verb and success status fit the semantics. Creates return `Location`.
- [ ] Request records are separate from entities, and every response goes through a transformer (DTO).
- [ ] Responses use `DataResponse<T>`/`PagedResult<T>`; JSON is camelCase with string enums; lists are paginated with a capped page size.
- [ ] Errors are ProblemDetails with a unique catalogued `code`. There is no `200` with an error, and nothing internal leaks.
- [ ] Embeds go through a whitelist and are eager-loaded.
- [ ] Writes evict the output-cache tag, and caching of authenticated responses varies by user.
- [ ] OpenAPI documentation matches the project's existing documentation stack.
- [ ] HTTP-level tests cover every action, each guard clause, empty searches, and JSON types.
