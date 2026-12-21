---
name: minimal-rest-api
description: >
  Design and implement ASP.NET Core Minimal API endpoints using REST principles.
  Use for new resources or endpoint changes in Minimal API projects, or when
  Minimal APIs are explicitly requested. Do not migrate existing controllers.
license: MIT
compatibility: ASP.NET Core; adapt examples to the project's target framework.
---

# Minimal REST APIs

Follow the user's requirements, repository instructions, existing architecture, dependencies, and API contracts before the defaults below. Use this skill to implement endpoints, not to initialize a project, perform a standalone review, or convert controllers. For an established MVC project, preserve its controller architecture unless conversion is explicitly requested.

Consult the bundled [REST practices](./references/book-practices.md), [detailed practice guide](./references/book-practices-guide.md), [Minimal API examples](./references/minimal-api.md), and [attribution](./NOTICE.md). Examples are illustrative, target .NET 10 where stated, and require adaptation to earlier versions.

## Workflow

1. Inspect the target framework, routes, dependencies, authentication, existing response contracts, and HTTP tests.
2. Plan each resource's operations, filters, relationships, and authorization with the consumers. Define routes before implementing handlers.
3. Implement and document the requested endpoints, reusing existing project patterns; add only the supporting code necessary for the change.
4. Run HTTP-level success and failure tests and report changes, verification, and unverified assumptions.

## Resource and HTTP design

- Use lowercase plural resource nouns, typically kebab-case: `/billing-cycles`, `/billing-cycles/{id}`, and `/billing-cycles/{id}/invoices`. Prefer one level of nesting and use query parameters for filtering or searching, not RPC-style URLs.
- Use GET to read, POST when the server creates an identifier, PUT for a complete replacement or idempotent write to a known URL, PATCH for partial changes, and DELETE for deletion. Do not expose an unrestricted bulk DELETE by default. Share handlers where routes return the same data.
- For a new API consider ULIDs or version 7 GUIDs, but never treat an identifier as authorization. `Guid.CreateVersion7()` requires .NET 9 or later.
- Return semantics appropriate to the contract: 200 for a response body, 201 with `Location` for a creation, 202 for accepted asynchronous work, and 204 for a bodyless success. Distinguish invalid requests, authentication and authorization failures, missing or gone resources, conflicts, and server failures; return `Retry-After` for temporary unavailability when appropriate.

## Contracts and behavior

- Bind JSON bodies to dedicated request types; do not bind or serialize persistence entities. Map responses explicitly to DTOs and preserve externally visible field names and values across schema changes. Use multipart only where needed for uploads.
- For a new API with no established contract, use a `data` envelope for single items and lists, with pagination metadata in `meta`. Use camelCase, proper JSON types, string enums, UTC timestamps, a stable default ordering, and a capped page size. Preserve existing response shapes in established APIs.
- Return documented Problem Details with stable, machine-readable error codes for new APIs when compatible with the contract. Centralize codes and helpers, and handle framework-generated validation, binding, authorization, routing, and exception responses as well as application errors. Never expose stack traces or return 200 for an error. Verify actual middleware output rather than assuming it contains a code.
- Support optional embedding only when needed: whitelist public `embed` names, reject unknown names, eager-load requested relations, and wrap embedded collections consistently. Avoid N+1 queries.
- Configure caching deliberately. The default output-cache policy does not cache authenticated responses. If caching them is justified, use a policy that varies by identity and authorization context and invalidate relevant entries after writes; never share private results between users.

## Minimal API implementation

- Follow the existing registration and route organization. For new APIs, consider one `IEndpoint` per resource, explicitly map each route, and discover endpoint classes as shown in the bundled examples. Inject services into handlers; discovered classes created by `Activator.CreateInstance` need parameterless constructors.
- Keep handlers thin, pass cancellation tokens through asynchronous calls, and avoid blocking on tasks. Name and document each endpoint with its actual response types and statuses. Ensure names are unique.
- Reject malformed identifiers as a documented client error, never a 500. Use framework-compatible validation and handle errors consistently. `AddValidation()` requires .NET 10; for earlier targets use the project's validation mechanism or an endpoint filter.
- Keep existing OpenAPI tooling. For a new API, consider `Microsoft.AspNetCore.OpenApi` and an optional Scalar UI; protect any documentation exposed outside development. Disable the Kestrel server header when appropriate.

## Verification

Use the project's HTTP test conventions, such as `WebApplicationFactory<Program>`. Cover each changed action and guard clause, successful creation with `Location`, malformed and missing identifiers, validation and authorization failures, empty searches, response JSON types and envelopes, pagination limits, supported embeds, and cache isolation or invalidation where applicable. Check OpenAPI metadata against observed behavior.
