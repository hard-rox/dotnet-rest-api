# Repository Guidance

## Scope

This repository maintains five installable ASP.NET Core Agent Skills and an Astro/Tailwind showcase. Keep the skills self-contained and independent, while keeping canonical shared content in `skills/minimal-rest-api/references/`.

## Key Documentation

- [README.md](README.md): published install/use commands and project overview.
- [CONTRIBUTING.md](CONTRIBUTING.md): contribution requirements and full validation commands.
- [website/README.md](website/README.md): website setup, local commands, content loading, and deployment behavior.
- [skills/](skills/): the canonical skill sources, including frontmatter, workflow instructions, references, license, and attribution.

## Skill Changes

- Edit the relevant skill under `skills/<skill-name>/` and keep `name` in `SKILL.md` aligned with the directory name.
- Keep descriptions specific to the workflow. The five skills must work when installed alone.
- Do not copy copyrighted book excerpts into the repository.
- Shared canonical references are maintained in `skills/minimal-rest-api/references/`; after changing `book-practices.md`, `book-practices-guide.md`, or `endpoint-discovery.md`, run `node scripts/sync-references.mjs` and verify with `node scripts/sync-references.mjs --check`.
- Preserve relative links in skill Markdown and keep linked files within an individually installed skill.
- Exercise changed .NET examples against the target framework documented by the skill; HTTP examples should include success and relevant failure behavior.

## Website Changes

- Run website commands from `website/` with Node.js 24 LTS.
- Reuse existing Astro and Tailwind patterns; `src/lib/content.ts` owns skill loading and Markdown rendering.
- `src/styles/tailwind.css` defines the semantic theme and Tailwind tokens.
- Keep skill content canonical under `skills/`; the website reads it at build time.
- Preserve responsive, theme, copy, link, screenshot, and accessibility behavior covered by the Playwright suite.

## Validation

For skill, reference, documentation, or installer changes, run:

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

For website changes, run:

```bash
cd website
npm ci
npm run check
npm run build
npx playwright install chromium
npm test
```

Choose the applicable check for a focused change. For shared-reference edits, include both the sync check and `node tests/validate.mjs`.
