# Contributing

Edit the relevant skill under `skills/`. Keep frontmatter names aligned with directory names, descriptions specific to each workflow, references local to the skill directory, and instructions compatible with existing project conventions. Each skill must work when installed alone. Do not copy copyrighted book excerpts into the repository.

The bundled `LICENSE` and `NOTICE.md` are identical across all five skills. The canonical `book-practices.md`, `book-practices-guide.md`, and `endpoint-discovery.md` references live under `skills/minimal-rest-api/references/`. Edit those copies, then run `node scripts/sync-references.mjs` to update the self-contained copies in the other skills. Run `node scripts/sync-references.mjs --check` to check for drift without changing files.

Before submitting changes, install Node.js 22.20 or later and run:

```bash
python3 -m pip install skills-ref==0.1.1
agentskills validate skills/minimal-rest-api
agentskills validate skills/mvc-rest-api
agentskills validate skills/rest-review
agentskills validate skills/rest-convert
agentskills validate skills/rest-init
npx --yes markdownlint-cli2@0.18.1
node tests/validate.mjs
```

The Node checks use the pinned `skills` CLI to test discovery, local references, shared files, and individual and combined installations into temporary projects. They also test shared-reference synchronization and links within each installed skill. Windows symlink installs are skipped. Document actual agent versions when verifying agent discovery or activation; installer support alone does not establish that an agent loaded a skill. Exercise changed .NET examples against the stated framework when possible.

For a release, review the changes and attribution, publish a version tag, and test installation and lockfile restoration from the public repository. Do not publish or tag without authorization.

## Website

The [public website](https://hard-rox.github.io/dotnet-rest-api) showcases the skills. Use Node.js 24 LTS for the isolated [website workflow](website/README.md). From `website/`, run `npm ci`, `npm run check`, `npm run build`, `npx playwright install chromium`, and `npm test`. Keep skill content canonical under `skills/`; the website reads it during the build. Website CI checks responsive layouts, themes, links, and accessibility separately from the existing cross-platform skill checks. Pushes to `main` and manual runs on `main` publish to GitHub Pages after these checks pass.
