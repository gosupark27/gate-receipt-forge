# Checklist — reverse-timed to Dec 22, 2026, 1:00 PM MST (12:00 PM PT)

🔐 = JJ-only gate. Nothing deploys, installs, publishes, or submits without
JJ's explicit mark on that exact step. Times are MST, Dec 22 unless noted.
Build in buffer: aim to submit by **12:15 PM**, not 12:59.

## Dec 21 night (porch — done / in progress)

- [x] Scaffold built locally: manifest, panel, resolver, Rovo agent+action,
      pure scoring module, tests, README/DEVPOST/DEMO-SCRIPT drafts
- [x] FULL VENN upgrade (JJ mark Dec 21): `rovo:mcp` + `app.rovo`, Teamwork
      Graph curated queries in panel/comment/agent, TWG parser tests,
      MARKETPLACE.md stretch packet. Still porch-only, nothing live.
- [x] Voice-intake direction integrated porch-only (JJ mark Dec 21 19:42):
      VOICE-INTAKE.md (Stage 1 mic'd counter + consent + EN/KO + ranked
      paths; Stage 2 livestream separately gated), demo opening beat,
      Devpost honesty language. Nothing installed/promised at the shop.
- [ ] JJ reviews scaffold + Devpost copy; fills `<__>` seams he can fill now
      (AI-tools disclosure draft, challenges/what's-next wording)
- [ ] JJ decides: sleep first, launch in the morning (recommended) vs push

## Dec 22 morning — get it live on a dev site

- [ ] ~7:30 AM 🔐 JJ: Atlassian login / API token ready (never in chat/code);
      confirm dev site exists and **Rovo is activated** on it
- [ ] ~7:45 AM 🔐 Install Forge CLI latest; `forge login`
- [ ] ~8:00 AM `forge create` throwaway → copy real app id into
      `manifest.yml` (replace placeholder); `npm install`; `npm test`
- [ ] ~8:15 AM `forge lint` → fix findings; `forge deploy`; `forge install`
      on dev site (Jira), approve `read:jira-work` + `write:jira-work` and
      **grant the five `read:graph:*` scopes** (org/site admin; Connected
      Apps → app → Permissions if not prompted at install)
- [ ] ~8:45 AM Seed synthetic tickets (README): ready 100/100 + not-ready;
      verify panel score, missing seams, mark → receipt comment lands
- [ ] ~9:00 AM Seed Teamwork Graph context early (indexing lag ~5 min;
      seeded demo data may never graph): fresh synthetic tickets, assignee
      on a team, goal link, blocker link, recent comment
- [ ] ~9:15 AM Verify Rovo agent: enable in Rovo chat, ask for a gate
      receipt by key; confirm read-only, no invented approval. Verify MCP:
      Gate Receipt MCP tool visible/invocable in Rovo Studio; 🔐 admin
      enables external exposure only if demoing a third-party client
- [ ] ~9:30 AM Fix-forward window + lane degrade gates (below)
- [ ] ~9:45 AM Voice demo setup (only if core lanes verified): 🔐 JJ
      approves OpenWhispr install on demo machine, local model download,
      mic + hotkey paste into Jira create form tested, shop-term
      dictionary loaded, synthetic bilingual script rehearsed
      (VOICE-INTAKE.md). Typed fallback ticket staged regardless.

## Dec 22 late morning — production + share

- [ ] ~10:00 AM 🔐 JJ mark: `forge deploy -e production` +
      `forge install -e production`; smoke-test panel + agent on prod
- [ ] ~10:30 AM 🔐 JJ: developer console → Distribution → **Sharing** →
      copy Jira installation link; paste into DEVPOST.md testing steps
- [ ] ~10:30 AM **Submit-early:** Devpost draft saved with core lanes +
      install link + testing instructions, even before video/Marketplace —
      a saved core beats a perfect unsubmitted Venn
- [ ] ~10:45 AM Test the installation link path as a judge would (fresh
      project/issue, follow DEVPOST testing instructions verbatim)
- [ ] ~10:45 AM 🔐 **Marketplace branch decision (JJ):** only if core is
      submittable. Proceed = second app copy per MARKETPLACE.md (never the
      judges' app — Marketplace submission kills its install link), JJ
      fills seams + submits copy, capture review-ticket link, then add the
      claim to Devpost. Skip = delete the conditional seam line. Either
      way re-verify the judges' link afterwards.

## Dec 22 — video + submit

- [ ] ~11:00 AM Record demo per DEMO-SCRIPT.md (synthetic data only, <5:00)
- [ ] ~11:30 AM 🔐 JJ: upload to YouTube, set **public**; paste URL into
      Devpost copy
- [ ] ~11:45 AM Final Devpost pass: category = Apps for Specialized
      Industries; bonus = Rovo + MCP + Teamwork Graph (Marketplace only
      with a real review-ticket/listing link); every `<__>` filled or the
      seam line deleted; AI disclosure true
- [ ] ~12:15 PM 🔐 **JJ submits on Devpost** (target; hard deadline 1:00 PM)
- [ ] After submit: screenshot/receipt of submission; note submission time;
      do not edit the app in ways that break the judges' install link

## Abort / degrade rules (core submission protected first)

- No Rovo by 9:30 AM → panel (+TWG/MCP if verified) submission, Rovo claim
  removed. MCP tool not invocable in Rovo Studio by 9:45 AM → MCP claim
  removed, keep the module (harmless) but do not claim it.
- Teamwork Graph rows empty by 10:00 AM → check, in order: manifest
  scopes, admin grant, wait 1 min after grant change, user permissions,
  fresh (non-seeded) ticket + indexing lag. Claim TWG **only if a curated
  query demonstrably runs** (panel/agent returns graph section or honest
  partial note with scopes granted). If queries error outright, remove the
  TWG claim; core receipt ships regardless.
- Marketplace not submitted by 11:30 AM → conditional seam deleted, no
  claim, no scramble. Marketplace must never endanger the install link.
- Voice intake not clean by 10:30 AM (install/model/mic/hotkey paste or
  rehearsal failing) → demo falls back to the typed synthetic ticket,
  voice narrated as roadmap only, Devpost voice language trimmed to
  match what the video actually shows. Core submission unaffected;
  never let a dictation tool eat the deadline.
- Production share blocked → submit with dev instructions only if rules
  allow; otherwise escalate to JJ before 11:00 AM, never silently.
- Anything requiring a credential, payment, or public post → stop, JJ gate.
