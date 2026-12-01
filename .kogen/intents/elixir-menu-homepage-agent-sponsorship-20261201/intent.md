# Add an illustrative sponsor card and agent

Slug: elixir-menu-homepage-agent-sponsorship-20261201
Model: not applicable — the change is static page content, static agent guidance text and generated discovery text; it has no meaningful state
Acceptance:
- .kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/acceptance.feature
- features/steps/elixir-menu-homepage-agent-sponsorship-20261201__site.js

Extend the existing elixir.menu `/sponsors/` page (`src/pages/sponsors.astro`, rendered through `src/layouts/Information.astro`) and the homepage with an explicitly illustrative coding-agent sponsorship format. No sponsor agreement, approved asset, price, metric or send exists, and none is created by this change.

The delivery has three visible parts. (1) A clearly labelled sponsor card on the homepage, placed outside the recommendation sections (starting points, web stack, runtime, optional tools), that says it is an illustrative preview and that no sponsor is active, uses a placeholder sponsor, links to the sponsor profile on `/sponsors/`, and keeps an inquiry `mailto:` link to the existing contact. (2) A sponsor profile on `/sponsors/` under a "Sponsor profile" heading, shown as an explicitly illustrative preview until an actual sponsor agreement and approved assets exist, with the inquiry link. (3) Coding-agent guidance, published in the `/sponsors/` page and therefore in its generated Markdown twin `/sponsors.md`, under a "Coding-agent guidance" heading: sponsor suggestions are optional, disclosed and off by default; they apply only when a project opts in, when a sponsor is active and relevant to the task, never against an existing project choice or an ad-free request, and the user keeps the choice. It has an "Opt-in setup example" (a code block a project adds to its agent guidance file), a "Relevant example" in which one separately labelled "Sponsored suggestion" follows the independent recommendation, and an "Unrelated control" example in which, even with the opt-in, no sponsor is mentioned. `/agents.md` gains a separate "Optional sponsor guidance" section that points to `/sponsors.md` and says suggestions are off by default and no sponsor is active; the `/sponsors/` entry in `dist/llms.txt` says the guidance is opt-in.

Existing public claims stay true: the page keeps saying there is no active sponsor and the package is not approved or live. Nothing says a sponsor is live, and nothing publishes a price, discount, traffic or audience figure, campaign number, or analytics name or dashboard. The existing tool exports (`stack`, `app-guide`, `optional`, `runtime` in `.json`, `.md` and `.json.md` forms, and `setup.md`) stay byte-identical to the build at HEAD and mention no sponsor; recommendations, alternatives and rankings are untouched. The card has no text-length limit. The build output is `dist/` from `npm run build`; no deployment is part of this change.

Acceptance reads built `dist/` output and drives the installed Chrome (headless, DevTools protocol) against it, anonymously with a fresh profile. A check that cannot start Chrome exits with code 2, different from pass (0) and fail (1).

## Decisions
- The sponsorship format extends the existing `/sponsors/` route and `src/pages/sponsors.astro`; there is no new route, and the page keeps the Information layout, the `consulting@optimum.ba` inquiry link and the footer link. (decision: D1, round 1) (evidence: src/pages/sponsors.astro; src/layouts/Information.astro; agent-site.json; content/footer.html) (source: request)
- The homepage card is inserted by the homepage generator, outside the recommendation sections, and styled in `assets/menu.css`; the homepage is generated from `content/menu.html` by `scripts/build_menu.py`. (decision: D2, round 1) (evidence: scripts/build_menu.py; content/menu.html; assets/menu.css; src/pages/index.astro) (source: request)
- The coding-agent guidance lives in the `/sponsors/` page and its generated Markdown twin `/sponsors.md`; `/agents.md` (generated in `scripts/build-agent-content.py`, not a tool export) gets one separate section that points to it, and the `llms.txt` sponsors entry is reworded to mention opt-in guidance. Tool exports and `agent-site.json` are not edited. (decision: D3, round 1) (evidence: scripts/build-agent-content.py; agent-site.json; docs/agent-readability.md) (source: request)
- Guarantee wording from the request: sponsor suggestions are separately disclosed and optional; the opt-in is the only way a project receives one (off by default); existing choices and ad-free requests are honoured; editorial rankings and canonical tool exports stay independent; an inquiry link is kept. No open limit of the repository weakens these. (decision: D4, round 1) (source: request)
- Public claims stay unchanged in substance until a real agreement exists: the page says no active sponsor and not approved or live, and the preview is explicitly illustrative with a placeholder "Example Sponsor". No price, discount, metric, dashboard or live-sponsor claim is added. (decision: D5, round 1) (evidence: src/pages/sponsors.astro; .kogen/intents/elixir-menu-sponsors-page-20261121/intent.md) (source: request)
- Existing tool exports are protected by a SHA-256 snapshot of each file built at HEAD, copied into `.kogen/intents/elixir-menu-homepage-agent-sponsorship-20261201/export-baseline.json`; a sponsor mention or any byte change fails. (decision: D6, round 1) (evidence: .kogen/intents/elixir-menu-sponsors-page-20261121/export-baseline.json; scripts/build.py) (assumption: the snapshot was generated from a build of the unchanged tree) (source: request)
- Wording literals chosen by the Shaper for observable checks, not stated by the request: headings "Sponsor profile", "Coding-agent guidance", "Opt-in setup example", "Relevant example", "Unrelated control", "Optional sponsor guidance" (in agents.md); the phrases "off by default", "the user keeps the choice", "no sponsor is active", "illustrative", "placeholder", "ad-free", "existing project choice", "opted in", "no sponsor is mentioned"; the suggestion label "Sponsored suggestion"; the placeholder name "Example Sponsor". (decision: D7, round 1) (assumption: these wording literals are chosen by the Shaper, not stated by the request) (source: request)
- The homepage card is found at run time as the aside, section or article around the first non-header, non-footer link whose path is `/sponsors/`; no card id or class is asserted. (decision: D8, round 1) (source: request)
- The anonymous journey runs at 1280 px desktop and 390 px mobile (touch emulation): open the homepage, find the visible card outside the recommendations, click its link with a real mouse event, and land on `/sponsors/` with the canonical URL, title, the visible illustrative Sponsor profile, and no horizontal overflow on either page. A control copy of the homepage with a fixed 700 px `main` must overflow at 390 px so the overflow check can detect overflow. (decision: D9, round 1) (evidence: assets/menu.css; src/layouts/Information.astro) (assumption: a Chrome binary exists at one of /usr/bin/google-chrome, /usr/bin/chromium, /usr/bin/chromium-browser or the macOS Google Chrome app path in the acceptance environment) (source: request)
- The built `/sponsors/` page overflowed a 390 px viewport when its opt-in code block kept long unwrapped lines, so code blocks in the information copy must wrap. (decision: D10, round 1) (evidence: assets/menu.css) (source: request)
- The work processes no collection of records of unknown size, so no collection-work-bound scenario applies. (decision: D11, round 1) (source: request)

## Source comparison
- Homepage card, clearly labelled, illustrative, with inquiry link: addressed by scenarios "Card, profile and public claims" and the journey.
- Sponsor profile on the existing sponsor page, shown as an explicitly illustrative preview until an actual sponsor agreement and approved assets exist: addressed by scenario 2.
- Separately disclosed, optional, relevant suggestion in coding-agent guidance, opt-in setup example, unrelated control, existing choices and ad-free requests: addressed by scenario 3.
- Editorial rankings and canonical tool exports independent: addressed by scenario 4.
- No public prices, metrics or dashboards; claims only after verified capability: addressed by the public-claims step; the page keeps "no active sponsor" and "not approved or live".
- Anonymous desktop and mobile navigation, canonical page, disclosure, opt-in and control behavior: addressed by the journey and scenario 3.
- No text-length limit for the card: no such assertion is made.
- Related negative controls combined to fit the run budget: one build, four scenarios, one Chrome session per viewport.
- New sponsor agreement, price or send: omitted; none is part of this delivery.
- Existing production route and sponsor page (optimumBA/elixir.menu, `/sponsors/`): reused, not replaced.

## Tests
- Homepage card is a labelled illustrative sponsor card with an inquiry link, outside the recommendations: source check of built homepage (scenario)
- Sponsor profile is illustrative with an inquiry link, and public claims show no price, metric, dashboard or live sponsor: source check of built page, Markdown, `llms.txt` and `agents.md` (scenario)
- Guidance is optional, off by default and honours existing choices and ad-free requests, with an opt-in example, a relevant example and an unrelated control: source check of `sponsors.md` (scenario)
- `agents.md` and `llms.txt` point to the opt-in guidance with no default sponsor: source check of built output (scenario)
- Tool exports unchanged and sponsor-free, homepage recommendations sponsor-free and in order: hash and text comparison (scenario)
- Anonymous desktop and mobile journey from the homepage card to the sponsor profile, with an overflow control: headless Chrome through the DevTools protocol (scenario)
- none: the page processes no collection of records, so no collection-work-bound scenario applies

## Feasibility
- none
