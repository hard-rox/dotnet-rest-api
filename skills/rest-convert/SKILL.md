---
name: rest-convert
description: >
  Convert selected ASP.NET Core MVC controller endpoints to Minimal APIs when
  explicitly requested. Use for controller-to-Minimal-API migration with
  contract-preserving endpoint discovery and necessary supporting wiring.
license: MIT
compatibility: ASP.NET Core projects; preserve existing target framework and contracts.
---

# Convert Controllers to Minimal APIs

Only convert controllers or actions explicitly selected by the user. Preserve routes, HTTP methods, status codes, headers, serialization, validation and error shapes, authorization, dependencies, and observable behavior. Ask before an unavoidable breaking contract change. Do not upgrade the framework, replace dependencies, or migrate unrelated endpoints by default. Consult [REST practices](./references/book-practices.md), the [detailed practice guide](./references/book-practices-guide.md), and [attribution](./NOTICE.md).

## Workflow

1. Inspect the target framework, hosting setup, selected controllers, routes and constraints, filters, model binding, validation, content negotiation, serialization, authentication and authorization, exception handling, API versioning, OpenAPI, caching, and tests. Identify unselected controllers and other MVC consumers.
2. Inventory existing endpoint contracts and record behavioral edge cases. Add or run characterization tests for success, failure, authorization, headers, response bodies, content types, and routing before changing the implementation. Note behavior that Minimal APIs cannot reproduce directly with existing dependencies.
3. Map each selected action explicitly to the corresponding Minimal API route and method. Reuse services, request and response types, policies, and existing error handling; translate controller-specific filters and binding behavior to equivalent endpoint filters, middleware, or handlers. Preserve route names and documentation where clients or link generation depend on them.
4. Wire only the necessary infrastructure into the existing startup. When appropriate use the endpoint discovery pattern below; adapt it to existing registration rather than creating duplicate registrations. Keep MVC services and controller mapping while any controller or other MVC feature still needs them.
5. Remove only converted actions after their replacement is verified. Run before-and-after HTTP tests, build, and check OpenAPI and route conflicts. Report remaining controllers, verification, limitations, and any approved contract changes.

## Endpoint discovery pattern

For a project without an existing equivalent, define `IEndpoint.MapEndpoints(IEndpointRouteBuilder)` and a `MapApplicationEndpoints` extension that discovers concrete `IEndpoint` classes in the intended assembly, creates them with parameterless constructors, and calls `MapEndpoints`. Map explicit routes within each resource class; inject dependencies into handlers. Register the extension after the required middleware. A complete example is in [endpoint discovery](./references/endpoint-discovery.md).

## Migration checks

- Compare binding sources, nullability, default values, validation, content negotiation, and automatic MVC error behavior; Minimal APIs do not automatically reproduce every controller convention.
- Preserve filter order and authorization semantics, including anonymous access, per-action policies, challenge and forbid behavior. Confirm exception handlers and error codes on middleware-generated responses.
- Preserve route constraints, trailing-slash behavior, names, generated links, OpenAPI metadata, and cache policies. Check for duplicate routes during incremental migration.
- Compare responses over HTTP, including status, headers, media type, body and JSON types, for valid requests and every relevant failure. Never claim compatibility solely because the new code compiles.
