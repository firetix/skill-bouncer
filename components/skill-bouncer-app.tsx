"use client";

import { useMemo, useState, useTransition } from "react";
import { BundleComposer } from "./bundle-composer";
import { DatasetBanner } from "./dataset-banner";
import { DecisionReceipt } from "./decision-receipt";
import { RunSummary } from "./run-summary";
import { TriageBoard } from "./triage-board";
import { UploadPanel } from "./upload-panel";
import type { BatchDatasetSummary, BundleRecord, SkillRecord } from "../lib/types";

function summarize(skills: SkillRecord[]) {
  return skills.reduce(
    (summary, skill) => {
      summary[skill.verdict.toLowerCase() as "allow" | "review" | "deny"] += 1;
      return summary;
    },
    { allow: 0, review: 0, deny: 0 }
  );
}

export function SkillBouncerApp() {
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [dataset, setDataset] = useState<BatchDatasetSummary | null>(null);
  const [activeSkillId, setActiveSkillId] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<BundleRecord | null>(null);
  const [busyAction, setBusyAction] = useState<"upload" | "dataset" | null>(null);
  const [isPending, startTransition] = useTransition();

  const sortedSkills = useMemo(
    () => [...skills].sort((left, right) => right.riskScore - left.riskScore),
    [skills]
  );
  const activeSkill = sortedSkills.find((skill) => skill.id === activeSkillId) ?? sortedSkills[0];
  const summary = summarize(sortedSkills);

  function applyBatchPayload(payload: {
    batchId: string;
    dataset?: BatchDatasetSummary | null;
    skills: SkillRecord[];
  }) {
    const nextSortedSkills = [...payload.skills].sort((left, right) => right.riskScore - left.riskScore);

    startTransition(() => {
      setBundle(null);
      setBatchId(payload.batchId);
      setDataset(payload.dataset ?? null);
      setSkills(payload.skills);
      setActiveSkillId(nextSortedSkills[0]?.id);
    });
  }

  async function handleUpload(files: FileList) {
    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append("skills", file);
    }

    setError(null);
    setBusyAction("upload");

    try {
      const response = await fetch("/api/batches", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Upload failed. Try a smaller, valid markdown batch.");
        return;
      }

      const payload = (await response.json()) as {
        batchId: string;
        dataset?: BatchDatasetSummary | null;
        skills: SkillRecord[];
      };
      applyBatchPayload({ ...payload, dataset: null });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleLoadResearchDataset() {
    setError(null);
    setBusyAction("dataset");

    try {
      const response = await fetch("/api/datasets/research-10/batches", {
        method: "POST"
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Could not load the research dataset.");
        return;
      }

      const payload = (await response.json()) as {
        batchId: string;
        dataset: BatchDatasetSummary;
        skills: SkillRecord[];
      };
      applyBatchPayload(payload);
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-grid">
        <article className="hero-card">
          <span className="eyebrow">Skill Intake Security</span>
          <h1 className="hero-title">Skill Bouncer</h1>
          <p className="hero-copy">
            Agents keep installing random skills from the internet. Skill Bouncer gives them a
            checkpoint first: scan the claims, compare them to the implied capabilities, deny the
            suspicious one, and bundle only the survivors.
          </p>
          <div className="hero-metrics">
            <div className="metric">
              <span className="metric-label">Current Batch</span>
              <span className="metric-value">{batchId ? "Loaded" : "Waiting"}</span>
            </div>
            <div className="metric">
              <span className="metric-label">Approved Skills</span>
              <span className="metric-value">{summary.allow}</span>
            </div>
            <div className="metric">
              <span className="metric-label">Denied Skills</span>
              <span className="metric-value">{summary.deny}</span>
            </div>
          </div>
        </article>

        <aside className="hero-side">
          <section className="hero-card scoreboard">
            <h2>Judge-facing payoff</h2>
            <p className="subtitle">
              Open the suspicious skill first, read the receipt in one breath, then move straight to
              the clean bundle composed from approved entries.
            </p>
            <div className="status-strip">
              <span className="status-chip deny">Overreach denied</span>
              <span className="status-chip review">Ambiguity reviewed</span>
              <span className="status-chip allow">Scoped skills approved</span>
            </div>
          </section>

          <section className="hero-card scoreboard">
            <h2>Rule of thumb</h2>
            <p className="subtitle">
              If a skill claims a tiny job but reaches for shell, filesystem, network, or secrets,
              it should earn scrutiny before it earns trust.
            </p>
          </section>
        </aside>
      </section>

      <section className="main-grid">
        <div>
          <UploadPanel
            error={error}
            isLoadingDataset={busyAction === "dataset"}
            isUploading={busyAction === "upload" || isPending}
            onFilesSelected={handleUpload}
            onLoadResearchDataset={handleLoadResearchDataset}
          />
          {dataset ? <DatasetBanner dataset={dataset} /> : null}
          {sortedSkills.length > 0 ? (
            <TriageBoard
              activeSkillId={activeSkill?.id}
              onSelect={(skill) => setActiveSkillId(skill.id)}
              skills={sortedSkills}
            />
          ) : null}
        </div>

        <div className="hero-side">
          <DecisionReceipt skill={activeSkill} />
          <BundleComposer batchId={batchId} onBundleCreated={setBundle} skills={sortedSkills} />
          {bundle ? (
            <RunSummary
              allowCount={summary.allow}
              bundle={bundle}
              denyCount={summary.deny}
              reviewCount={summary.review}
            />
          ) : null}
        </div>
      </section>
    </main>
  );
}
