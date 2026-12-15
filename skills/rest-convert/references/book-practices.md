# REST API practices

Use these principles alongside the target project's existing contracts and requirements.

- Model endpoints around resources and use HTTP methods according to their semantics.
- Design request and response contracts explicitly; avoid exposing persistence models directly.
- Use predictable status codes and machine-readable errors without leaking internal details.
- Paginate collections with documented limits and stable ordering.
- Make related data available deliberately, and limit and validate requested expansions.
- Test endpoints through HTTP, covering success, invalid input, authorization, and missing resources.
- Preserve existing clients when changing internal models or implementation details.

These practices are informed by Phil Sturgeon's *Build APIs You Won't Hate* and adapted to ASP.NET Core. See [NOTICE](../NOTICE.md).
