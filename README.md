# Gate Receipt for Repair Shops

**Codegeist 2026 FULL VENN (JJ mark, Dec 21) · Category: Apps for Specialized Industries · Bonus lanes: Best Agents (Rovo) + Best app with Atlassian MCP (`rovo:mcp`) + Teamwork Graph integration. Marketplace = conditional stretch, claimed only if actually submitted (see MARKETPLACE.md).**

A Jira issue is a repair ticket. The **Gate Receipt** issue panel reads the
real ticket, computes a transparent context-readiness score (0–100) with
**named missing seams**, and lets the shop owner record a mark —
**Echo / Align / Push back** or **Approve next step / Hold / Needs customer
OK** — as a receipt comment (ADF) on the ticket, including a **Teamwork
Graph context** summary (assignee teams, linked goals, blockers, recent
comments via curated queries). A **Rovo agent** with a read-only
`get-gate-receipt` action answers the same question in chat, and the same
action is exposed as an **MCP tool** via `rovo:mcp`.

**Guardrail, stated in the panel, the comment, and the agent prompt:**
customer updates are drafted only and are never sent without the owner's
explicit mark. This app never messages a customer.

> Status: porch-only scaffold, built locally Dec 21, 2026. Nothing has been
> deployed, installed, shared, or submitted. `manifest.yml` contains a
> placeholder app id that must be replaced from `forge create` output.
> No App ID, installation link, or demo URL exists yet — do not invent one.

## How the score works (transparent, no black box)

| Seam | Source on the ticket | Weight |
|---|---|---|
| Customer approval | label `customer-approved` | 20 |
| Parts ready | label `parts-ready` | 15 |
| Price quoted | label `price-quoted` | 15 |
| Pickup window | label `pickup-window` | 15 |
| Assignee | assignee set | 15 |
| Due date | due date set | 10 |
| Priority | priority set | 5 |
| Status | status set | 5 |

Logic lives in `src/readiness.js` (pure, unit-tested). The panel and the
Rovo action share it, so both surfaces always agree.

## Architecture

- `manifest.yml` — `jira:issuePanel` (UI Kit, `render: native`),
  `rovo:agent`, `rovo:mcp` (name `Gate Receipt MCP`, ≤30 chars; tools:
  `get-gate-receipt`), `action` (`get-gate-receipt`, verb `GET`), two
  `function` modules, `app.rovo` metadata (tag `gate`; required for
  `rovo:mcp`, enforced Jan 5, 2027). Scopes: `read:jira-work`,
  `write:jira-work`, plus read-only Teamwork Graph scopes
  `read:graph:user:atlassian`, `read:graph:team:atlassian`,
  `read:graph:issue:jira`, `read:graph:goal:atlassian`,
  `read:graph:issue-comment:jira`.
- `src/frontend/index.jsx` — UI Kit panel (`@forge/react`, `invoke` from
  `@forge/bridge`, `useProductContext` for the issue key).
- `src/index.js` — resolver (`getGateReceipt`, `recordDecision`) reading and
  commenting **as the owner** via `@forge/api` `api.asUser().requestJira`,
  plus the Rovo/MCP action handler reading Jira **as the app**
  (`api.asApp().requestJira`, read-only). Teamwork Graph enrichment runs
  `api.asUser().requestTeamworkGraph` with curated queries only
  (`atlassianUserInTeams`, `jiraWorkItemGoals`, `jiraWorkItemComments`,
  `jiraWorkItemHierarchy` kinds `[BLOCKED_BY]`); each query is isolated so
  a failure becomes a note, never a broken receipt.
- `src/readiness.js` — scoring, normalization, ADF receipt builder.
- `src/teamwork.js` — pure TWG ARI builders, curated-query strings,
  defensive parsers/summarizer (missing scope = empty rows, honest
  partial-data summary).
- `test/readiness.test.js`, `test/teamwork.test.js` — `node --test` suites
  (no dependencies; TWG parsers tested against mocked responses).
- `MARKETPLACE.md` — conditional Marketplace stretch packet + sequencing.
- `VOICE-INTAKE.md` — Stage 1 mic'd-counter design (consent, EN/KO
  code-switching, field/seam rules, ranked integration paths, synthetic
  bilingual demo script) + Stage 2 livestream, separately gated.

## Voice intake companion (demo opening beat, not a Forge dependency)

JJ direction Dec 21: mic the front counter (customers know), capture →
transcribe → polish → owner gate tap → ticket; no paper/pen/typing.
Tomorrow's honest path is **(a) hotkey dictation → paste → owner
creates** using [OpenWhispr](https://github.com/OpenWhispr/openwhispr)
(external, MIT, local Parakeet/Whisper transcription, diarization,
dictation translation, 100+ languages; local dictation free, personal
API/MCP is paid Cloud). It is credited wherever shown and is **not**
part of the Forge app; judges never need it. API/MCP automation (b) and
an MIT fork/bridge (c) are roadmap only. Stage 2 livestream for Mom is
separately gated (her mark + separate customer consent) — see
VOICE-INTAKE.md. Nothing is installed at the shop or promised to anyone.

Voice demo setup (Dec 22, only if it doesn't endanger the core):

1. 🔐 JJ approves installing OpenWhispr on the demo machine; download a
   **local** model (offline; audio stays on device) — allow download time.
2. Test the mic + hotkey: dictate into the Jira create form description
   and confirm clean paste; load custom dictionary shop terms.
3. Rehearse the synthetic bilingual script in VOICE-INTAKE.md out loud;
   expected panel result 85/100 (missing `parts-ready`) → add label → 100.
4. Stage the typed synthetic ticket fallback before recording.

## Setup (JJ-only gates marked 🔐)

Prereqs: Node ≥ 22, an Atlassian Cloud developer site with Jira, **Rovo
activated** on the site (agent + MCP tools), Forge CLI current
(`rovo:mcp` needs ≥ 13.3.0 per Atlassian tutorial). **An org/site admin
must grant the Teamwork Graph scopes** at install/configure time
(Connected Apps → app → Permissions); withheld scopes return empty graph
rows, not errors. External MCP exposure is **disabled by default** — a
site/org admin enables it per installation in Atlassian Administration:
**Apps > Sites > your site > Connected apps** → select this app → turn on
the `get-gate-receipt` tool. Endpoint pattern (do not invent the UUID):
`https://mcp.atlassian.com/forge/<appId>` where `<appId>` is the UUID
portion of `app.id` in `manifest.yml`; clients connect via OAuth 2.1
consent, limited to sites where the app is installed and exposure is on.

```bash
npm install -g @forge/cli@latest   # 🔐 JJ runs / approves installs
forge --version
forge login                        # 🔐 JJ only — Atlassian login / API token.
                                   # Never paste a token into chat or code.
```

Get a real app id (the manifest placeholder will not deploy):

```bash
# Option A (recommended): create a throwaway app and copy its id
cd /tmp && forge create gate-receipt-id --template jira-issue-panel-ui-kit
# copy the `id:` value from /tmp/gate-receipt-id/manifest.yml into
# this project's manifest.yml (app.id), replacing the placeholder.
```

Then, in this project directory:

```bash
npm install
npm test                 # pure-logic tests, no Atlassian account needed
forge lint               # validates manifest + scopes; fix anything it flags
forge deploy             # development environment
forge install            # pick Jira + your dev site URL, approve scopes
```

After changing scopes or modules later: `forge deploy` then
`forge install --upgrade`.

## Synthetic demo ticket seed (do this on the dev site)

Create a Jira project (suggested key `REPAIR`) and two **synthetic** issues.
No real customer data, names, or phone numbers in the demo.

1. **Ready ticket** — Summary: `Synthetic demo: resole + heel repair`.
   Labels: `customer-approved`, `parts-ready`, `price-quoted`,
   `pickup-window`. Assignee: yourself. Priority: High. Due date: a near
   date. Add one comment. Expected panel: **100/100, all seams present.**
2. **Not-ready ticket** — Summary: `Synthetic demo: zipper repair, awaiting OK`.
   No labels, unassigned, no due date. Expected panel: low score with
   every missing seam named and its fix.

Then: open ticket 1 → Gate Receipt panel → add an owner note → click
**Approve next step** → confirm the receipt comment appears on the ticket.
Open Rovo chat → enable **Gate Receipt for Repair Shops** → ask
“What is the gate receipt for REPAIR-1?” (use the real key) → confirm the
agent reports the score and missing seams and does not claim anything was
sent to a customer.

Teamwork Graph seed (so graph rows are non-empty on camera): assign the
ready ticket to a user who belongs to at least one Atlassian team; link a
goal to the ticket if your site has Goals; add a "blocks" link from a
second synthetic ticket; leave a recent comment. Note: newly created
issues can take ~5 minutes to appear in the graph, and seeded demo-site
data may never appear — create fresh synthetic tickets and wait before
recording. If rows are still empty, the panel's partial-data note is the
honest on-camera story; do not fake graph data.

MCP check: in Rovo Studio, add the **Gate Receipt MCP** tool to a custom
agent and invoke `get-gate-receipt`; optionally, after an admin enables
external exposure (above), connect a third-party MCP client to
`https://mcp.atlassian.com/forge/<appId>` and call the same tool.

## Production deploy + share (judges' installation link) 🔐

Only on JJ's explicit mark, after the dev-site demo works:

```bash
forge deploy -e production
forge install -e production   # install on JJ's site to smoke-test prod
```

Then in the Atlassian developer console: open the app → **Distribution** →
**Edit** distribution controls → choose **Sharing** (not “sharing within
organization” — judges are outside JJ's org) → complete app details → save
→ under **Installation link**, select **Jira** and copy the link. That link
goes into the Devpost submission's access instructions. 🔐 JJ approves
production deploy and sharing; nobody else flips distribution.

## Bonus lanes — honest accounting

- ✅ **Rovo (claimed):** `rovo:agent` + `action` implemented.
- ✅ **Atlassian MCP (claimed):** `rovo:mcp` exposes `get-gate-receipt` as
  a tool; `app.rovo` metadata present. External exposure needs admin
  enablement (above) — judges can verify in Rovo Studio without it.
- ✅ **Teamwork Graph (claimed):** curated queries only, consumed in the
  panel, the receipt comment, and the Rovo/MCP action. Claim stands only
  if a query demonstrably runs live (even returning honest empty rows with
  scopes granted); see CHECKLIST degrade gates.
- ⚠️ **Marketplace (conditional seam only):** prep packet in
  MARKETPLACE.md. Claimed **only** if a second app copy is actually
  submitted for listing and a review-ticket/listing link exists. The
  judges' app must never be the Marketplace-submitted copy — submission
  kills its installation link (verified, Atlassian distribute docs).

## Known risks to verify at first deploy

- `@forge/*` versions in `package.json` were the current published line as
  of Dec 10–21, 2026 (`@forge/react` 12.6.0, `@forge/bridge` 7.4.0,
  `@forge/api` 8.5.1, `@forge/resolver` 2.x). `forge create`'s template may
  pin newer — prefer the template's versions if they differ, and re-run
  `npm test` after any bump.
- Rovo must be activated on the site or the agent will not appear.
- The Rovo action reads Jira `asApp()`; the app needs Browse Projects
  permission in the demo project or reads will 403/404. Its Teamwork Graph
  enrichment runs `asUser()`; if the Rovo/MCP invocation carries no user
  context or no `cloudId`, graph context degrades to notes (assignee-teams
  may still run). The panel path gets `context.cloudId` from the resolver
  context — verify at first live install; issue-ARI queries are gated
  behind that config seam by design.
- TWG field selections (`AtlassianTeam.displayName`, `AtlassianGoal.name`,
  `JiraWorkItemComment.content`, `JiraWorkItem.title`) follow official
  object/curated-query docs; if the live schema differs, that one query
  degrades to a note and the rest still run. Validate in the GraphiQL
  playground / query builder if rows look wrong.
- UI Kit component props (`isDisabled`, `SectionMessage` appearances) follow
  `@forge/react` ≥ 10; `forge lint` + a dev install is the real check.
