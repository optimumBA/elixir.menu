# Agent-readable public pages

The normal build creates page Markdown from final HTML through `scripts/build-agent-content.py`. `agent-site.json` owns the public site identity and agent use guidance; authored Astro pages own the visible content. Do not edit `dist/` by hand. Existing curated exports remain separate resources. `agent-site.json` also owns the direct retrieval instructions generated as `/agents.md`, the homepage handoff and the index guidance. Boundary lives in `content/optional.json`; shared checks link to that entry. Keep HTML, Markdown and JSON in agreement.

## Build lifecycle replay

From the repository root, run `npm ci` with Node 24. With Git and Python 3 available and `KOGEN_QUINT` pointing to Quint 0.33.0's `cli.js`, run:

```sh
node scripts/replay.mjs <new-evidence-directory>
```

Replace the placeholder with an unused directory under an existing parent outside the checkout. Quint runs the candidate's maintained `.kogen/models/quint-spec-replay-overhaul/model.qnt`, not an archived Intent. It uses the TypeScript backend, seed 1, one sample, the `consistent` invariant and a depth for each path. Before building, the runner checks both ITFs for the exact source, ordered modes, plan, cursor, index and effects. An incompatible trace exits 1 with a diagnostic and no success report.

Each path starts clean and reuses its workspace for a full `npm run build` on every transition. With `SITE_MODE` unset, public allows crawling, sets `index,follow`, publishes a canonical URL and configured analytics, and writes the ordered sitemap. With `SITE_MODE=preview`, preview disallows crawling, sets `noindex,nofollow`, omits canonical and analytics, and removes stale source and output sitemaps. Preview is not access control. Both modes regenerate matching site, curated and agent exports; unchanged editorial bytes stay stable across rebuilds and mode switches.

On success, `report.json` records paths in order with exact Quint arguments and ITF SHA-256 digests, plus each build command, mode, exit and output hashes. The evidence directory also keeps `source.json`, `tools.json`, both original ITFs and Quint logs, and each build log and `dist/` snapshot. This bounded replay does not replace ordinary site and export checks or exercise editorial recommendations or sponsor operations.

## Deployment verification

Cloudflare Pages Functions negotiate GET/HEAD HTML pages with `Accept: text/markdown`, preserve correct missing-page status, and set `Vary: Accept`. Ordinary HTML and static files retain their content; phx.tools retains its ordinary curl installer response. Information pages own About, Contact and the factual hosting/analytics disclosure. They use the same Index assets and styles as the menu; `content/footer.html` owns the footer shared by the homepage generator and information layout. Edit that owner to change footer links. Update that notice when the collection configuration changes.

Build, inspect the generated Markdown against the HTML, then check both Accept variants and a nonexistent path through the existing Pages development route. After an approved production push, verify the exact deployment, headers, body, status and scanner timestamp. A cached CLI score does not verify a new deployment. Do not fabricate an address, availability or protocol to gain points.

For visible changes, compare the candidate with the existing site before release. After building, preview `/`, `/about/`, `/contact/` and `/privacy/` at desktop and phone widths, including the footer. Verify the Rethink Sans font and Index lockup load and the existing guide exports remain intact. Local previews do not verify Pages content negotiation.
