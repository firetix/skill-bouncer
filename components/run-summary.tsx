import type { BundleRecord } from "../lib/types";

interface RunSummaryProps {
  allowCount: number;
  bundle: BundleRecord;
  denyCount: number;
  reviewCount: number;
}

export function RunSummary({ allowCount, bundle, denyCount, reviewCount }: RunSummaryProps) {
  return (
    <section className="panel-card">
      <div>
        <h2 className="panel-heading">Run Summary</h2>
        <p className="subtitle">{bundle.manifest.name} bundle created.</p>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span className="subtitle">Approved</span>
          <strong>{allowCount} approved</strong>
        </div>
        <div className="summary-card">
          <span className="subtitle">Denied</span>
          <strong>{denyCount} denied</strong>
        </div>
        <div className="summary-card">
          <span className="subtitle">Review</span>
          <strong>{reviewCount} review</strong>
        </div>
      </div>

      <div className="receipt-block">
        <h3>Bundle Manifest</h3>
        <ul className="receipt-list">
          {bundle.manifest.skills.map((skill) => (
            <li key={skill.id}>
              <span className="mono">{skill.id}</span> · {skill.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
