"use client";

import { useEffect, useMemo, useState } from "react";
import type { BundleRecord, SkillRecord } from "../lib/types";

interface BundleComposerProps {
  batchId: string | null;
  onBundleCreated: (bundle: BundleRecord) => void;
  skills: SkillRecord[];
}

export function BundleComposer({ batchId, onBundleCreated, skills }: BundleComposerProps) {
  const approvedSkills = useMemo(
    () => skills.filter((skill) => skill.verdict === "ALLOW"),
    [skills]
  );
  const [bundleName, setBundleName] = useState("Safe Stack");
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedSkillIds(approvedSkills.map((skill) => skill.id));
  }, [approvedSkills]);

  async function handleSubmit() {
    if (!batchId) {
      setError("Analyze a batch before composing a bundle.");
      return;
    }

    if (selectedSkillIds.length === 0) {
      setError("Select at least one approved skill.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/batches/${batchId}/bundles`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          name: bundleName.trim() || "Safe Stack",
          selectedSkillIds
        })
      });

      const payload = (await response.json()) as { bundle?: BundleRecord; error?: string };

      if (!response.ok || !payload.bundle) {
        throw new Error(payload.error ?? "Bundle creation failed.");
      }

      onBundleCreated(payload.bundle);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Bundle creation failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="panel-card composer-grid">
      <div>
        <h2 className="panel-heading">Bundle Composer</h2>
        <p className="subtitle">
          Only approved skills can graduate into the final agent bundle. Denied skills stay on the
          floor, even if they were selected upstream.
        </p>
      </div>

      <label>
        <span className="eyebrow">Bundle Name</span>
        <input
          aria-label="Bundle name"
          className="composer-input"
          onChange={(event) => setBundleName(event.target.value)}
          placeholder="Safe Stack"
          value={bundleName}
        />
      </label>

      <div className="composer-list">
        {approvedSkills.length > 0 ? (
          approvedSkills.map((skill) => (
            <label className="composer-item" key={skill.id}>
              <input
                checked={selectedSkillIds.includes(skill.id)}
                onChange={(event) => {
                  setSelectedSkillIds((current) =>
                    event.target.checked
                      ? [...current, skill.id]
                      : current.filter((id) => id !== skill.id)
                  );
                }}
                type="checkbox"
              />
              <div>
                <strong>{skill.name}</strong>
                <p className="subtitle">{skill.receipt.reason}</p>
              </div>
            </label>
          ))
        ) : (
          <div className="composer-item">
            <div>
              <strong>No approved skills yet</strong>
              <p className="subtitle">Upload a batch to unlock bundle composition.</p>
            </div>
          </div>
        )}
      </div>

      <div className="upload-actions">
        <button
          className="button-primary"
          disabled={approvedSkills.length === 0 || isSubmitting}
          onClick={handleSubmit}
          type="button"
        >
          {isSubmitting ? "Building bundle..." : "Build bundle"}
        </button>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
    </section>
  );
}
