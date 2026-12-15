# Minimal API endpoint discovery

Use this pattern for a new project when one class per resource fits. Existing projects should retain their registration conventions. Define the following in a source file included by the project:

```csharp
public interface IEndpoint
{
    void MapEndpoints(IEndpointRouteBuilder routes);
}

public static class EndpointExtension
{
    public static IEndpointRouteBuilder MapApplicationEndpoints(this IEndpointRouteBuilder routes)
    {
        var endpointTypes = typeof(Program).Assembly.GetTypes()
            .Where(type => !type.IsAbstract && !type.IsInterface &&
                           typeof(IEndpoint).IsAssignableFrom(type));

        foreach (Type type in endpointTypes)
        {
            var endpoint = (IEndpoint)Activator.CreateInstance(type)!;
            endpoint.MapEndpoints(routes);
        }

        return routes;
    }
}
```

Each discovered class needs an accessible parameterless constructor. Inject application dependencies into route handlers. Explicitly map and uniquely name routes; include only assemblies intended for discovery.
