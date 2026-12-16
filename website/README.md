# Website

Static Astro and Tailwind showcase. Run all Node commands from this directory using Node.js 24 LTS. Skill details and installation instructions are read from the canonical repository Markdown at build time; keep the parent repository available. No database or server adapter is required.

```bash
npm ci
npm run dev
npm run check
npm run build
npx playwright install chromium
npm test
```

The public site is <https://hard-rox.github.io/dotnet-rest-api>. The default development URL is `http://localhost:4321`, with no project prefix. `npm run preview` serves the production build at the `/dotnet-rest-api` base path. Browser tests start a separate production preview on port 4322 and cover desktop/mobile, both themes, theme persistence, copy success/failure, links, screenshots, and WCAG A/AA checks. Screenshots and failure traces are written to the ignored `test-results/` directory.

To run browser tests against an already-running development server, build first and set these environment variables (PowerShell shown):

```powershell
npm run build
$env:PLAYWRIGHT_BASE_URL = 'http://localhost:4321/'
$env:PLAYWRIGHT_DEV_SERVER = '1'
npm test
```

The tests use the development server's base path and check the build-only 404 page and sitemap in `dist/`. Set only `PLAYWRIGHT_BASE_URL` when testing an existing production preview.

All styling uses Tailwind utilities, with the official Typography plugin for generated Markdown. `src/styles/tailwind.css` defines the semantic light/dark theme color variables and Tailwind tokens. Primary actions use .NET purple (`#512BD4`); light, dark, and system modes remain available.

## Astro documentation MCP

The root `.mcp.json` configures the official remote Astro Docs server at <https://mcp.docs.astro.build/mcp>. In VS Code, review the workspace trust and MCP tool approvals. Start or enable `astroDocs` in the intended Copilot session and request an Astro documentation search. Inspect an actual MCP tool response before claiming the connection is verified. No credentials or local proxy are needed. This development connection is not part of the website runtime or CI.

## GitHub Pages

The single website workflow validates every pull request. Publication is opt-in: select **Settings > Pages > Source > GitHub Actions** and set the repository Actions variable `DEPLOY_PAGES` to `true`. Pushes to `main` and manual runs on `main` then deploy after the browser tests pass.

The production URL defaults to `https://hard-rox.github.io/dotnet-rest-api` without a trailing slash. The build derives the base path from `SITE_URL`; override it with the repository Actions variable only when deploying elsewhere. The canonical URL and Open Graph URL omit the trailing slash. Astro's `trailingSlash: 'ignore'` does not enforce one, though GitHub Pages may normalize directory URLs such as skill pages to a trailing slash. For a local override, set `SITE_URL` before both build and tests.

## Content and assets

`src/lib/content.ts` loads the five skills, validates their metadata, and renders local reference links to GitHub source. Installation sections are selected from the root README using Markdown tokens. Presentation labels and example prompts live alongside that loader. Screenshots are imported from `docs/screenshots/` and optimized by Astro without modifying the original files. Skill licenses and attribution remain in their original locations.

Examples target .NET 10 where stated; do not imply every consumer requires that framework. Preserve the verification caveats documented in the root README when changing screenshot captions.
