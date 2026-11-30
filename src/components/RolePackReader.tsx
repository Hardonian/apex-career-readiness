import { useState } from 'react';
import { ROLE_PACKS, type RolePackDocument } from '../content/rolePacks';
import { publishedDocUrl, recoveredDocUrl } from '../content/media';

function DocArticle({ doc }: { doc: RolePackDocument }) {
  return (
    <article className="doc-reader__card">
      <div className="doc-reader__meta">
        <span className="doc-reader__tag">{doc.tag}</span>
        <span className={`nature ${doc.stage === 'Pre' ? 'nature--exploratory' : 'nature--operational'}`}>
          {doc.stage}-placement
        </span>
      </div>
      <h3>{doc.title}</h3>
      <p className="doc-reader__sub">{doc.subtitle}</p>
      <p className="doc-reader__intro">{doc.intro}</p>
      {doc.sections.map((sec) => (
        <div className="doc-reader__section" key={sec.heading}>
          <h4>{sec.heading}</h4>
          {sec.items.map((item, idx) =>
            item.type === 'li' ? (
              <ul key={idx}><li>{item.text}</li></ul>
            ) : (
              <p key={idx}>{item.text}</p>
            )
          )}
        </div>
      ))}
      <div className="doc-reader__foot">
        <code>{doc.mirrorFile}</code>
        <div className="link-row">
          <a href={publishedDocUrl(doc.mirrorFile)} target="_blank" rel="noreferrer">
            Open published PDF (Pages) ↗
          </a>
          <a href={recoveredDocUrl(doc.mirrorFile)} target="_blank" rel="noreferrer">
            GitHub blob ↗
          </a>
        </div>
      </div>
    </article>
  );
}

export function RolePackReader() {
  const [personaId, setPersonaId] = useState<'omar' | 'marian'>('omar');
  const [view, setView] = useState<'single' | 'compare'>('compare');
  const [docIndex, setDocIndex] = useState(0);

  const persona = ROLE_PACKS.find((p) => p.id === personaId) ?? ROLE_PACKS[0];
  const currentDoc = persona.documents[docIndex] ?? persona.documents[0];
  const preResume = persona.documents[1];
  const postResume = persona.documents[2];
  const postReport = persona.documents[3];

  return (
    <section className="rolepack">
      <div className="rolepack__bar">
        <div className="gate-filters" role="group" aria-label="Select learner role pack">
          {ROLE_PACKS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={p.id === personaId ? 'is-active' : ''}
              onClick={() => {
                setPersonaId(p.id);
                setDocIndex(0);
              }}
            >
              {p.name} · {p.location.split(',')[0]}
            </button>
          ))}
        </div>
        <div className="gate-filters" role="group" aria-label="Role pack view mode">
          <button type="button" className={view === 'compare' ? 'is-active' : ''} onClick={() => setView('compare')}>
            Pre vs. Post Comparator
          </button>
          <button type="button" className={view === 'single' ? 'is-active' : ''} onClick={() => setView('single')}>
            Document Reader (4)
          </button>
        </div>
      </div>

      <div className="rolepack__profile">
        <div>
          <span className="eyebrow">{persona.organisation} · {persona.term}</span>
          <h3>{persona.name} <span className="muted" lang="ar" dir="rtl">({persona.arabicName})</span></h3>
          <p>{persona.background}</p>
        </div>
        <div className="rolepack__scenario">
          <span className="label">Core evidence question</span>
          <p>{persona.scenario}</p>
          <small className="muted">{persona.sourceNote}</small>
        </div>
      </div>

      {view === 'single' ? (
        <div className="doc-reader">
          <div className="doc-reader__tabs" role="tablist" aria-label="Role pack documents">
            {persona.documents.map((doc, idx) => (
              <button
                key={doc.id}
                type="button"
                role="tab"
                aria-selected={idx === docIndex}
                className={idx === docIndex ? 'is-active' : ''}
                onClick={() => setDocIndex(idx)}
              >
                <span>{String(idx + 1).padStart(2, '0')} · {doc.label}</span>
                <small>{doc.stage}</small>
              </button>
            ))}
          </div>
          <DocArticle doc={currentDoc} />
        </div>
      ) : (
        <div className="compare-grid">
          <div className="compare-col">
            <span className="eyebrow">Before coaching · Uncoached baseline</span>
            <DocArticle doc={preResume} />
          </div>
          <div className="compare-col">
            <span className="eyebrow">After placement · Revised résumé</span>
            <DocArticle doc={postResume} />
          </div>
          <div className="compare-col compare-col--wide">
            <span className="eyebrow">End-of-placement evidence &amp; explicit limits</span>
            <DocArticle doc={postReport} />
          </div>
        </div>
      )}

      {persona.arabicPractice && (
        <div className="arabic-card">
          <div className="arabic-card__head">
            <span className="eyebrow">Draft bilingual text-mode parity check · Gate G-08</span>
            <span className="horizon-pill">Bilingual review pending</span>
          </div>
          <div className="arabic-card__cols">
            <div>
              <span className="label">English prompt &amp; reply</span>
              <p><strong>Prompt:</strong> {persona.arabicPractice.englishPrompt}</p>
              <p><strong>Reply:</strong> {persona.arabicPractice.englishReply}</p>
            </div>
            <div dir="rtl" lang="ar">
              <span className="label">النص العربي التجريبي</span>
              <p><strong>السؤال:</strong> {persona.arabicPractice.prompt}</p>
              <p><strong>الإجابة:</strong> {persona.arabicPractice.reply}</p>
            </div>
          </div>
          <p className="assumption-note">{persona.arabicPractice.status}</p>
        </div>
      )}
    </section>
  );
}
