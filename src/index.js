import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import {
  gateReceipt,
  receiptSummary,
  buildReceiptAdf,
  isValidDecision,
  isValidIssueKey,
  normalizeIssueKey,
  DECISIONS,
} from './readiness.js';
import {
  TWG_QUERIES,
  userAri,
  workItemAri,
  parseTeams,
  parseGoals,
  parseComments,
  parseBlockers,
  graphErrors,
  summarizeGraphContext,
  emptyGraphContext,
} from './teamwork.js';

const FIELDS = 'summary,status,assignee,priority,labels,duedate,comment';

async function fetchIssue(client, issueKey) {
  const response = await client.requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${FIELDS}`
  );
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Jira read failed for ${issueKey}: HTTP ${response.status} ${body.slice(0, 200)}`);
  }
  return response.json();
}

// Prefer the issue the panel is actually rendered on (deterministic context)
// over a client-supplied key; fall back to a validated payload key.
function resolveIssueKey(payload, context) {
  const fromContext = context?.extension?.issue?.key;
  const candidate = normalizeIssueKey(fromContext || payload?.issueKey);
  if (!isValidIssueKey(candidate)) {
    throw new Error('A valid Jira issue key is required (for example REPAIR-12).');
  }
  return candidate;
}

/**
 * Teamwork Graph enrichment via curated queries only. Runs asUser (rows are
 * permission-filtered for that user; missing admin-granted scopes return
 * empty rows, not errors). Each query is isolated: any failure becomes a
 * note and can never break the core receipt.
 *
 * Config seam: issue-ARI queries need the site cloudId. The panel resolver
 * context provides context.cloudId; Rovo/MCP payloads may or may not carry
 * one (payload.cloudId / payload.context.cloudId). When no cloudId is
 * available those three queries are skipped with an honest note, and the
 * assignee-teams query (user ARI only) still runs.
 */
async function fetchGraphContext(receipt, cloudId) {
  const notes = [];
  const run = async (label, query, variables, parse) => {
    try {
      const response = await api.asUser().requestTeamworkGraph(query, variables);
      const json = await response.json().catch(() => null);
      if (!json) {
        notes.push(`${label}: unreadable Teamwork Graph response.`);
        return [];
      }
      const errors = graphErrors(json);
      if (errors.length) notes.push(`${label}: ${errors.join('; ')}`);
      return parse(json);
    } catch (err) {
      notes.push(`${label}: ${String(err?.message || err).slice(0, 160)}`);
      return [];
    }
  };

  try {
    const assigneeAri = userAri(receipt.issue.assigneeAccountId);
    const itemAri = workItemAri(cloudId, receipt.issue.issueId);
    if (!assigneeAri) notes.push('Assignee teams skipped: ticket has no assignee account id.');
    if (!itemAri) {
      notes.push(
        'Linked goals / recent comments / blockers skipped: site cloudId not ' +
          'available in this invocation context (config seam — panel context provides it).'
      );
    }
    const [teams, goals, recentComments, blockers] = await Promise.all([
      assigneeAri
        ? run('Assignee teams', TWG_QUERIES.assigneeTeams, { userId: assigneeAri }, parseTeams)
        : [],
      itemAri ? run('Linked goals', TWG_QUERIES.linkedGoals, { id: itemAri }, parseGoals) : [],
      itemAri
        ? run('Recent comments', TWG_QUERIES.recentComments, { id: itemAri }, parseComments)
        : [],
      itemAri ? run('Blockers', TWG_QUERIES.blockers, { id: itemAri }, parseBlockers) : [],
    ]);
    return summarizeGraphContext({ teams, goals, recentComments, blockers, notes });
  } catch (err) {
    return emptyGraphContext([`Teamwork Graph unavailable: ${String(err?.message || err).slice(0, 160)}`]);
  }
}

const resolver = new Resolver();

resolver.define('getGateReceipt', async ({ payload, context }) => {
  const issueKey = resolveIssueKey(payload, context);
  // Panel path: read as the signed-in owner, so Jira permissions apply.
  const raw = await fetchIssue(api.asUser(), issueKey);
  const receipt = gateReceipt(raw);
  const graph = await fetchGraphContext(receipt, context?.cloudId);
  return { ...receipt, graph };
});

resolver.define('recordDecision', async ({ payload, context }) => {
  const issueKey = resolveIssueKey(payload, context);
  const decision = payload?.decision;
  if (!isValidDecision(decision)) {
    throw new Error(`Invalid decision. Expected one of: ${DECISIONS.join(', ')}`);
  }
  const note = typeof payload?.note === 'string' ? payload.note.slice(0, 1000) : '';
  const raw = await fetchIssue(api.asUser(), issueKey);
  const receipt = gateReceipt(raw);
  const graph = await fetchGraphContext(receipt, context?.cloudId);
  const body = {
    body: buildReceiptAdf({ decision, note, receipt, graphSummary: graph.summary }),
  };
  // Comment is authored by the owner (asUser) — the receipt of their mark.
  // This writes a Jira comment only; it never messages the customer.
  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}/comment`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    }
  );
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Recording the mark failed: HTTP ${response.status} ${text.slice(0, 200)}`);
  }
  const created = await response.json().catch(() => ({}));
  return { ok: true, decision, issueKey, commentId: created.id || null, receipt: { ...receipt, graph } };
});

export const handler = resolver.getDefinitions();

/**
 * Rovo action handler (manifest: action/get-gate-receipt, verb GET), also
 * exposed as an MCP tool via rovo:mcp. Read-only. Jira read runs as the app,
 * bounded by installed scopes and the app's Jira project permissions.
 * Teamwork Graph enrichment runs asUser and degrades to notes if no user
 * context or scopes are available. It never writes and never sends.
 */
export async function getGateReceiptAction(payload) {
  const candidate = normalizeIssueKey(
    payload?.issueKey || payload?.context?.jira?.issueKey
  );
  if (!isValidIssueKey(candidate)) {
    return {
      error: 'A valid Jira issue key is required (for example REPAIR-12). Ask the user for one; do not guess.',
    };
  }
  try {
    const raw = await fetchIssue(api.asApp(), candidate);
    const receipt = gateReceipt(raw);
    const cloudId = payload?.cloudId || payload?.context?.cloudId || null;
    const graph = await fetchGraphContext(receipt, cloudId);
    const { assigneeAccountId, ...publicIssue } = receipt.issue;
    return {
      issueKey: candidate,
      summary: `${receiptSummary(receipt)} ${graph.summary}`,
      score: receipt.readiness.score,
      maxScore: receipt.readiness.maxScore,
      band: receipt.readiness.band,
      presentSeams: receipt.readiness.present.map((c) => c.seam),
      missingSeams: receipt.readiness.missing.map((c) => ({ seam: c.seam, fix: c.fix })),
      issue: publicIssue,
      graphContext: graph,
      guardrail:
        'Customer updates are drafted only and never sent without the owner\'s explicit mark. ' +
        'Do not claim customer approval unless the customer-approved seam is present. ' +
        'If graphContext.partial is true, say the Teamwork Graph data is partial; ' +
        'empty graph rows can mean scopes were not granted, not that nothing is linked.',
    };
  } catch (err) {
    return { error: `Could not read ${candidate}: ${err.message}` };
  }
}
