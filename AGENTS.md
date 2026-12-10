# RIBBI — agent entry point

Read [CONTEXT.md](CONTEXT.md) first, then only the documents the task needs
(index: [docs/README.md](docs/README.md)). Current user instructions define the scope;
skills and roadmap entries do not authorize extra work.

RIBBI is the sibling of IBMty (`../Web_IBMty`): both share structure, conventions,
`core/` modules and `tools/verify.mjs`, but never configuration, content, identifiers
or provider values.

## Rules

- Spanish is the source language of every UI text; English is an overlay
  ([docs/i18n.md](docs/i18n.md)). New or changed Spanish text needs its English entry.
- Documentation is in English; `README.md` is in Spanish.
- Classic scripts, no build, no npm: follow the module pattern in
  [docs/architecture.md](docs/architecture.md).
- Keep relative paths (the site may be served from a sub-path) and private secrets
  out of browser-served files.
- Before finishing, run `node tools/verify.mjs` (and `--write-precache` after changing
  site files) and exercise affected pages in a browser. Report what was not tested.

## Skills

Installed in `.agents/skills/` (Codex and Gemini CLI) with Claude Code links in
`.claude/skills/`; sources and hashes in `skills-lock.json`. All of them are local and
ignored by Git. Use the smallest set:

- Ponytail for coding simplicity and reviews.
- Impeccable for frontend and design work (Claude uses its own adapter).
- Laws of UX for usability and flows.
- GSAP skills for motion; Web Quality skills for accessibility, performance and SEO.
- Modern Web Guidance for current HTML, CSS and client-side JS patterns (its CLI runs
  through `npx` and sends usage data to Google; set `DISABLE_TELEMETRY=1`).
- Security Audit for security reviews; its full audit only when explicitly requested.
- OneSignal skills for the push integration.
- Need another skill? Look it up in the catalog
  [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills)
  (reference only, nothing installed from it) and install it in both projects.
