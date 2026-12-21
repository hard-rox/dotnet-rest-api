# REST API practices

Use these principles alongside the target project's existing contracts and requirements.

- Seed development and test environments with realistic synthetic data, and protect production data from destructive seed operations.
- Plan routes around consumer workflows and resources; use HTTP methods according to their safety and idempotency semantics.
- Define request and response contracts explicitly, with correct JSON types, validation, and deliberate mapping from persistence models.
- Use status codes to describe the HTTP outcome and stable machine-readable error codes for application-specific details; do not expose internals.
- Paginate collections with documented limits and deterministic ordering.
- Offer related data deliberately, with bounded and validated expansion choices rather than loading every relationship by default.
- Test observable behavior over HTTP, including success, invalid input, authorization, missing resources, and response shape.
- Preserve existing client contracts when internal models, storage, or implementation details change.

These practices are informed by Phil Sturgeon's *Build APIs You Won't Hate* and adapted to ASP.NET Core. See the [practice guide](./book-practices-guide.md) for examples and the [NOTICE](../NOTICE.md) for attribution.
