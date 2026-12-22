import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  userAri,
  workItemAri,
  parseTeams,
  parseGoals,
  parseComments,
  parseBlockers,
  graphErrors,
  summarizeGraphContext,
  emptyGraphContext,
  TWG_QUERIES,
} from '../src/teamwork.js';

const conn = (field, nodes) => ({
  data: { [field]: { edges: nodes.map((node) => ({ node })), pageInfo: { hasNextPage: false } } },
});

test('user ARI from accountId; rejects junk', () => {
  assert.equal(
    userAri('712020:5fb4febcfacfd60076a1c699'),
    'ari:cloud:identity::user/712020:5fb4febcfacfd60076a1c699'
  );
  assert.equal(userAri(null), null);
  assert.equal(userAri('has space'), null);
  assert.equal(userAri(''), null);
});

test('work item ARI needs cloudId + numeric issue id (config seam)', () => {
  assert.equal(
    workItemAri('a436116f-02ce-4520-8fbb-7301462a1674', '8843576'),
    'ari:cloud:jira:a436116f-02ce-4520-8fbb-7301462a1674:issue/8843576'
  );
  assert.equal(workItemAri(null, '8843576'), null);
  assert.equal(workItemAri('abc', 'REPAIR-12'), null);
  assert.equal(workItemAri('bad cloud', '123'), null);
});

test('parses assignee teams, ignoring null nodes', () => {
  const json = conn('atlassianUserInTeams', [
    { __typename: 'AtlassianTeam', id: 'ari:1', displayName: 'Counter Crew' },
    null,
    { __typename: 'AtlassianTeam', id: 'ari:2', displayName: 'Repair Bench' },
  ]);
  assert.deepEqual(parseTeams(json), ['Counter Crew', 'Repair Bench']);
});

test('parses linked goals with key/url; drops nameless', () => {
  const json = conn('jiraWorkItemGoals', [
    { __typename: 'AtlassianGoal', id: 'g1', name: 'Same-week turnaround', key: 'TURN', url: 'https://x' },
    { __typename: 'AtlassianGoal', id: 'g2' },
  ]);
  assert.deepEqual(parseGoals(json), [
    { name: 'Same-week turnaround', key: 'TURN', url: 'https://x' },
  ]);
});

test('parses recent comments, truncates long content', () => {
  const long = 'word '.repeat(60);
  const json = conn('jiraWorkItemComments', [
    { __typename: 'JiraWorkItemComment', id: 'c1', content: 'Parts arrived.', updatedAt: '2026-12-21' },
    { __typename: 'JiraWorkItemComment', id: 'c2', content: long },
  ]);
  const out = parseComments(json);
  assert.equal(out[0].content, 'Parts arrived.');
  assert.ok(out[1].content.length <= 140);
  assert.ok(out[1].content.endsWith('…'));
});

test('parses BLOCKED_BY hierarchy titles (title or summary)', () => {
  const json = conn('jiraWorkItemHierarchy', [
    { __typename: 'JiraWorkItem', id: 'i1', title: 'Order heel material' },
    { __typename: 'JiraWorkItem', id: 'i2', summary: 'Customer approval call' },
  ]);
  assert.deepEqual(parseBlockers(json), ['Order heel material', 'Customer approval call']);
});

test('missing scope shape (empty edges) parses to empty, never throws', () => {
  for (const [field, parse] of [
    ['atlassianUserInTeams', parseTeams],
    ['jiraWorkItemGoals', parseGoals],
    ['jiraWorkItemComments', parseComments],
    ['jiraWorkItemHierarchy', parseBlockers],
  ]) {
    assert.deepEqual(parse(conn(field, [])), []);
    assert.deepEqual(parse({}), []);
    assert.deepEqual(parse(null), []);
    assert.deepEqual(parse({ data: null, errors: [{ message: 'boom' }] }), []);
  }
});

test('graphErrors extracts messages defensively', () => {
  assert.deepEqual(graphErrors({ errors: [{ message: 'nope' }, {}] }), ['nope', 'Teamwork Graph error']);
  assert.deepEqual(graphErrors({}), []);
  assert.deepEqual(graphErrors(null), []);
});

test('summary names graph rows and flags partial notes honestly', () => {
  const ctx = summarizeGraphContext({
    teams: ['Counter Crew'],
    goals: [{ name: 'Same-week turnaround', key: 'TURN' }],
    blockers: ['Order heel material'],
    recentComments: [{ content: 'Parts arrived.' }],
    notes: ['Linked goals: scope not granted.'],
  });
  assert.equal(ctx.partial, true);
  assert.match(ctx.summary, /assignee teams: Counter Crew/);
  assert.match(ctx.summary, /linked goals: Same-week turnaround \(TURN\)/);
  assert.match(ctx.summary, /blocked by: Order heel material/);
  assert.match(ctx.summary, /Partial data:/);
});

test('empty context summary explains ambiguity, core unaffected', () => {
  const ctx = emptyGraphContext();
  assert.equal(ctx.partial, true);
  assert.match(ctx.summary, /no rows returned/);
  assert.match(ctx.summary, /scopes not granted/);
  assert.match(ctx.summary, /core gate receipt above is unaffected/);
  const s = summarizeGraphContext({});
  assert.match(s.summary, /no rows returned/);
});

test('curated queries only: no Cypher, operation names present, first<=25', () => {
  const all = Object.values(TWG_QUERIES).join('\n');
  assert.doesNotMatch(all, /cypher|MATCH|customQuery/i);
  assert.match(TWG_QUERIES.assigneeTeams, /query gateReceipt_assigneeTeams/);
  assert.match(TWG_QUERIES.blockers, /kinds: \[BLOCKED_BY\]/);
  for (const q of Object.values(TWG_QUERIES)) assert.match(q, /first: 5/);
});
