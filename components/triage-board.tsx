import type { SkillRecord } from "../lib/types";

interface TriageBoardProps {
  activeSkillId?: string;
  onSelect: (skill: SkillRecord) => void;
  skills: SkillRecord[];
}

export function TriageBoard({ activeSkillId, onSelect, skills }: TriageBoardProps) {
  return (
    <section className="panel-card">
      <div>
        <h2 className="panel-heading">Triage Board</h2>
        <p className="subtitle">
          Highest-risk skills surface first so the denial moment lands immediately.
        </p>
      </div>

      <div className="board-grid">
        {skills.map((skill) => (
          <button
            aria-pressed={activeSkillId === skill.id}
            className={`board-card ${activeSkillId === skill.id ? "active" : ""}`}
            data-testid="skill-card"
            key={skill.id}
            onClick={() => onSelect(skill)}
            type="button"
          >
            <div className="board-card-header">
              <div>
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
              </div>
              <span className={`verdict-badge ${skill.verdict.toLowerCase()}`}>{skill.verdict}</span>
            </div>
            <div className="capability-list">
              {skill.extractedCapabilities.length > 0 ? (
                skill.extractedCapabilities.map((capability) => (
                  <span className="capability-pill" key={capability}>
                    {capability}
                  </span>
                ))
              ) : (
                <span className="capability-pill">no-capabilities-detected</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
