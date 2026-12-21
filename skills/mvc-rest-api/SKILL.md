---
name: mvc-rest-api
description: >
  Design and implement ASP.NET Core controller-based REST endpoints. Use when
  adding or changing API endpoints in an established MVC controller project or
  when controllers are explicitly requested; do not convert to Minimal APIs.
license: MIT
compatibility: ASP.NET Core MVC; adapt examples to the project's target framework.
---

# MVC REST APIs

Follow the user's requirements, repository instructions, existing controllers, services, dependencies, and HTTP contracts. Do not migrate controllers to Minimal APIs unless explicitly requested. Consult [REST practices](./references/book-practices.md), the [detailed practice guide](./references/book-practices-guide.md), [controller examples](./references/controllers.md), and [attribution](./NOTICE.md).

## Workflow

1. Inspect target framework, controller conventions, routes, serialization, validation, authorization, OpenAPI configuration, and HTTP tests.
2. Plan resource operations, request and response contracts, filters, relationships, and authorization. Reuse existing infrastructure instead of introducing a competing pattern.
3. Implement controller actions with dependency-injected services and explicit DTO mapping; keep business logic out of controllers. Document actual response types and statuses.
4. Test the changed HTTP success and failure paths and report verification and assumptions.

## Design and implementation

- Use lowercase plural resource routes, meaningful HTTP verbs, query filters, and shallow nesting. POST creates server-assigned identifiers and returns 201 with `Location`; PUT replaces a resource, PATCH partially updates it, and DELETE normally returns 204. Respect established contracts.
- Bind request DTOs, not entities; return explicit response DTOs and avoid leaking persistence or sensitive fields. For new APIs without an existing contract, use a consistent `data` envelope and `meta` for paginated collections, stable ordering, a capped page size, camelCase, proper JSON types, and string enums.
- Apply existing authentication and authorization policies. Return suitable 400, 401, 403, 404, 409, 410, 500, and 503 statuses as applicable. Use documented Problem Details and stable machine-readable error codes when consistent with the API contract, including automatic model validation and framework-generated errors. Never return exception details to clients.
- Support optional relationship embedding only when needed: whitelist names, reject unknown ones, authorize access, and eager-load requested data. Avoid N+1 queries.
- Configure caching deliberately; invalidate entries on writes and ensure private responses are not shared across identities. Default output-cache policies do not cache authenticated requests.
- Preserve existing documentation tooling and document each action's real responses and authorization. Use cancellation tokens through asynchronous calls. Choose framework-supported validation and package versions.

## Verification

Use the project's HTTP test conventions, such as `WebApplicationFactory<Program>`. Cover each changed action and guard clause, creation `Location`, malformed and missing IDs, validation and authorization failures, empty results, JSON types, pagination limits, supported embeds, and cache behavior as applicable. Verify documentation matches observed responses.
