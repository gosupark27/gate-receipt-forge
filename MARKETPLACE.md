# Marketplace prep packet — Gate Receipt for Repair Shops (STRETCH, conditional)

> Status Dec 21, 2026: **prep only. Nothing submitted, listed, or published.**
> Marketplace is claimed on Devpost **only if** a listing/review ticket
> actually exists before the deadline; until then it is a `<__>` seam.
>
> ⚠️ **Sequencing conflict (verified, Atlassian "Distribute your apps"):**
> apps that have a license in the manifest or **have been submitted for
> listing on Marketplace can't be shared via installation link.** Judges
> need a working installation link. Therefore the Marketplace submission
> must use a **second copy of the same code registered as a separate app**
> (its own app id), while the original app stays unlicensed and
> Sharing-enabled for judges. Never submit the judges' app itself to
> Marketplace before judging is done. Removing a listing does not restore
> the installation link.
>
> Branch decision gate: see CHECKLIST.md (~10:45 AM Dec 22). Core
> submission (panel + Rovo + MCP + Teamwork Graph) is protected first;
> Marketplace only proceeds if the core is already submittable.

## Listing copy (draft — JJ approves exact text 🔐)

- **App name:** Gate Receipt for Repair Shops
- **Tagline:** A repair ticket that shows its missing context before anyone
  promises the customer anything.
- **Category:** <__ JJ seam: pick from Marketplace taxonomy at submission,
  e.g. Project management / Service management — confirm what the form
  offers; do not guess here.>
- **Pricing:** <__ JJ seam: free vs paid. Note: a `licensing` entry in the
  manifest also kills installation-link sharing — keep the judges' copy
  unlicensed regardless. If paid, the Marketplace copy needs licensing
  config + payment details; that is a JJ-only decision.>
- **Long description (draft):**

  Small repair shops run on context that lives in the owner's head: did the
  customer approve the price? Are the parts in? When is pickup? Gate
  Receipt puts that gate on the Jira ticket itself.

  - A Jira issue panel computes a transparent 0–100 context-readiness
    score for a repair ticket. Every point is accounted for —
    customer-approved, parts-ready, price-quoted, pickup-window labels,
    assignee, due date, priority, status — and every missing seam is named
    with the exact fix.
  - The owner records Echo / Align / Push back or Approve next step / Hold
    / Needs customer OK. The mark is written back as a receipt comment on
    the ticket. Customer updates are drafted only and are never sent
    without the owner's explicit mark; the app never messages a customer.
  - Teamwork Graph context enriches the receipt: the assignee's teams,
    goals linked to the ticket, blockers, and recent comments — with
    honest partial-data notes when an admin has not granted graph scopes.
  - A Rovo agent answers "what's missing on this ticket?" in chat, and the
    same read-only action is exposed as an MCP tool (`rovo:mcp`) for
    Rovo Studio agents and, when an admin enables external exposure,
    third-party MCP clients.

## Scope justifications (every manifest scope)

| Scope | Why the app needs it |
|---|---|
| `read:jira-work` | Read the repair ticket (summary, status, assignee, priority, labels, due date, comment count) to compute the readiness score in the panel and the Rovo/MCP action. |
| `write:jira-work` | Write the owner's mark back as a receipt comment on the ticket. This is the app's only write; it never messages customers. |
| `read:graph:user:atlassian` | Teamwork Graph: AtlassianUser is the starting object for the assignee-teams curated query. Read-only. |
| `read:graph:team:atlassian` | Teamwork Graph: AtlassianTeam rows returned by `atlassianUserInTeams`. Read-only. |
| `read:graph:issue:jira` | Teamwork Graph: JiraWorkItem is the starting/returned object for linked-goals, recent-comments, and blocked-by curated queries. Read-only. |
| `read:graph:goal:atlassian` | Teamwork Graph: AtlassianGoal rows returned by `jiraWorkItemGoals`. Read-only. |
| `read:graph:issue-comment:jira` | Teamwork Graph: JiraWorkItemComment rows returned by `jiraWorkItemComments`. Read-only. |

Admins can withhold any graph scope; the app degrades to an honest
"partial / no graph rows" note and the core receipt still works.

## Privacy & security answers (DRAFT — JJ review seam 🔐)

Do not submit these as final without JJ's review. They describe the
current code truthfully; JJ owns the final answers.

- **Data accessed:** Jira issue fields listed above on tickets where the
  panel is opened or the action is invoked; Teamwork Graph rows for the
  assignee/ticket via curated queries, permission-filtered for the
  invoking user.
- **Data stored by the app:** None. No Forge storage, no external
  database, no analytics. The only persisted artifact is the receipt
  comment the owner explicitly records on their own Jira ticket.
- **External egress:** None. No external fetch permissions in the
  manifest; all calls go to Jira and Teamwork Graph APIs inside
  Atlassian Cloud.
- **Customer data:** The app never contacts customers and sends nothing
  externally. Demo/seed data must be synthetic.
- **Runs on Atlassian:** Forge-hosted functions + UI Kit native render.
  <__ JJ seam: confirm current "Runs on Atlassian" eligibility wording at
  submission time.>
- **Privacy policy URL:** <__ JJ seam — must exist and be JJ-approved
  before submission. Do not invent a URL.>
- **EULA / terms:** <__ JJ seam — JJ chooses standard Atlassian terms vs
  custom; legal text is not drafted here as final.>
- **Security questionnaire / partner verification:** <__ JJ seam —
  Marketplace review is blocked until partner verification, Privacy &
  Security tab, and the security questionnaire are done (per Atlassian
  partner docs/community reports). Expect review to take ~a week; the
  Codegeist bonus only needs the app *submitted for listing* with the
  review-ticket link, per Devpost rules — verify exact wording before
  claiming.>

## Support / docs placeholders (JJ seams)

- Support email: <__ JJ>
- Support URL / docs URL: <__ JJ>
- Vendor name: <__ JJ — legal/display name for the listing>
- Contact for security reports: <__ JJ>

## Visual asset checklist

- [ ] App icon (Marketplace spec size/format — verify in partner portal)
- [ ] Logo / banner image
- [ ] Screenshots: panel 100/100, panel with missing seams, Teamwork Graph
      context section, Rovo agent answer, receipt comment (synthetic data
      only, no real customer names/numbers)
- [ ] Optional: demo video reuse (public YouTube, <5 min) if the form
      accepts it

## Exact submission sequence (JJ-only gates 🔐)

1. Core first: production deploy + Sharing + judges' installation link
   verified working (CHECKLIST.md). **Do not touch Marketplace until the
   core submission is submittable.**
2. 🔐 JJ branch decision (~10:45 AM Dec 22): proceed with Marketplace
   stretch or skip it. Skipping costs only the conditional bonus lane.
3. Create the **second app copy**: `forge create` a new app (new app id),
   copy this project's code + manifest into it, set its `app.id`, deploy
   to production. The judges' app remains untouched and unlicensed.
4. 🔐 JJ: developer console on the *copy* → Distribution → **Sharing**
   (required before Marketplace submission; "sharing within organization"
   cannot be listed).
5. 🔐 JJ: Marketplace partner portal → create listing → paste copy above,
   fill every `<__>` seam, upload assets, complete Privacy & Security tab
   + security questionnaire + partner verification if prompted.
6. 🔐 JJ submits the copy for listing. Capture the **review ticket link**
   (or listing link if approved) — only then may Devpost claim the
   Marketplace bonus, with that link as evidence.
7. Re-verify the judges' installation link still installs after all of
   the above. If anything broke it, the core submission wins: remove the
   Marketplace claim, keep the link.
