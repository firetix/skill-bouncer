"use client";

import { useRef } from "react";

interface UploadPanelProps {
  error: string | null;
  isLoadingDataset: boolean;
  isUploading: boolean;
  onFilesSelected: (files: FileList) => void;
  onLoadResearchDataset: () => void;
}

export function UploadPanel({
  error,
  isLoadingDataset,
  isUploading,
  onFilesSelected,
  onLoadResearchDataset
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isBusy = isUploading || isLoadingDataset;

  return (
    <section className="panel-card upload-panel">
      <div>
        <h2 className="panel-heading">Batch Intake</h2>
        <p className="subtitle">
          Drop in third-party <span className="mono">SKILL.md</span> files, extract the implied
          capabilities, and issue a receipt before they touch a bundle.
        </p>
      </div>

      <div className="upload-dropzone">
        <strong>Accepted format</strong>
        <p className="subtitle">
          Plain markdown skills only. Anonymous uploads are capped at 10 files, 256 KB per file,
          and 1 MB total before the analyzer compares the claimed job against the instructions.
        </p>
        <div className="upload-actions">
          <button
            className="button-primary"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            {isUploading ? "Scanning skills..." : "Upload skill batch"}
          </button>
          <button
            className="button-secondary"
            data-testid="load-research-dataset"
            disabled={isBusy}
            onClick={onLoadResearchDataset}
            type="button"
          >
            {isLoadingDataset ? "Loading research dataset..." : "Load research dataset"}
          </button>
          <button
            className="button-secondary"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            Select markdown files
          </button>
        </div>
        <ul className="hint-list">
          <li>Look for scope mismatch between the claimed task and requested capabilities.</li>
          <li>Flag shell, filesystem, network, and secret access when the job is narrow.</li>
          <li>Use the research dataset to benchmark the analyzer against known real-world patterns.</li>
          <li>Only approved skills are eligible for the bundle composer.</li>
        </ul>
      </div>

      <input
        accept=".md,text/markdown,text/plain"
        aria-label="Upload skill files"
        data-testid="upload-input"
        hidden
        multiple
        onChange={(event) => {
          if (event.target.files?.length) {
            onFilesSelected(event.target.files);
            event.target.value = "";
          }
        }}
        ref={inputRef}
        type="file"
      />

      {error ? <p className="error-text">{error}</p> : null}
    </section>
  );
}
