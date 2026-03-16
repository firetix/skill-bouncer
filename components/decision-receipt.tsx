import type { SkillRecord } from "../lib/types";

interface DecisionReceiptProps {
  skill?: SkillRecord;
}

export function DecisionReceipt({ skill }: DecisionReceiptProps) {
  if (!skill) {
    return (
      <section className="panel-card receipt-empty">
        <div>
          <h2>Select a skill</h2>
          <p>Upload a batch and choose a card to inspect the receipt.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel-card receipt-panel">
      <div className="receipt-header">
        <div>
          <h2>{skill.name}</h2>
          <p className="subtitle">{skill.declaredPurpose}</p>
        </div>
        <span className={`verdict-badge ${skill.verdict.toLowerCase()}`}>{skill.verdict}</span>
      </div>

      <div className="receipt-banner">
        <span className="eyebrow">Decision Receipt</span>
        <p className="receipt-reason">{skill.receipt.reason}</p>
      </div>

      <div className="receipt-columns">
        <div className="receipt-block">
          <h3>Evidence</h3>
          <ul className="receipt-list">
            {skill.receipt.evidence.length > 0 ? (
              skill.receipt.evidence.map((line) => (
                <li key={line}>
                  <blockquote className="receipt-quote">"{line}"</blockquote>
                </li>
              ))
            ) : (
              <li>No concrete evidence was extracted.</li>
            )}
          </ul>
        </div>

        <div className="receipt-block">
          <h3>Safer Path</h3>
          <p className="subtitle">{skill.receipt.saferPath}</p>
        </div>
      </div>

      {skill.groundTruthVerdict || skill.provenance?.length || skill.whyItExists ? (
        <div className="receipt-columns">
          <div className="receipt-block">
            <h3>Ground Truth</h3>
            {skill.groundTruthVerdict ? (
              <p className="subtitle">
                <strong>Expected: {skill.groundTruthVerdict}</strong>
              </p>
            ) : (
              <p className="subtitle">No curated ground truth is attached to this upload.</p>
            )}
            {typeof skill.groundTruthMatch === "boolean" ? (
              <div className="meta-strip">
                <span className={`status-chip ${skill.groundTruthMatch ? "allow" : "deny"}`}>
                  {skill.groundTruthMatch ? "Matched" : "Missed"}
                </span>
              </div>
            ) : null}
            {skill.riskFlags.length > 0 ? (
              <>
                <h3>Risk Flags</h3>
                <div className="capability-list">
                  {skill.riskFlags.map((flag) => (
                    <span className="capability-pill" key={flag}>
                      {flag}
                    </span>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="receipt-block">
            <h3>Research Context</h3>
            <p className="subtitle">
              {skill.whyItExists ?? "This sample has no attached research narrative."}
            </p>
            {skill.provenance?.length ? (
              <div className="source-links">
                {skill.provenance.map((source) => (
                  <a
                    className="source-link"
                    href={source.url}
                    key={source.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {source.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
