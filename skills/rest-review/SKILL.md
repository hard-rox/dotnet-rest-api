---
name: rest-review
description: >
  Review or audit existing ASP.NET Core REST endpoints against REST practices.
  Use for read-only analysis of Minimal APIs or MVC controllers, HTTP contracts,
  security, documentation, and tests; do not implement changes during a review.
license: MIT
compatibility: ASP.NET Core projects using Minimal APIs or MVC controllers.
---

# REST API Review

Analyze the requested endpoints without modifying files. If the user subsequently requests fixes, treat implementation as a separate task and follow the project's architecture. Existing contracts and explicit requirements take precedence over defaults. Consult [REST practices](./references/book-practices.md), the [detailed practice guide](./references/book-practices-guide.md), and [attribution](./NOTICE.md).

## Review workflow

1. Establish scope and inspect the target framework, repository instructions, routes, startup and middleware, contracts, authorization, dependencies, and HTTP tests. Include both Minimal API mappings and controller attributes where relevant.
2. Trace each in-scope route to its handler, service, response mapping, validation, and error handling. Inspect OpenAPI and test evidence rather than relying solely on attributes or comments.
3. Compare behavior with the checklist below, the public contract, and the project's documented conventions. Distinguish an actual bug or contract breach from an optional design improvement or an intentional compatibility choice.
4. Report actionable findings ordered by severity, with file and line evidence, the affected behavior, risk, and a concrete recommendation. State assumptions and test gaps; if there are no findings, say so. Do not claim behavior was verified without evidence.

## Checklist

- Routes use consistent resource nouns and nesting; HTTP methods, idempotency, status codes, and creation `Location` match actual behavior and documented contracts.
- Requests use explicit contracts and prevent over-posting; responses do not leak persistence models, secrets, or implementation details. Field names, types, enum representations, and time zones are consistent.
- Collections have appropriate stable ordering, bounded pagination, and predictable empty results. Filters and optional embeds are validated, authorized, and loaded efficiently.
- Validation, malformed identifiers, authentication, authorization, missing or gone resources, concurrency conflicts, and server failures return suitable statuses. Problem Details and documented stable codes are consistent where required, including middleware-generated responses; exceptions never expose internals.
- Caching is deliberate, invalidated on writes, and never shares private results across users. Check actual output-cache policies rather than assuming authenticated responses are cached.
- Endpoint names are unique and OpenAPI describes actual statuses, headers, request and response types, and authorization.
- HTTP-level tests cover relevant success and failure paths, JSON shapes, pagination, embedding, security, and cache behavior. Identify missing or misleading coverage.
