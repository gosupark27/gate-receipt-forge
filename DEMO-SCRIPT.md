# Demo script — Gate Receipt for Repair Shops, FULL VENN + voice intake (target 4:20, hard cap < 5:00)

Synthetic data only — fake customer, fake item, fake price. No real
customer names, numbers, voices, or shop data on screen. Record at 1080p,
browser zoom ~110%, notifications off.

**Honesty rule for the voice beat:** tomorrow's path is OpenWhispr hotkey
dictation pasting polished intake into the Jira create form, then the
owner sets fields/labels and clicks Create. Say exactly that. Do not
imply an API integration or automatic ticket creation. OpenWhispr is an
external MIT tool (credited on camera), not part of the Forge app.
Full design + consent + bilingual script: VOICE-INTAKE.md.

## 0:00–0:20 — The problem + the mic (counter or Jira board)

Show the consent sign / recording indicator if staged. "Small repair
shops run on context in the owner's head, and intake still means paper.
Here the counter is mic'd — customers know, and can opt out — so the
ticket starts as a conversation, not a form."

## 0:20–1:10 — Voice intake creates the ticket (synthetic, bilingual)

Run the VOICE-INTAKE.md synthetic script: owner greets in Korean and
asks consent, customer (English) describes demo boots, heel cap + resole,
owner quotes $45 and Friday 4–6 PM pickup in Korean, customer approves
in English. Dictate with the OpenWhispr hotkey into the Jira create form;
show the polished intake text landing in the description. Owner sets
labels `customer-approved`, `price-quoted`, `pickup-window`, assignee,
priority, due date, and clicks **Create** — the gate tap.

Say it plainly: "OpenWhispr — open-source, running locally — turned that
conversation into ticket text. I reviewed it and tapped create. Nothing
becomes a ticket without the owner's tap."

(If dictation mishears once, correct it at the gate and name why the gate
exists. If it fails twice, cut to the pre-typed synthetic ticket — see
CHECKLIST degrade gate — and narrate the voice path as roadmap.)

## 1:10–1:50 — The panel tells the truth: 85/100

Open the new ticket's Gate Receipt panel: **85/100**, missing seam =
`parts-ready`. "Voice created the ticket, but nobody checked stock yet —
so the gate names exactly what's missing before anyone promises the
customer anything." Owner checks parts, adds the label, refresh →
**100/100**. (Keep the not-ready zipper ticket as a 5-second cutaway only
if time is comfortably under; the voice ticket carries the story.)

## 1:50–2:20 — The owner mark

Type a short owner note. Click **Approve next step**. Show the receipt
comment landing on the ticket (it includes the Teamwork Graph summary).
Read the guardrail line aloud: "Customer updates are drafted only and are
never sent without the owner's explicit mark. This records the decision —
it does not message the customer." Optionally show **Hold** / **Needs
customer OK** as the other marks.

## 2:20–2:50 — Teamwork Graph context (bonus lane)

Point at the panel's Teamwork Graph section on the ready ticket: assignee
teams, linked goal, blocker, recent comment. "Curated graph queries, not
scraped context — and if an admin withholds a graph scope, it says the
data is partial instead of pretending nothing is linked." (Pre-seed and
wait for graph indexing before recording; if rows are empty, show the
honest partial note and move on — never fake it.)

## 2:50–3:30 — Rovo agent (bonus lane)

Open Rovo chat, select **Gate Receipt for Repair Shops**, ask:
"What is the gate receipt for REPAIR-1?" (real key). Show the agent
reporting the same score, missing seams, and graph context. "Same scoring
code, read-only action — the agent can't invent an approval that isn't on
the ticket."

## 3:30–4:00 — MCP tool (bonus lane)

Show **Gate Receipt MCP** in Rovo Studio (tool added to a custom agent) or
a third-party MCP client connected to
`https://mcp.atlassian.com/forge/<appId>` after admin enablement. Invoke
`get-gate-receipt` with the issue key; show the structured receipt +
graph context returning. "One action, three surfaces: panel, Rovo, MCP."

## 4:00–4:20 — Close

"Voice in, gate on the ticket, receipt for every mark. Gate Receipt for
Repair Shops — built on Forge: Jira panel, Rovo agent, MCP tool, and
Teamwork Graph context. Dictation by OpenWhispr, open source and local.
The human still decides."

## Pre-record checklist

- [ ] Voice setup rehearsed: OpenWhispr installed 🔐 (JJ approves
      install), local model downloaded, mic tested, hotkey dictation
      pastes cleanly into the Jira create form, custom dictionary loaded
      with shop terms; bilingual synthetic script rehearsed out loud
- [ ] Consent sign / indicator staged if showing the counter; synthetic
      customer only, no real voices or data
- [ ] Fallback typed synthetic ticket staged; keys noted for Rovo/MCP asks
- [ ] Graph seed done early (team assignee, goal link, blocker, comment);
      indexing lag allowed for; partial-note fallback rehearsed
- [ ] Panel + Rovo agent + MCP tool smoke-tested on the production install;
      external MCP exposure enabled by admin if showing a third-party client
- [ ] No real customer data anywhere on screen (tabs, notifications, dock)
- [ ] One clean take under 5:00; upload **public** to YouTube 🔐 (JJ)
