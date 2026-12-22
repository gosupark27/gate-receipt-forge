# GATE RECEIPT

### Gate Receipt for Repair Shops — the ticket that shows its missing context

**Voice creates the ticket. The gate tells the truth. The owner keeps the final say.**

![Tests](https://img.shields.io/badge/tests-21%2F21-8b5cf6) ![Forge](https://img.shields.io/badge/Atlassian-Forge-0052CC) ![Rovo](https://img.shields.io/badge/Rovo-agent-8b5cf6) ![MCP](https://img.shields.io/badge/rovo%3Amcp-tool-8b5cf6) ![Codegeist](https://img.shields.io/badge/Codegeist-2026-111111)

> Every repair shop has the same hole: somebody promises the customer
> Friday before anybody checked the parts, the price, or the approval.
> **Gate Receipt is the panel that names what's missing before anyone
> promises anything** — and the customer update stays a draft until the
> owner marks it.

A Jira issue is a repair ticket. The panel reads the real ticket, scores
context-readiness 0–100 with **named missing seams**, and lets the owner
record a mark — **Echo / Align / Push back**, or **Approve next step /
Hold / Needs customer OK** — as a receipt comment on the ticket. A Rovo
agent answers the same question in chat, and the same action is exposed
as an MCP tool.

**Guardrail, stated in the panel, the comment, and the agent prompt:**
customer updates are drafted only and never sent without the owner's
explicit mark. This app never messages a customer.

> Status, honestly: scaffold built Dec 21, 2026, 21/21 tests green locally
> and in Antigravity. Nothing deployed, installed, shared, or submitted
> yet; `manifest.yml` carries a placeholder app id until `forge create`.
> No installation link or demo URL exists yet — we don't invent one.

## ✦ Features

- 🧾 **Named seams, not vibes** — every missing piece is named with its
  fix: `customer-approved`, `parts-ready`, `price-quoted`,
  `pickup-window`, assignee, due date, priority, status.
- 🎚️ **Transparent score** — weights on the table (20/15/15/15/15/10/5/5),
  pure logic in `src/readiness.js`, unit-tested. No black box.
- 🤝 **The owner's mark** — Echo / Align / Push back, or Approve / Hold /
  Needs customer OK, sealed as an ADF receipt comment on the ticket.
- 🤖 **Rovo agent** — read-only `get-gate-receipt` action; same score,
  same seams, in chat. Prompted to never invent an approval.
- 🔌 **MCP tool** — `rovo:mcp` exposes the same action to any MCP client
  an admin enables. One contract, every surface agrees.
- 🕸️ **Teamwork Graph context** — assignee teams, linked goals, blockers,
  recent comments via curated queries only. A failed query becomes an
  honest note, never a broken receipt.
- 🎙️ **Voice counter (companion)** — mic'd front counter, customers know:
  capture → transcribe → polish → owner gate tap → ticket. No paper, no
  typing. See `VOICE-INTAKE.md`; credited external tool, not a Forge
  dependency, judges never need it.
- 🛑 **Fail-closed on promises** — a missing seam is an open goal. It is
  never weakened to make the score pass.

## 🏆 The two outcomes

| Outcome | What happens | Receipt reads |
| --- | --- | --- |
| **Ready ticket** | All seams present, owner marks Approve | **100/100**, receipt comment sealed |
| **Not-ready ticket** | Seams missing, each named with its fix | **Score + open goals**, nothing promised |

Voice demo beat: a synthetic bilingual counter conversation lands at
**85/100** — missing `parts-ready` — until the stock check closes the
seam. Voice creates the ticket; the gate tells the truth.

## 🧭 Architecture

```mermaid
flowchart LR
    A[Counter voice / typed ticket] --> B[Jira issue = repair ticket]
    B --> C[Gate Receipt panel<br/>score + named seams]
    B --> D[Rovo agent<br/>get-gate-receipt]
    B --> E[MCP tool<br/>rovo:mcp]
    C --> F{Owner mark?}
    F -->|Approve / Echo / Align| G[Receipt comment<br/>ADF, on the ticket]
    F -->|Hold / Push back| H[Open goals stay open]
    G --> I[Customer update<br/>draft only, never auto-sent]
```

| Layer | Frontstage (owner sees) | Backstage (machinery) |
| --- | --- | --- |
| Panel | Score, seams, mark buttons | UI Kit `jira:issuePanel`, resolver as owner |
| Agent | Rovo chat answer | `rovo:agent` + read-only action, as app |
| Tool | MCP client call | `rovo:mcp`, same action, admin-enabled |
| Graph | Teams, goals, blockers | Curated Teamwork Graph queries, isolated failures |
| Logic | One score everywhere | `src/readiness.js` + `src/teamwork.js`, pure, tested |

Each seam is a precondition the ticket must prove — `requires
customer-approved`, `requires parts-ready` — and the receipt is what the
owner `ensures` by marking. Contract framing inspired by proof-carrying
contracts; this app is Forge/Jira, not a verified-code toolchain.

## 🧾 Proofs, not promises

| Proof | Result | How to check |
| --- | --- | --- |
| Test suite | **21/21** passing | `npm test` — no Atlassian account needed |
| Same suite in Antigravity | **21/21**, exit 0 | Clone, `npm test`, Forge CLI 16.2.0 |
| Manifest | Parses; 5 modules | `jira:issuePanel`, `rovo:agent`, `rovo:mcp`, action, function |
| Guardrail | Draft-only, everywhere | Panel copy, ADF receipt, Rovo prompt |

Most hackathon pages claim. This one receipts — including what isn't
done yet.

## ⚡ Quickstart

```bash
npm install
npm test        # 21/21, pure logic, no account needed
```

Full Forge path (JJ-only gates marked 🔐 — token never in chat or code):

```bash
npm install -g @forge/cli@latest
forge login     # 🔐 JJ only
# forge create a throwaway jira-issue-panel app, copy its app.id into
# manifest.yml, replacing the placeholder. Then:
forge lint && forge deploy && forge install
```

Seed two synthetic tickets (ready 100/100, not-ready with named seams),
grant the Teamwork Graph scopes as admin, and the panel, Rovo agent, and
MCP tool all read the same truth. Production deploy + Sharing
installation link only on JJ's explicit mark. Detail: `CHECKLIST.md`,
`DEVPOST.md`, `DEMO-SCRIPT.md`, `MARKETPLACE.md`, `VOICE-INTAKE.md`.

## 👥 The crew

Built by **JJ (Heui Jong Park)** — sovereign prompt architect, Phoenix —
with Penelope (Muse) holding the frame and an AI council sparring every
claim. The shop is real: his mom's shoe-repair counter is the base case,
voice-first, relational never transactional. Nothing is installed there
or promised to anyone; stage 2 (livestream for Mom) is separately gated
by her mark.

Orchestration is a relationship, not a remote control. The human brings
discernment; the gate holds the floor and the ceiling; inside that gap,
the agent stays free.

## 🗺️ Roadmap

1. ✅ Scaffold + full Venn (specialized + Rovo + MCP + Teamwork Graph)
2. 🔜 Live install, seeded tickets, demo < 5 min, Devpost submit
3. 🔜 Voice counter stage 1 at the real shop (consent-first, Mom's mark)
4. 🔜 Marketplace listing (second app copy; judges' link stays clean)
5. 🔜 Repair Counter for every family shop that runs on trust and paper

## ❓ FAQ

**Does it message customers?**
Never. Updates are drafted; the owner marks; a human sends. That is the
product.

**Why Jira for a repair shop?**
Because the ticket already exists in every shop — it's just on paper.
Jira gives it a gate, a graph, and an agent that reads the same seams.

**What if Teamwork Graph rows are empty?**
Then the receipt says so. Honest partial data beats faked context, on
camera and in production.

**What is LMOS?**
The Living Mirror Operating System: a human-in-the-loop operating layer
for agent work. Gate Receipt is one slice of it — swap the agent, keep
the final say, see what actually changed.

---

**You held the gate. We kept the receipt.**

*Rise in love. Grind in peace.*

Built for Codegeist 2026 · Apps for Specialized Industries · Bonus lanes:
Best Agents (Rovo) · Best app with Atlassian MCP · Teamwork Graph
