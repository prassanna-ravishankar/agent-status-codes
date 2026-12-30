# Agent Status Codes contributor guide

## Project purpose

This repository publishes Agent Status Codes (ASC), an open specification for a
portable, machine-readable status vocabulary for autonomous agents. The primary
audience is framework authors and agent builders.

ASC 0.1 is an experimental draft released under the MIT License.

## Repository map

- `docs/` contains the public specification and explanatory Markdown.
- `docs/spec/registry.md` is the authoritative human-readable code registry.
- `src/` contains the Astro publishing layer, layouts, components, and styles.
- `src/lib/registry.ts` derives the interactive registry from the authoritative
  Markdown. Do not duplicate registry assignments in frontend data.
- `docs/rfcs/` is the durable proposal space for substantial future changes.
- `agent-status-codes.md` is research output and editorial source material. It
  is not normative and must not be published verbatim.
- `astro.config.mjs` defines the static site build.
- `wrangler.jsonc`, `deploy/` and `scripts/cloudflare-assets.mjs` define the
  Cloudflare static assets: headers, redirects, the 404 page and `/health`.
- `.github/workflows/ci.yml` validates docs and HTTP behavior. It does not deploy.

## Editorial rules

- Keep the public story focused: why ASC is needed, then the specification.
- Use concise protocol language. Avoid marketing filler and unnecessary surveys
  of adjacent standards.
- Use **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and **MAY** only for
  normative requirements.
- Preserve the distinction between lifecycle phase, primary status, conditions,
  events, and retry contract.
- Preserve the distinction between transport success and agent-task outcome.
- Never infer safe retry from a numeric class alone. Side-effect certainty and
  idempotency are mandatory considerations.
- Treat human input, approval, and authentication as resumable control flow, not
  generic failure.
- Assigned code meanings must not be silently changed. In the experimental
  `0.x` series, any deliberate reassignment must be called out clearly.
- Examples are informative unless explicitly labelled normative.
- Do not copy unresolved research citation markers into public documentation.

## Local development

Install the pinned Node dependencies and run Astro:

```sh
npm ci
npm run dev
```

Before handing off changes, run `npm test`. For changes to headers, redirects or
`wrangler.jsonc`, also run `npm run serve` and, in another shell, `npm run smoke`.

## Deployment

The site is an assets-only Cloudflare Worker, `agent-status-codes`. Deploys are
manual, from a clean checkout of `main` after CI passes:

```sh
npm ci
npm test
npm run deploy
npm run smoke -- https://agentstatuscodes.org --www
```

- Wrangler needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Set them for
  `npm run deploy` only, not for
  the build; the token can change every Worker in the account, so
  it is not stored in GitHub.
- To roll back, run `npx wrangler rollback`.
- ClusterKit owns DNS, the `agentstatuscodes.org/*` Worker route and the
  `www.agentstatuscodes.org` redirect to the apex. Do not add routes here.

## Change hygiene

- Preserve unrelated user changes in a dirty worktree.
- Keep generated `dist/` output out of version control.
- Update navigation when adding, moving, or removing public pages.
- Start RFCs from `docs/rfcs/template.md` and add accepted filenames to the RFC
  navigation section.
- A change to a registry entry should update relevant examples and bindings.
- CI must pass before deployment.
