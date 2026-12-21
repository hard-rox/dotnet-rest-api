# API Practices: Examples and Rationale

This guide summarizes ideas informed by Phil Sturgeon's *Build APIs You Won't Hate*, adapted for current ASP.NET Core projects. Examples are original and illustrative; fit them to the target framework, existing architecture, and client contract. See [NOTICE](../NOTICE.md) for attribution.

## 1. Seed Safe, Useful Data

**Practice:** Use synthetic data with realistic shapes and relationships. Make destructive seeding unavailable in production.

**Example:**

```csharp
if (app.Environment.IsProduction())
{
    throw new InvalidOperationException("Development seeding is disabled in production.");
}
```

**Problem solved:** Repeatable test data speeds development and avoids exposing customer data or accidentally truncating production tables.

## 2. Plan Routes from User Workflows

**Practice:** List the resource operations, filters, relationships, and authorization needs before implementing handlers. Keep routes resource-oriented and predictable.

**Example:** A places feature might define `GET /places`, `GET /places/{id}`, `POST /places`, and `GET /places/{id}/check-ins`; location search belongs in query parameters such as `GET /places?near=...` rather than an RPC-style route.

**Problem solved:** An explicit route plan reveals missing operations early and prevents inconsistent or duplicated endpoints.

## 3. Match HTTP Methods to Their Semantics

**Practice:** Use POST when the server assigns a new resource identifier, PUT for a complete replacement at a known URL, PATCH for a partial change, and DELETE to remove a resource. Design PUT operations to be repeatable with the same result.

**Example:** `POST /places` creates a place and can return `201 Created` with a `Location` header; `PUT /places/{id}` replaces that place and should not create a second copy when retried.

**Problem solved:** Correct method semantics make retries, caching, client behavior, and API documentation more reliable.

## 4. Define Typed Request and Response Contracts

**Practice:** Bind requests to explicit DTOs, validate them, and return deliberate response shapes with correct JSON types.

**Example:**

```csharp
public sealed record CreatePlaceRequest(string Name, decimal Latitude, decimal Longitude);
public sealed record PlaceResponse(Guid Id, string Name, decimal Latitude, decimal Longitude);
```

**Problem solved:** Explicit contracts prevent ambiguous stringly typed input, accidental over-posting, and clients depending on database implementation details.

## 5. Map Persistence Models at the API Boundary

**Practice:** Select and map only fields intended for clients. Keep the public field names stable when internal property or column names change.

**Example:** Map an internal `Place.WebsiteUrl` property to the established response field `website`, and omit fields such as internal moderation notes or credential material.

**Problem solved:** Boundary mapping reduces sensitive-data leaks and lets storage evolve without breaking clients.

## 6. Pair HTTP Status with Stable Error Details

**Practice:** Choose a status that describes the HTTP outcome and include a documented machine-readable code for application-specific handling. Keep exception details and secrets out of responses.

**Example:** Return `400 Bad Request` with Problem Details and an extension such as `code: "place.invalid_coordinates"` for invalid coordinates; use `404 Not Found` when the requested place does not exist.

**Problem solved:** Clients can distinguish failure cases without parsing message text, while operators avoid leaking internal diagnostics.

## 7. Test the API over HTTP

**Practice:** Exercise routes through an HTTP client, covering representative successful and failing requests, status, headers, and response shape.

**Example:** With `WebApplicationFactory`, send `GET /places/missing` and assert both `404 Not Found` and the documented error code in the response body.

**Problem solved:** HTTP-level tests catch routing, serialization, middleware, and status-code regressions that isolated method tests can miss.

## 8. Bound and Stabilize Collection Responses

**Practice:** Paginate collections, cap caller-selected page sizes, and use deterministic ordering with a unique tie-breaker.

**Example:** Order places by `Name` and then `Id`, accept a bounded `pageSize`, and return the effective page size and a continuation token in collection metadata.

**Problem solved:** Bounded, stable pages avoid unbounded responses and reduce duplicates or omissions as clients traverse a changing collection.

## 9. Make Related Data an Explicit Choice

**Practice:** Provide useful sub-resources and, where needed, allow only documented, bounded expansions. Avoid loading every relationship by default; batch or project data to prevent N+1 database queries.

**Example:** Accept `?include=owner` only when `owner` is allowlisted, reject unknown include names, and limit expanded collection sizes.

**Problem solved:** Clients can fetch the data they need without either a burst of per-resource requests or oversized responses containing irrelevant data.

## 10. Preserve the Public Contract Across Internal Changes

**Practice:** Treat routes, status codes, headers, JSON names and types, and error formats as client-facing contracts. Add or change behavior compatibly, or version and communicate a breaking change.

**Example:** Rename a database column from `website` to `website_url` while continuing to serialize the established JSON property `website`.

**Problem solved:** Decoupling API contracts from implementation prevents routine schema changes from breaking deployed clients.
