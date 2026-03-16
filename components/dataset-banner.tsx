import type { BatchDatasetSummary } from "../lib/types";

interface DatasetBannerProps {
  dataset: BatchDatasetSummary;
}

export function DatasetBanner({ dataset }: DatasetBannerProps) {
  return (
    <section className="panel-card dataset-banner" data-testid="dataset-banner">
      <div>
        <span className="eyebrow">Research Dataset</span>
        <h2 className="panel-heading">{dataset.title}</h2>
      </div>
      <div className="dataset-stats">
        <span>{dataset.sampleCount} skills</span>
        <span>{dataset.verdictCounts.ALLOW} allow</span>
        <span>{dataset.verdictCounts.REVIEW} review</span>
        <span>{dataset.verdictCounts.DENY} deny</span>
      </div>
    </section>
  );
}
