# Voice Intake — mic'd front counter (Stage 1) + livestream (Stage 2, gated)

> **Status: porch-only design, Dec 21, 2026 (JJ direction 19:42 MST).**
> Nothing is installed at the shop, nothing is promised to Mom or any
> customer, and this does not change the Codegeist core submission path.
> Deadline protection: voice intake is a **demo opening beat + roadmap**,
> never a dependency. If it fails tomorrow, the typed synthetic ticket
> demo ships unchanged (see CHECKLIST degrade gate).

## The idea in one line

The front counter is mic'd — customers know — so intake is spoken, not
written: **capture → transcribe → polish/structure → owner gate tap →
ticket**. No paper, no pen, no typing. Dictation is the interface; the
Gate Receipt panel is still the gate.

## Tool: OpenWhispr (external, MIT, credited — not part of the Forge app)

[OpenWhispr](https://github.com/OpenWhispr/openwhispr) is a third-party
open-source dictation app. It is **not** built by us, **not** part of the
Forge app, and **not** required for judges to test Gate Receipt. We credit
it wherever the demo shows it.

Verified from the repo README (Dec 21, 2026):

- **MIT licensed**, cross-platform (macOS / Windows / Linux).
- **Local offline transcription** (NVIDIA Parakeet, Whisper, and other
  local models); with local models, audio never leaves the device.
- **Global hotkey dictation into any app with automatic pasting**, plus a
  **dictation-translation hotkey** (speak one language, paste another).
- **Local speaker diarization** (on-device speaker labelling, no cloud
  required) and meeting transcription.
- **Custom dictionary + 100+ languages** in the free on-device tier.
- **Free vs paid split:** everything on-device is free, no account, no
  word limit. **Personal API access and MCP integration sit in the paid
  Cloud column**; free Cloud is capped (2,000 hosted words/week, 5 hours
  of meeting recordings/month at time of checking). So: local dictation =
  free; programmatic API/MCP = assume paid until entitlement is verified
  in JJ's own account.

Not verified (do not claim): Korean transcription quality, EN/KO
code-switching accuracy at a noisy counter, multi-speaker accuracy with
shop ambience, exact API/MCP endpoints or pricing, and automatic
structuring into ticket fields — field extraction is **our** design layer
(template + owner review), not an OpenWhispr feature claim.

## Stage 1 architecture — voice intake at the counter

```
Counter mic (visible, indicator light)
  → OpenWhispr local transcription (Parakeet/Whisper, offline)
      + speaker diarization (owner vs customer)
      + dictation translation when needed (KO ⇄ EN)
  → Polish/structure into ticket fields (template below;
    original transcript kept beside the polished version)
  → OWNER GATE TAP: owner reviews fields, fixes anything wrong,
    taps create — nothing becomes a ticket without this tap
  → Jira ticket created with labels only for seams actually confirmed
  → Gate Receipt panel scores it, names missing seams
  → Rovo agent / MCP tool / Teamwork Graph context on the same ticket
```

### Ticket fields extracted from intake

| Field | Source in conversation | Seam/label rule |
|---|---|---|
| Customer | name as spoken (or "walk-in") | never invent contact details |
| Item | shoes/bag/etc. + identifying detail | — |
| Issue | what needs repair, in customer's words | keep original wording |
| Price quoted | only if a price was actually stated | → label `price-quoted` |
| Pickup window | only if a window was actually stated | → label `pickup-window` |
| Customer approval | only after an explicit customer yes | → label `customer-approved` |
| Parts status | **never inferred from intake**; owner checks stock | → label `parts-ready` only after check |
| Assignee / priority / due date | owner sets at the gate tap | panel weights apply as usual |

Rules that keep the gate honest:

- **No label without evidence.** If price/pickup/approval wasn't said, the
  seam stays missing and the panel names it. That is the product working,
  not failing.
- **Raw beside polished.** The original transcript (and its language) is
  kept with the ticket draft so the owner can audit the polish. Polish
  never silently changes a price, date, or yes/no.
- **Owner tap is the create.** Stage 1 is end-to-end *except* the human
  gate: the system drafts the whole ticket, the owner confirms it. Same
  guardrail as the panel — customer updates drafted only, never sent
  without the owner's mark.
- **Low-confidence fields are flagged**, not filled: unclear name/price/
  date renders as `<__ confirm>` for the owner at the gate.

### Korean / English code-switching (first-class, not an afterthought)

Mom is Korean-fluent with limited English; customers may be either. So:

- Intake works in whichever language the conversation happens in,
  including mid-sentence switching; the ticket stores the **original
  transcript + an English polished version** side by side.
- Dictation translation lets Mom dictate/confirm in Korean and paste
  English ticket text; she always reviews in the language she's strongest
  in before the gate tap.
- A **custom dictionary** of shop terms (resole, heel cap, zipper,
  brand names, Korean shop vocabulary) is part of setup, not polish.
- Consent signage and the verbal notice are bilingual (below).
- Honest limit: code-switching accuracy is **unverified** until tested
  with real counter audio (synthetic test first). The owner gate exists
  precisely because transcription will sometimes be wrong.

## Consent design (Stage 1) — customers know, and can say no

Design to an all-party-consent standard regardless of local minimums;
have Joseph sanity-check the legal specifics before anything is installed
at the shop. This doc is a design, not legal advice.

- **Visible signage at the counter**, bilingual, before the mic zone:
  > 🎙️ "We use voice dictation to create your repair ticket — no paper
  > forms. Audio is transcribed on this computer. Prefer not to be
  > recorded? Just say so and we'll use paper."
  > 🎙️ "수선 접수 티켓 작성을 위해 음성 받아쓰기를 사용합니다. 종이 양식은
  > 없습니다. 음성은 이 컴퓨터에서만 글자로 변환됩니다. 녹음을 원하지
  > 않으시면 말씀해 주세요. 종이로 접수해 드리겠습니다."
  > *(Korean wording is a draft seam for Mom/JJ to correct before use.)*
- **Verbal notice** at greeting, one sentence, same offer of paper.
- **Recording indicator** visible whenever the mic is live; mic is
  push-to-talk / hotkey-started for intake, **not** always-on ambient
  capture of the whole shop day.
- **Pause + opt-out path:** one obvious pause control; opt-out = paper
  ticket, same service, no argument, no recording retained from that
  conversation.
- **No payment capture:** mic pauses for payment; card numbers, IDs, and
  other sensitive details are never dictated into a ticket. If a customer
  starts sharing something sensitive, owner pauses and redirects.
- **Retention/deletion defaults (proposed, JJ/Mom to mark):** raw audio
  deleted once the transcript is verified — same day by default, not
  archived; transcript lives only as part of the ticket record; a
  customer can ask for their intake transcript to be deleted and the
  owner can do it on the spot. Local-only processing (no cloud upload)
  is the default configuration.
- **Demo rule:** synthetic spoken intake only — fake customer, fake item,
  no real voices/data in the Codegeist video beyond JJ's own.

## Stage 2 — livestream for Mom (explicitly later, separately gated)

Eventually: a livestream so people can watch the craft. This is **not**
Stage 1 with a camera added. It requires its own gates, in order:

1. **Mom's explicit mark** — her shop, her face, her call; she can stop
   it any time. Nothing is promised or scheduled before that.
2. **Separate customer consent** — Stage 1 dictation consent never
   carries over to being on a public stream. Customers who decline are
   served off-camera, same as the paper path.
3. Platform, delay/moderation, what areas are never on camera (payment,
   personal details), and hours are decided then — not now.

Until those gates are marked, Stage 2 is a sentence in "What's next,"
nothing more.

## Integration paths, ranked (honest)

| Path | What it is | Cost / risk | When |
|---|---|---|---|
| **(a) Hotkey dictation → paste → owner creates** | OpenWhispr hotkey dictates polished intake into the Jira create form (summary/description); owner sets labels/fields, clicks Create. One human click, zero code. | Free (local). Risk: install/model-download/mic time tomorrow. | **Tomorrow's demo** |
| **(b) OpenWhispr API / MCP** | Programmatic access to notes/transcriptions; could feed a bridge that drafts the Jira ticket automatically up to the owner gate. | **Paid Cloud** per README pricing table; entitlement + endpoints unverified. | After Codegeist, if JJ marks it |
| **(c) MIT fork / bridge** | Fork OpenWhispr (MIT) or build a small local bridge: transcript → field extraction → Jira REST create-draft → owner gate in panel. Full control, local-only. | Real engineering + maintenance; consent/retention enforcement is ours. | Roadmap, post-deadline |

Claim discipline: tomorrow we demo **(a)** and say so. (b) and (c) are
roadmap sentences, not shipped features.

## Synthetic bilingual demo intake script (fake data, rehearsed)

Speakers: **JJ as customer (English)**, **JJ or a stand-in as owner**
(Korean lines can be read by JJ; do not put Mom on camera without her
mark). Fake customer "Demo Customer A", fake item, fake price.

> **Owner:** "안녕하세요! 수선 접수 도와드릴게요. 음성으로 티켓을 만들
> 거예요. 괜찮으시죠?"
> *(Hello! I'll help with your repair intake. We'll make the ticket by
> voice — is that okay?)*
>
> **Customer:** "Yes, that's fine. These are my demo boots — the heel
> cap is worn down and I need a resole before a trip."
>
> **Owner:** "힐 캡이랑 밑창 교체요. 가격은 45달러, 금요일 오후 4시에서
> 6시 사이에 찾으실 수 있어요. 진행할까요?"
> *(Heel cap and resole. Price is $45, pickup Friday between 4 and 6 PM.
> Shall we go ahead?)*
>
> **Customer:** "Forty-five dollars, Friday 4 to 6 — yes, approved.
> Please go ahead."
>
> **Owner (to camera):** "Intake done. No paper, no typing — now I
> review and tap create. Parts I still have to check myself."

Expected result after dictation-paste + owner create with labels
`customer-approved`, `price-quoted`, `pickup-window`, assignee/priority/
due set: panel scores **85/100**, missing seam = `parts-ready` — because
nobody checked stock yet. Owner checks, adds the label, panel → **100**.
That missing-seam beat *is* the demo: voice creates the ticket, the gate
still tells the truth.

Fallback if dictation mishears on camera: owner corrects the field at the
gate tap and says so — "that's why the human gate exists." One correction
is a feature demo; a second failure = cut to the typed ticket (CHECKLIST
degrade gate).
