// Pure Teamwork Graph helpers. No Forge imports: unit-testable with mocks.
//
// Curated queries only (no persisted Cypher registration). Every parser is
// defensive: missing scopes return empty rows (never an error, per Atlassian
// docs), GraphQL errors become notes, and nothing here can break the core
// gate receipt.
//
// Verified against official docs Dec 21, 2026:
// - Curated fields: atlassianUserInTeams, jiraWorkItemGoals,
//   jiraWorkItemComments, jiraWorkItemHierarchy (kinds: [BLOCKED_BY]).
// - User ARI: ari:cloud:identity::user/{accountId}
// - Jira work item ARI: ari:cloud:jira:{cloudId}:issue/{issueId}
// - Scopes: read:graph:user:atlassian, read:graph:team:atlassian,
//   read:graph:issue:jira, read:graph:goal:atlassian,
//   read:graph:issue-comment:jira. Org/site admin must grant them.

export function userAri(accountId) {
  if (!accountId || typeof accountId !== 'string') return null;
  const id = accountId.trim();
  if (!id || /\s/.test(id)) return null;
  return `ari:cloud:identity::user/${id}`;
}

export function workItemAri(cloudId, issueId) {
  if (!cloudId || !issueId) return null;
  const site = String(cloudId).trim();
  const issue = String(issueId).trim();
  if (!/^[A-Za-z0-9-]+$/.test(site) || !/^\d+$/.test(issue)) return null;
  return `ari:cloud:jira:${site}:issue/${issue}`;
}

// Operation names follow the docs' companyName_queryName pattern.
export const TWG_QUERIES = {
  assigneeTeams: `
    query gateReceipt_assigneeTeams($userId: ID!) {
      atlassianUserInTeams(userId: $userId, first: 5) {
        edges { node { __typename ... on AtlassianTeam { id displayName } } }
        pageInfo { hasNextPage }
      }
    }`,
  linkedGoals: `
    query gateReceipt_linkedGoals($id: ID!) {
      jiraWorkItemGoals(id: $id, first: 5) {
        edges { node { __typename ... on AtlassianGoal { id name key url } } }
        pageInfo { hasNextPage }
      }
    }`,
  recentComments: `
    query gateReceipt_recentComments($id: ID!) {
      jiraWorkItemComments(id: $id, since: "P30D", first: 5) {
        edges {
          node {
            __typename
            ... on JiraWorkItemComment { id content createdAt updatedAt }
          }
        }
        pageInfo { hasNextPage }
      }
    }`,
  blockers: `
    query gateReceipt_blockers($id: ID!) {
      jiraWorkItemHierarchy(id: $id, kinds: [BLOCKED_BY], first: 5) {
        edges { node { __typename ... on JiraWorkItem { id summary } } }
        pageInfo { hasNextPage }
      }
    }`,
};

function nodesFrom(json, field) {
  const edges = json?.data?.[field]?.edges;
  if (!Array.isArray(edges)) return [];
  return edges.map((e) => e?.node).filter((n) => n && typeof n === 'object');
}

function truncate(text, max = 140) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export function parseTeams(json) {
  return nodesFrom(json, 'atlassianUserInTeams')
    .map((n) => n.displayName || n.name)
    .filter(Boolean)
    .map((name) => truncate(name, 80));
}

export function parseGoals(json) {
  return nodesFrom(json, 'jiraWorkItemGoals')
    .map((n) => ({ name: truncate(n.name || n.title, 80), key: n.key || null, url: n.url || null }))
    .filter((g) => g.name);
}

export function parseComments(json) {
  return nodesFrom(json, 'jiraWorkItemComments')
    .map((n) => ({
      content: truncate(n.content || n.body || n.text),
      updatedAt: n.updatedAt || n.createdAt || null,
    }))
    .filter((c) => c.content);
}

export function parseBlockers(json) {
  return nodesFrom(json, 'jiraWorkItemHierarchy')
    .map((n) => truncate(n.title || n.summary, 100))
    .filter(Boolean);
}

export function graphErrors(json) {
  if (!Array.isArray(json?.errors)) return [];
  return json.errors.map((e) => truncate(e?.message || 'Teamwork Graph error', 160)).filter(Boolean);
}

export function emptyGraphContext(notes = []) {
  return {
    teams: [],
    goals: [],
    recentComments: [],
    blockers: [],
    notes,
    partial: true,
    summary:
      'Teamwork Graph context: no rows returned. This can mean no linked ' +
      'graph data, graph scopes not granted by an admin, or graph indexing ' +
      'lag. The core gate receipt above is unaffected.',
  };
}

/** Build the graph-context object shown in the panel and returned by Rovo/MCP. */
export function summarizeGraphContext({
  teams = [],
  goals = [],
  recentComments = [],
  blockers = [],
  notes = [],
} = {}) {
  const parts = [];
  if (teams.length) parts.push(`assignee teams: ${teams.join(', ')}`);
  if (goals.length) {
    parts.push(`linked goals: ${goals.map((g) => (g.key ? `${g.name} (${g.key})` : g.name)).join(', ')}`);
  }
  if (blockers.length) parts.push(`blocked by: ${blockers.join('; ')}`);
  if (recentComments.length) {
    parts.push(
      `recent graph comments (${recentComments.length}): ` +
        recentComments.map((c) => `"${c.content}"`).join(' | ')
    );
  }
  const partial = notes.length > 0 || parts.length === 0;
  const summary = parts.length
    ? `Teamwork Graph context — ${parts.join('. ')}.` +
      (notes.length ? ` Partial data: ${notes.join(' ')}` : '')
    : emptyGraphContext(notes).summary +
      (notes.length ? ` Notes: ${notes.join(' ')}` : '');
  return { teams, goals, recentComments, blockers, notes, partial, summary };
}
