# ASP.NET Core REST API skill

An [Agent Skills](https://agentskills.io/) skill for designing, implementing, and reviewing ASP.NET Core REST APIs. It covers resource design, HTTP semantics, DTOs, pagination, errors, caching, OpenAPI, and HTTP-level testing.

The skill follows the target project's instructions, architecture, and existing API contracts. Its Minimal API and Scalar examples are defaults for new work, not a requirement to migrate an existing project. Examples target .NET 10 and require adaptation for older frameworks; they are illustrative, not a complete application.

## Install

After this repository is published, run from the project where the skill is needed:

```bash
npx skills add hard-rox/dotnet-rest-api --skill aspnet-rest-api
```

The installer detects available agents or prompts you to select them. It requires Node.js 22.20 or later, Git, and network access. Installing the skill does not require the .NET SDK; implementing and testing .NET code does.

To select GitHub Copilot, Claude Code, and Cursor without prompts:

```bash
npx skills add hard-rox/dotnet-rest-api --skill aspnet-rest-api -a github-copilot -a claude-code -a cursor -y
```

Choose only the agent identifiers you use. Other compatible agents are listed in the [installer's supported agents](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Add `-g` for a personal installation across projects. The installer normally uses symlinks for agent-specific locations; add `--copy` if symlinks are unavailable. To target every supported agent instead, add `--agent '*' -y`; this may create directories for agents you do not use.

For reproducible installation, pin a published tag or commit, for example after `v1.0.0` exists:

```bash
npx skills add hard-rox/dotnet-rest-api@v1.0.0 --skill aspnet-rest-api -a github-copilot -y
```

Commit the consumer project's generated `skills-lock.json` and restore with `npx skills install`. Review source changes before updating with `npx skills update aspnet-rest-api`. Use `npx skills list` to inspect installed skills, `npx skills check` to check for updates, and `npx skills remove aspnet-rest-api` to remove it. Add `-g` when managing a global installation.

## Manual installation

Without Node.js, download or clone this repository after it is published and copy the entire `skills/aspnet-rest-api` directory, including its `references`, `NOTICE.md`, and `LICENSE`, to an agent-supported skill location. Project locations include `.agents/skills/` for Copilot and Cursor and `.claude/skills/` for Claude Code. Consult the agent's documentation for personal locations and discovery behavior. Update or remove the copied directory manually; manual installations are not tracked by the CLI lockfile. Agents without native skill discovery can be asked to read the copied `SKILL.md` and referenced files directly.

## Use

Ask your agent to use `aspnet-rest-api`, for example: "Review this endpoint using the aspnet-rest-api skill." Skill discovery and explicit invocation vary by agent; some agents may need a new session after installation.

## Contributing and license

See [CONTRIBUTING.md](CONTRIBUTING.md). Original project material is available under the [MIT license](LICENSE). See the bundled [attribution](skills/aspnet-rest-api/NOTICE.md) for the guidance's inspiration.
