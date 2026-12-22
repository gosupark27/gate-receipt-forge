import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReadiness,
  gateReceipt,
  buildReceiptAdf,
  isValidIssueKey,
  isValidDecision,
  receiptSummary,
} from '../src/readiness.js';

const fullIssue = {
  key: 'REPAIR-12',
  fields: {
    summary: 'Resole + heel, synthetic demo ticket',
    status: { name: 'In Progress' },
    assignee: { displayName: 'Demo Owner' },
    priority: { name: 'High' },
    labels: ['customer-approved', 'parts-ready', 'price-quoted', 'pickup-window'],
    duedate: '2026-12-24',
    comment: { total: 3 },
  },
};

test('full ticket scores 100 with no missing seams', () => {
  const { readiness } = gateReceipt(fullIssue);
  assert.equal(readiness.score, 100);
  assert.equal(readiness.missing.length, 0);
  assert.equal(readiness.band, 'Ready for next step');
});

test('empty ticket scores 0 and names every seam', () => {
  const readiness = computeReadiness({});
  assert.equal(readiness.score, 0);
  assert.equal(readiness.missing.length, 8);
  assert.ok(readiness.missing.some((m) => m.seam === 'Customer approval'));
});

test('weights sum to 100', () => {
  const readiness = computeReadiness({});
  assert.equal(readiness.checks.reduce((s, c) => s + c.weight, 0), 100);
});

test('partial ticket: only customer-approved + assignee = 35', () => {
  const readiness = computeReadiness({ labels: ['customer-approved'], assignee: 'Owner' });
  assert.equal(readiness.score, 35);
  assert.ok(readiness.missing.some((m) => m.label === 'parts-ready'));
});

test('labels are case-insensitive', () => {
  const readiness = computeReadiness({ labels: ['Customer-Approved'] });
  assert.equal(readiness.score, 20);
});

test('issue key validation', () => {
  assert.equal(isValidIssueKey('REPAIR-12'), true);
  assert.equal(isValidIssueKey('repair-12'), true);
  assert.equal(isValidIssueKey('REPAIR'), false);
  assert.equal(isValidIssueKey('12-REPAIR'), false);
  assert.equal(isValidIssueKey('REPAIR-12; DROP'), false);
  assert.equal(isValidIssueKey(undefined), false);
});

test('decision validation', () => {
  assert.equal(isValidDecision('Approve next step'), true);
  assert.equal(isValidDecision('Push back'), true);
  assert.equal(isValidDecision('Send to customer'), false);
});

test('ADF receipt states drafted-only guardrail and the mark', () => {
  const receipt = gateReceipt(fullIssue);
  const adf = buildReceiptAdf({
    decision: 'Hold',
    note: 'Waiting on heel material.',
    receipt,
    recordedAt: '2026-12-21T19:40:00-07:00',
  });
  assert.equal(adf.type, 'doc');
  assert.equal(adf.version, 1);
  const text = adf.content.map((p) => p.content[0].text).join('\n');
  assert.match(text, /owner mark: Hold/);
  assert.match(text, /never sent without the owner's explicit mark/);
  assert.match(text, /does not message the customer/);
  assert.match(text, /Waiting on heel material/);
});

test('ADF builder rejects an invalid decision', () => {
  const receipt = gateReceipt(fullIssue);
  assert.throws(() => buildReceiptAdf({ decision: 'Ship it', receipt }), /Invalid decision/);
});

test('summary names missing seams', () => {
  const receipt = gateReceipt({ key: 'REPAIR-3', fields: { summary: 'Zipper', labels: [] } });
  const summary = receiptSummary(receipt);
  assert.match(summary, /REPAIR-3/);
  assert.match(summary, /Customer approval/);
  assert.match(summary, /readiness 0\/100/);
});
