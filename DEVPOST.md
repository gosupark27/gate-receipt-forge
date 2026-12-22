# Devpost submission copy — Gate Receipt for Repair Shops

> Paste-ready draft. Fill every `<__>` seam before submitting; seams are
> JJ's to fill, nobody else's. Deadline: **Dec 22, 2026, 12:00 PM PT /
> 1:00 PM MST**. Final submit is JJ's hand only.

**Project name:** Gate Receipt for Repair Shops

**Category:** Apps for Specialized Industries

**Bonus prizes entered:** Best Agents — Rovo / Assignable agents
(`rovo:agent` + `action`); Best app with Atlassian MCP (`rovo:mcp` exposing
the `get-gate-receipt` action as a tool); Best apps with Teamwork Graph
integration (curated queries consumed in panel + agent).
*Conditional seam:* Marketplace published/submitted — claimed **only** if
actually submitted before the deadline, with the review-ticket/listing
link pasted here: <__ JJ: Marketplace review ticket or listing link, or
delete this line. No link = not claimed.>

**Tagline:** A repair ticket that shows its missing context before anyone
promises the customer anything.

## Inspiration

Small repair shops run on context that lives in the owner's head: did the
customer approve the price? Are the parts in? When's pickup? And intake
still starts with paper. Gate Receipt's direction: the front counter is
mic'd — customers know, and can opt out — so intake is spoken, not
written. Capture → transcribe → polish → owner gate tap → ticket, with
no paper, pen, or typing. The Forge app is the gate on that ticket: a
transparent readiness score, named missing seams, and an owner mark
recorded as a receipt — so the next step is a decision, not a guess.

## What it does

- **Voice intake (demo companion, honestly scoped):** in the demo, a
  synthetic bilingual counter conversation (Korean owner, English
  customer) is dictated with **OpenWhispr** — an external, MIT-licensed,
  local-first dictation app, credited here and not part of the Forge
  app — which pastes polished intake text into the Jira create form. The
  owner reviews, sets fields/labels, and clicks Create: the gate tap.
  That is hotkey dictation + human confirmation, not an API integration
  and not automatic ticket creation. Labels are added only for seams
  actually confirmed in the conversation (approval, price, pickup);
  parts status is never inferred from intake. Full consent design
  (signage, verbal notice, indicator, pause/opt-out paper path, no
  payment capture, retention defaults) is in VOICE-INTAKE.md.
- A **Jira issue panel** (Forge UI Kit, native render) reads the real
  ticket — summary, status, assignee, priority, labels, due date, comment
  count — and computes a 0–100 context-readiness score. Every point is
  accounted for: customer-approved (20), parts-ready (15), price-quoted
  (15), pickup-window (15), assignee (15), due date (10), priority (5),
  status (5). Missing seams are named with the exact fix.
- The owner records **Echo / Align / Push back** or **Approve next step /
  Hold / Needs customer OK**, with an optional note. The mark is written
  back as an ADF receipt comment on the ticket, authored by the owner.
- A **Rovo agent** ("Gate Receipt for Repair Shops") with a read-only
  `get-gate-receipt` action answers "what's missing on REPAIR-12?" in chat,
  using the same scoring code as the panel.
- **Teamwork Graph context** enriches every receipt via curated queries
  only: the assignee's teams (`atlassianUserInTeams`), goals linked to the
  ticket (`jiraWorkItemGoals`), recent comments (`jiraWorkItemComments`),
  and blockers (`jiraWorkItemHierarchy`, `BLOCKED_BY`). Rows are
  permission-filtered; when an admin has not granted a graph scope the app
  says the data is partial instead of pretending nothing is linked.
- The same action is exposed as an **MCP tool** (`rovo:mcp`, server name
  "Gate Receipt MCP") for Rovo Studio agents and — once a site/org admin
  enables external exposure — third-party MCP clients at
  `https://mcp.atlassian.com/forge/<appId>`.
- **Guardrail everywhere:** customer updates are drafted only and are
  never sent without the owner's explicit mark. The app never messages a
  customer, and the agent is prompted to never invent an approval, price,
  parts status, or pickup window that isn't on the ticket.
- **Contract framing:** each seam is a precondition the ticket must prove
  before the next step — `requires customer-approved`, `requires
  parts-ready` — and the receipt is what the owner `ensures` by marking.
  A missing seam is an open goal, named with its fix, never weakened to
  make the score pass. (Framing inspired by proof-carrying contracts;
  this app is Forge/Jira, not a verified-code toolchain.)

## How we built it

Atlassian Forge: `jira:issuePanel` (UI Kit / `@forge/react`), `rovo:agent`,
`rovo:mcp`, and `action` modules plus `app.rovo` metadata in
`manifest.yml`; resolver and action handlers in a Forge function using
`@forge/api` `requestJira` (panel reads/comments as the owner with
`asUser()`, Rovo/MCP action reads Jira as the app with `asApp()`) and
`requestTeamworkGraph` (`asUser()`, curated queries only — no persisted
Cypher). Scopes: `read:jira-work`, `write:jira-work`, and read-only
per-object Teamwork Graph scopes (`read:graph:user:atlassian`,
`read:graph:team:atlassian`, `read:graph:issue:jira`,
`read:graph:goal:atlassian`, `read:graph:issue-comment:jira`). Scoring and
graph parsing are pure, unit-tested modules shared by all surfaces; every
graph query is isolated so a missing scope degrades to an honest note and
never breaks the core receipt. Voice intake in the demo uses OpenWhispr
(github.com/OpenWhispr/openwhispr, MIT) running locally for transcription
and dictation-paste; it is an external companion tool, not Forge code, and
no OpenWhispr API/MCP integration is claimed (their personal API/MCP is a
paid Cloud feature; local dictation is free). <__ JJ: add anything else true
about the build — tools, time spent, what surprised you.>

## Challenges

One app, four surfaces, one truth: the panel, the Rovo agent, the MCP
tool, and the receipt comment all had to agree, so the scoring logic is
pure and shared, and every Teamwork Graph query fails soft into an honest
note instead of breaking the receipt. Consent was the other hard part:
a mic'd counter only works if customers know, can opt out, and stage 1
consent never silently becomes stage 2. <__ JJ: add what's true after
the live deploy run.>

## Accomplishments / what we learned

A repair ticket can carry its own contract: named seams, a transparent
score, and an owner's mark that means something. The same gate discipline
that runs our agent roster — roster, not swarm — fits a family shop
counter. <__ JJ: your words here.>

## What's next

<__ JJ seam — suggested true roadmap, edit freely: Stage 1 voice intake
hardened (field extraction with confidence flags, EN/KO code-switching
dictionary, consent/retention enforcement), then API/MCP or MIT-bridge
automation up to the owner gate; draft customer update text for owner
approval; more industry seam packs. Stage 2, separately gated and not
promised: a livestream for the shop owner, only with her explicit mark
and separate customer consent — Stage 1 consent never carries over.
Label all of it future work, not shipped.>

## Built with

Atlassian Forge, Jira, Rovo, Rovo MCP (`rovo:mcp`), Teamwork Graph API
(curated queries), UI Kit (`@forge/react`), `@forge/bridge`, `@forge/api`,
`@forge/resolver`, Node.js. Demo intake companion: OpenWhispr (MIT,
external, local dictation — not part of the Forge app).

## AI tools disclosure

Built with AI assistance, gated by a human. Muse (Penelope) scaffolded
code, tests, and docs under JJ's direction; JJ made every consequential
decision (full-Venn scope, voice-counter consent design, guardrails) and
reviewed the result. OpenWhispr (MIT, local) is the demo dictation
companion if the voice beat is recorded. <__ JJ: confirm/edit before
submit.>

## Testing instructions for judges

1. Install via the installation link: <__ JJ: paste production installation
   link after Distribution → Sharing is enabled. No link exists until then.>
2. In any Jira project, create an issue and add labels `customer-approved`,
   `parts-ready`, `price-quoted`, `pickup-window`; assign it, set priority
   and a due date. (Optional, mirrors the demo: dictate the intake text
   into the create form with OpenWhispr or any dictation tool, then set
   the fields and click Create yourself — voice is a companion, never
   required to test the app.)
3. Open the issue → **Gate Receipt** panel: expect 100/100, all seams
   present. Click **Approve next step** (optional note) → a receipt comment
   appears on the issue. Nothing is sent to any customer.
4. Remove the `customer-approved` label and refresh the panel: score drops
   by 20 and the missing seam is named with its fix.
5. Rovo: open Rovo chat, enable **Gate Receipt for Repair Shops**, ask
   “What is the gate receipt for <ISSUE-KEY>?” — the agent reports the same
   score, missing seams, and Teamwork Graph context, read-only.
6. Teamwork Graph: as an admin, grant the app's graph scopes (Connected
   Apps → Gate Receipt → Permissions). Assign the issue to a user on an
   Atlassian team, link a goal if available, add a "blocks" link and a
   comment; allow a few minutes for graph indexing. The panel's Teamwork
   Graph section shows teams/goals/blockers/recent comments — or an honest
   partial-data note if scopes are withheld. Core receipt works either way.
7. MCP: in Rovo Studio, add the **Gate Receipt MCP** tool to a custom agent
   and invoke `get-gate-receipt` with the issue key. For a third-party MCP
   client, a site/org admin first enables external exposure (Atlassian
   Administration → Apps > Sites > your site > Connected apps → this app →
   turn on the tool), then connect to
   `https://mcp.atlassian.com/forge/<__ appId UUID from manifest>` and call
   the same tool via OAuth consent.

**Demo video:** <__ JJ: public YouTube URL, under 5 minutes.>
**Source / repo:** <__ JJ: link if public, else omit.>
