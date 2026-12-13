# Contributing

Edit the single canonical skill in `skills/aspnet-rest-api/`. Keep its frontmatter portable, its references relative to the skill directory, and its instructions compatible with existing project conventions. Do not copy copyrighted book excerpts into the repository.

Before submitting changes, install Node.js 22.20 or later and run:

```bash
python3 -m pip install skills-ref==0.1.1
agentskills validate skills/aspnet-rest-api
npx --yes markdownlint-cli2@0.18.1
node tests/validate.mjs
```

The Node checks use the pinned `skills` CLI to test discovery and installation into temporary projects. Document actual agent versions when verifying agent discovery or activation; installer support alone does not establish that an agent loaded a skill.

For a release, review the changes and attribution, publish a version tag, and test installation and lockfile restoration from the public repository. Do not publish or tag without authorization.
