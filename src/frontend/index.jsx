import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Inline,
  Label,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  TextArea,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const DECISIONS = [
  'Echo',
  'Align',
  'Push back',
  'Approve next step',
  'Hold',
  'Needs customer OK',
];

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [recorded, setRecorded] = useState(null);

  const load = async () => {
    setError(null);
    try {
      const data = await invoke('getGateReceipt', { issueKey });
      setReceipt(data);
    } catch (err) {
      setError(err.message || String(err));
    }
  };

  useEffect(() => {
    if (issueKey) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issueKey]);

  const record = async (decision) => {
    setBusy(true);
    setError(null);
    setRecorded(null);
    try {
      const result = await invoke('recordDecision', { issueKey, decision, note });
      setRecorded(result);
      setReceipt(result.receipt);
      setNote('');
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  if (!context) return <Spinner />;
  if (error && !receipt) {
    return (
      <SectionMessage appearance="warning" title="Gate Receipt could not load">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }
  if (!receipt) return <Spinner />;

  const { issue, readiness, graph } = receipt;

  return (
    <Stack space="space.150">
      <Inline space="space.100">
        <Text>
          <strong>Gate Receipt</strong> — {issue.key}: {issue.summary}
        </Text>
        <Lozenge appearance={readiness.score >= 85 ? 'success' : 'default'}>
          {readiness.score}/{readiness.maxScore}
        </Lozenge>
      </Inline>
      <Text>
        {readiness.band}. Status: {issue.status || 'unset'} · Assignee:{' '}
        {issue.assignee || 'unassigned'} · Priority: {issue.priority || 'unset'} ·
        Due: {issue.dueDate || 'unset'} · Comments: {issue.commentCount ?? 'unknown'}
      </Text>

      {readiness.missing.length === 0 ? (
        <SectionMessage appearance="success" title="All seams present">
          <Text>Every named seam is on the ticket. The owner can mark the next step.</Text>
        </SectionMessage>
      ) : (
        <Stack space="space.050">
          <Text>
            <strong>Missing seams</strong> (named, with the fix):
          </Text>
          {readiness.missing.map((m) => (
            <Text key={m.seam}>
              • {m.seam} (−{m.weight}) — {m.fix}
            </Text>
          ))}
        </Stack>
      )}


      <Stack space="space.050">
        <Text>
          <strong>Teamwork Graph context</strong>
          {graph?.partial ? ' (partial — see note)' : ''}
        </Text>
        {graph?.teams?.length ? (
          <Text>Assignee teams: {graph.teams.join(', ')}</Text>
        ) : null}
        {graph?.goals?.length ? (
          <Text>
            Linked goals:{' '}
            {graph.goals.map((g) => (g.key ? `${g.name} (${g.key})` : g.name)).join(', ')}
          </Text>
        ) : null}
        {graph?.blockers?.length ? (
          <Text>Blocked by: {graph.blockers.join('; ')}</Text>
        ) : null}
        {graph?.recentComments?.length ? (
          <Stack space="space.050">
            <Text>Recent graph comments:</Text>
            {graph.recentComments.map((c, i) => (
              <Text key={i}>• “{c.content}”</Text>
            ))}
          </Stack>
        ) : null}
        <Text>
          {graph?.summary ||
            'No Teamwork Graph rows returned. The core receipt above is unaffected.'}
        </Text>
      </Stack>

      <SectionMessage appearance="information" title="Drafted only — never auto-sent">
        <Text>
          Customer updates are drafted only and are never sent without the
          owner's explicit mark. Recording a mark below writes a receipt
          comment on this Jira ticket; it does not message the customer.
        </Text>
      </SectionMessage>

      <Stack space="space.050">
        <Label labelFor="gate-note">Owner note (optional, goes in the receipt)</Label>
        <TextArea
          id="gate-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Customer approved the resole on the phone; pickup Friday."
        />
      </Stack>

      <Inline space="space.100">
        {DECISIONS.map((decision) => (
          <Button
            key={decision}
            appearance={decision === 'Approve next step' ? 'primary' : 'default'}
            isDisabled={busy}
            onClick={() => record(decision)}
          >
            {decision}
          </Button>
        ))}
        <Button appearance="subtle" isDisabled={busy} onClick={load}>
          Refresh
        </Button>
      </Inline>

      {busy ? <Spinner /> : null}
      {recorded ? (
        <SectionMessage appearance="success" title="Mark recorded">
          <Text>
            "{recorded.decision}" recorded as a receipt comment on {recorded.issueKey}
            {recorded.commentId ? ` (comment ${recorded.commentId})` : ''}. Nothing was
            sent to the customer.
          </Text>
        </SectionMessage>
      ) : null}
      {error ? (
        <SectionMessage appearance="warning" title="Something failed">
          <Text>{error}</Text>
        </SectionMessage>
      ) : null}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
