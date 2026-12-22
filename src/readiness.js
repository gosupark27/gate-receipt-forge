// Pure, testable gate-receipt logic. No Forge imports here on purpose:
// the same module runs in the Forge function and under `node --test`.

export const REQUIRED_LABELS = [
  { label: 'customer-approved', seam: 'Customer approval', weight: 20,
    fix: 'Add label "customer-approved" only after the customer actually approves.' },
  { label: 'parts-ready', seam: 'Parts ready', weight: 15,
    fix: 'Add label "parts-ready" when the parts are in hand.' },
  { label: 'price-quoted', seam: 'Price quoted', weight: 15,
    fix: 'Add label "price-quoted" after the customer hears the price.' },
  { label: 'pickup-window', seam: 'Pickup window', weight: 15,
    fix: 'Add label "pickup-window" once a pickup window is agreed.' },
];

export const DECISIONS = [
  'Echo',
  'Align',
  'Push back',
  'Approve next step',
  'Hold',
  'Needs customer OK',
];

const ISSUE_KEY_RE = /^[A-Z][A-Z0-9_]*-\d+$/;

export function isValidIssueKey(key) {
  return typeof key === 'string' && ISSUE_KEY_RE.test(key.trim().toUpperCase());
}

export function normalizeIssueKey(key) {
  return String(key || '').trim().toUpperCase();
}

/**
 * Score a normalized Jira issue. Weights sum to 100:
 * labels 65 (20+15+15+15), assignee 15, due date 10, priority 5, status 5.
 * @param {{summary?,status?,assignee?,priority?,labels?,dueDate?,commentCount?}} issue
 */
export function computeReadiness(issue = {}) {
  const labels = new Set((issue.labels || []).map((l) => String(l).toLowerCase()));
  const checks = [];

  for (const req of REQUIRED_LABELS) {
    checks.push({
      seam: req.seam,
      label: req.label,
      weight: req.weight,
      present: labels.has(req.label),
      fix: req.fix,
    });
  }
  checks.push({
    seam: 'Assignee (who owns the next step)',
    weight: 15,
    present: Boolean(issue.assignee),
    fix: 'Assign the ticket to the person who owns the next step.',
  });
  checks.push({
    seam: 'Due date (promised-by)',
    weight: 10,
    present: Boolean(issue.dueDate),
    fix: 'Set a due date so the promise is visible.',
  });
  checks.push({
    seam: 'Priority',
    weight: 5,
    present: Boolean(issue.priority),
    fix: 'Set a priority so the queue can be sorted honestly.',
  });
  checks.push({
    seam: 'Status',
    weight: 5,
    present: Boolean(issue.status),
    fix: 'Move the ticket to a real workflow status.',
  });

  const score = checks.reduce((sum, c) => sum + (c.present ? c.weight : 0), 0);
  const missing = checks.filter((c) => !c.present);
  const present = checks.filter((c) => c.present);
  const band = score >= 85 ? 'Ready for next step'
    : score >= 55 ? 'Almost — close the named seams'
    : 'Not ready — context is missing';

  return { score, maxScore: 100, band, checks, present, missing };
}

/** Normalize a raw Jira REST v3 issue payload into the shape above. */
export function normalizeIssue(raw = {}) {
  const f = raw.fields || {};
  return {
    key: raw.key || null,
    issueId: raw.id || null,
    summary: f.summary || '(no summary)',
    status: f.status?.name || null,
    assignee: f.assignee?.displayName || null,
    assigneeAccountId: f.assignee?.accountId || null,
    priority: f.priority?.name || null,
    labels: Array.isArray(f.labels) ? f.labels : [],
    dueDate: f.duedate || null,
    commentCount: typeof f.comment?.total === 'number' ? f.comment.total : null,
  };
}

export function gateReceipt(rawIssue) {
  const issue = normalizeIssue(rawIssue);
  const readiness = computeReadiness(issue);
  return { issue, readiness };
}

/** One-paragraph receipt text shared by the panel, Rovo, and the comment. */
export function receiptSummary(receipt) {
  const { issue, readiness } = receipt;
  const missing = readiness.missing.length
    ? readiness.missing.map((m) => m.seam).join('; ')
    : 'none';
  return `${issue.key || 'Ticket'} "${issue.summary}" — readiness ` +
    `${readiness.score}/${readiness.maxScore} (${readiness.band}). ` +
    `Status: ${issue.status || 'unset'}; assignee: ${issue.assignee || 'unassigned'}; ` +
    `priority: ${issue.priority || 'unset'}; due: ${issue.dueDate || 'unset'}; ` +
    `comments: ${issue.commentCount ?? 'unknown'}. Missing seams: ${missing}.`;
}

export function isValidDecision(decision) {
  return DECISIONS.includes(decision);
}

/**
 * Build the ADF body for the owner-mark receipt comment.
 * The comment is a receipt of the owner's mark — it is NOT a customer
 * update, and nothing in this app sends anything to the customer.
 */
export function buildReceiptAdf({ decision, note, receipt, recordedAt, graphSummary }) {
  if (!isValidDecision(decision)) {
    throw new Error(`Invalid decision: ${decision}. Expected one of: ${DECISIONS.join(', ')}`);
  }
  const lines = [
    `Gate Receipt — owner mark: ${decision}`,
    receiptSummary(receipt),
  ];
  if (graphSummary && String(graphSummary).trim()) lines.push(String(graphSummary).trim());
  if (note && String(note).trim()) lines.push(`Owner note: ${String(note).trim()}`);
  lines.push(
    `Recorded: ${recordedAt || new Date().toISOString()}. ` +
    'Customer updates are drafted only and are never sent without the owner\'s explicit mark. ' +
    'This comment records the mark; it does not message the customer.'
  );
  return {
    type: 'doc',
    version: 1,
    content: lines.map((text) => ({
      type: 'paragraph',
      content: [{ type: 'text', text }],
    })),
  };
}
