import { useState } from 'react';
import { DECISION_OUTCOMES } from '../content/pilotPlaybook';
import { GATE_BASELINE } from '../content/gates';

export function DecisionNoteBuilder() {
  const [date, setDate] = useState<string>(GATE_BASELINE.asOf);
  const [owner, setOwner] = useState('');
  const [nextReview, setNextReview] = useState('');
  const [outcome, setOutcome] = useState<string>(DECISION_OUTCOMES[0]);
  const [scope, setScope] = useState('');
  const [status, setStatus] = useState('');

  const buildMarkdown = () =>
    [
      '# HCT × Ametros × McGraw Hill — Leadership Decision Note (Draft)',
      '',
      `- **Meeting date:** ${date}`,
      `- **Decision owner:** ${owner.trim()}`,
      `- **Outcome:** ${outcome}`,
      `- **Next review:** ${nextReview || 'To confirm'}`,
      `- **Evidence baseline:** ${GATE_BASELINE.verified}/${GATE_BASELINE.total} pilot gates verified; ${GATE_BASELINE.recordsVerified}/${GATE_BASELINE.recordsTotal} evidence records verified (as of ${GATE_BASELINE.asOf})`,
      '',
      '## Agreed scope, evidence & open gate conditions',
      scope.trim(),
      '',
      '---',
      '*Local planning draft generated from Project APEX. Contains zero learner PII and does not promote any pilot gate or authorise live enrolment.*',
    ].join('\n');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!owner.trim() || !scope.trim()) return;
    const md = buildMarkdown();
    const url = URL.createObjectURL(new Blob([md + '\n'], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-leadership-decision-${date}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus('Decision note downloaded (.md).');
  };

  const handleCopy = async () => {
    if (!owner.trim() || !scope.trim()) {
      setStatus('Enter a decision owner and agreed scope before copying.');
      return;
    }
    try {
      await navigator.clipboard?.writeText(buildMarkdown());
      setStatus('Decision note copied to clipboard.');
    } catch {
      setStatus('Clipboard unavailable; use Download .md instead.');
    }
  };

  return (
    <section className="work-panel">
      <div className="work-panel__head">
        <div>
          <span className="eyebrow">Decision register · local draft</span>
          <h2>Capture leadership decision note</h2>
        </div>
      </div>
      <p className="assumption-note">
        Draft a dated decision record for the formal register. Enter roles or names and omit all learner PII. Generating a local note does not change the 0/9 gate baseline.
      </p>
      <form className="note-builder" onSubmit={handleSubmit}>
        <div className="note-builder__grid">
          <label>
            <span>Meeting date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>
            <span>Decision owner</span>
            <input type="text" maxLength={120} value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Name or role title" required />
          </label>
          <label>
            <span>Outcome</span>
            <select value={outcome} onChange={(e) => setOutcome(e.target.value)}>
              {DECISION_OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <label>
            <span>Next review (optional)</span>
            <input type="date" min={date} value={nextReview} onChange={(e) => setNextReview(e.target.value)} />
          </label>
        </div>
        <label className="note-builder__scope">
          <span>Agreed scope, evidence &amp; open gate conditions</span>
          <textarea
            rows={3}
            maxLength={2000}
            required
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="Record cohort boundary, Gate G-02 owner confirmation, LMS staging scope, and hold conditions…"
          />
        </label>
        <div className="studio-actions">
          <button type="submit" className="mini-control is-active">Download decision note (.md)</button>
          <button type="button" className="mini-control" onClick={handleCopy}>Copy Markdown</button>
          {status && <span className="muted" role="status">{status}</span>}
        </div>
      </form>
    </section>
  );
}
