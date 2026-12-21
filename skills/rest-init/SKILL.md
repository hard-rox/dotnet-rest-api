---
name: rest-init
description: >
  Initialize a new ASP.NET Core Minimal REST API project when explicitly asked.
  Use for project creation, compatible package installation, OpenAPI and Scalar,
  endpoint discovery, response models, and Problem Details boilerplate.
license: MIT
compatibility: ASP.NET Core; examples target .NET 10 and require adaptation for earlier versions.
---

# Initialize a Minimal REST API

Use this workflow when the user requests a new ASP.NET Core API project. Follow repository instructions and avoid overwriting existing files. Do not assume a database, authentication scheme, deployment environment, or framework upgrade. For a requested conversion of existing controllers, preserve their contracts and use a conversion workflow instead. Consult [REST practices](./references/book-practices.md), the [detailed practice guide](./references/book-practices-guide.md), [bootstrap examples](./references/bootstrap.md), [endpoint discovery](./references/endpoint-discovery.md), and [attribution](./NOTICE.md).

## Workflow

1. Inspect the workspace, available .NET SDKs, target framework, solution layout, naming and package conventions, and user requirements. Choose an installed, supported target or explain the missing prerequisite. Do not overwrite an existing project.
2. Create the project in the agreed location using an appropriate `dotnet new web` template and target framework. Add it to the solution if appropriate. Install compatible versions of `Microsoft.AspNetCore.OpenApi` and, when requested or for a new default project, `Scalar.AspNetCore`. Match package versions to the target framework; preserve central package management where used.
3. Configure OpenAPI and the optional Scalar UI, endpoint mapping and discovery, response DTO/envelope models, centralized error codes and Problem Details helpers, and generic exception handling. Use the bundled examples as a starting point, adapted to the target. Register a real authentication scheme only if required; never enable a policy that cannot authenticate requests.
4. Add an illustrative resource endpoint or the user's requested initial endpoint. Validate actual application, binding, validation, status-code, authentication and exception error responses; adding Problem Details alone does not guarantee every framework-generated error has a stable code. Provide custom handling where the chosen contract requires it.
5. Build and run HTTP smoke tests for a successful request and error handling, including documentation endpoints where enabled. Report commands, endpoints, assumptions, and any unverified behavior.

## Defaults for a new API

- Use explicit resource routes and verbs, request DTOs, explicit response DTOs, bounded list pagination, and stable ordering. Use a consistent `data` envelope and `meta` for collections when no other contract is specified.
- Return meaningful HTTP status codes and documented, stable error codes in Problem Details; do not leak exceptions. Document each endpoint's actual behavior in OpenAPI. Limit documentation UI exposure appropriately.
- Target framework determines available APIs. `AddValidation()` requires .NET 10 and its compatible package; earlier versions need the project's validation mechanism or an endpoint filter. `Guid.CreateVersion7()` requires .NET 9 or later. Do not add a package merely because an unrelated example uses it.
- Output caching is optional. The default policy does not cache authenticated requests; a custom identity-aware policy and write invalidation are required before caching private data.
