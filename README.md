# ASP.NET Core REST API skills

Five independently installable [Agent Skills](https://agentskills.io/) for ASP.NET Core REST APIs:

| Skill | Use |
|---|---|
| [minimal-rest-api](skills/minimal-rest-api/SKILL.md) | Create or change Minimal API endpoints. |
| [mvc-rest-api](skills/mvc-rest-api/SKILL.md) | Create or change endpoints in controller-based APIs. |
| [rest-review](skills/rest-review/SKILL.md) | Review existing Minimal API or MVC endpoints without changing code. |
| [rest-init](skills/rest-init/SKILL.md) | Initialize a new Minimal API project and its supporting infrastructure. |
| [rest-convert](skills/rest-convert/SKILL.md) | Convert selected controllers to Minimal APIs while preserving contracts. |

The skills follow the target project's instructions, architecture, dependencies, and API contracts. They do not require migrating controllers or changing existing response formats. Examples target .NET 10 where stated and require adaptation for earlier frameworks; they are illustrative, not complete applications.

Browse the [ASP.NET Core REST API skills website](https://hard-rox.github.io/dotnet-rest-api) for installation guidance and details for each skill.

## Install

After this repository is published, run from the project where the skills are needed. Select one or more names:

```bash
npx skills add hard-rox/dotnet-rest-api --skill minimal-rest-api rest-review
```

The installer detects available agents or prompts for them. It requires Node.js 22.20 or later, Git, and network access. Installing skills does not require the .NET SDK; implementing and testing .NET code does.

To select GitHub Copilot, Claude Code, and Cursor without prompts:

```bash
npx skills add hard-rox/dotnet-rest-api --skill rest-init rest-convert -a github-copilot -a claude-code -a cursor -y
```

Choose only the agent identifiers you use. Other compatible agents are listed in the [installer's supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Add `-g` for a personal installation across projects. The installer normally uses symlinks for agent-specific locations; add `--copy` if symlinks are unavailable. To target every supported agent instead, add `--agent '*' -y`; this may create directories for agents you do not use.

For reproducible installation, pin a published tag or commit, for example after `v1.0.0` exists:

```bash
npx skills add hard-rox/dotnet-rest-api@v1.0.0 --skill minimal-rest-api -a github-copilot -y
```

Commit the consumer project's generated `skills-lock.json` and restore with `npx skills install`. Review source changes before updating with `npx skills update minimal-rest-api`. Use `npx skills list` to inspect installed skills, `npx skills check` to check for updates, and `npx skills remove minimal-rest-api` to remove it. Add `-g` when managing a global installation.

## Migrate from aspnet-rest-api

The former `aspnet-rest-api` skill was replaced; updating it does not automatically install the five new skills. Remove the old installation and install the new skills that match your workflows:

```bash
npx skills remove aspnet-rest-api -y
npx skills add hard-rox/dotnet-rest-api --skill minimal-rest-api mvc-rest-api rest-review rest-init rest-convert -y
```

Use the same project or global scope as the old installation, adding `-g` to both commands for a global installation. Review and commit the updated project `skills-lock.json`. For manual installations, remove the old copied directory and copy the desired new directories instead.

## Manual installation

Without Node.js, download or clone this repository after it is published and copy each desired directory under `skills/`, including its `references`, `NOTICE.md`, and `LICENSE`, to an agent-supported skill location. Project locations include `.agents/skills/` for Copilot and Cursor and `.claude/skills/` for Claude Code. Consult the agent's documentation for personal locations and discovery behavior. Update or remove copied directories manually; manual installations are not tracked by the CLI lockfile. Agents without native skill discovery can be asked to read the copied `SKILL.md` and referenced files directly.

## Use

Ask for the appropriate workflow explicitly, for example: "Review these controllers using rest-review" or "Add a Minimal API endpoint using minimal-rest-api." Skill descriptions guide automatic discovery, but loading and explicit invocation vary by agent; some agents may need a new session after installation. Installer discovery alone does not establish that an agent loaded a skill.

### Example prompts

| Skill | Prompt |
|---|---|
| `minimal-rest-api` | Use `minimal-rest-api` to add a paginated products endpoint. |
| `mvc-rest-api` | Use `mvc-rest-api` to add a books controller following the existing API conventions. |
| `rest-review` | Use `rest-review` to review my controllers and report REST and HTTP test gaps without editing files. |
| `rest-init` | Use `rest-init` to create a new .NET Minimal API project with OpenAPI and Scalar. |
| `rest-convert` | Use `rest-convert` to migrate the selected controller to Minimal APIs without changing its HTTP contract. |

### Skills in action

All five skills were installed and invoked in temporary ASP.NET Core projects using GitHub Copilot CLI 1.0.114. They initialized an API, reviewed and converted a controller, and created MVC and Minimal API endpoints. Both projects built and passed HTTP smoke checks; the conversion needed a follow-up to add a missing namespace import. The screenshots below show separate VS Code sessions. The Minimal API and conversion sessions shown did not verify HTTP behavior.

Copilot loads the requested `rest-review` skill:

![Copilot loads the rest-review skill to review a controller](docs/screenshots/rest-review-invocation.png)

The review checks the sample API and its OpenAPI document:

![Copilot checks the API and OpenAPI document during the review](docs/screenshots/rest-review-http-checks.png)

Copilot reads `minimal-rest-api` and adds a books endpoint:

![Copilot reads the Minimal API skill and summarizes the books endpoint](docs/screenshots/minimal-rest-api-invocation.png)

Copilot reads `mvc-rest-api` and creates a books controller:

![Copilot reads the MVC skill and creates a books controller](docs/screenshots/mvc-rest-api-invocation.png)

Copilot consults `rest-init` references while initializing a project:

![Copilot reads initialization references and sets up a Minimal API project](docs/screenshots/rest-init-invocation.png)

Copilot consults `rest-convert` and creates a Minimal API endpoint:

![Copilot reads the conversion reference and creates endpoint files](docs/screenshots/rest-convert-invocation.png)

## Contributing and license

The Astro and Tailwind showcase is live at [hard-rox.github.io/dotnet-rest-api](https://hard-rox.github.io/dotnet-rest-api). Its source, local development steps, and GitHub Pages workflow are documented in [website/](website/README.md).

See [CONTRIBUTING.md](CONTRIBUTING.md). Original project material is available under the [MIT license](LICENSE). See the bundled [attribution](skills/minimal-rest-api/NOTICE.md) for the guidance's inspiration.
