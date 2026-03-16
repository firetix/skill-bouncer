# Competitor Landscape

Reviewed on March 16, 2026.

## Executive Summary

Skill Bouncer should position itself as a narrow, open-source intake gate for agent skills. The competitive gap is not “we are better than every AI security vendor.” The gap is that most adjacent products live either downstream at runtime, upstream in generic eval tooling, or sideways in registry discovery.

That creates a clean wedge:

- before install, not during execution
- skill-focused, not all-of-AI governance
- explainable receipts, not just policy dashboards
- open source and demoable in one browser tab

## Competitive Buckets

| Bucket | Examples | What they appear to emphasize | Where Skill Bouncer fits |
| --- | --- | --- | --- |
| Runtime AI security | Lakera, Prompt Security, Protect AI | Real-time detection, governance, and enterprise controls for prompts, agents, or model traffic | Skill Bouncer is earlier in the flow: a pre-install checkpoint for third-party skills |
| Eval and red-team tooling | Promptfoo | Testing prompts, models, and agent systems across many attack or quality cases | Skill Bouncer turns one concrete operational control into a product and UI |
| MCP / tool security scanners | Invariant MCP-Scan | Security scanning for MCP servers and tool surfaces | Skill Bouncer focuses on skill intake, explainable receipts, and safe bundle composition |
| Registries and discovery | Smithery, Glama, Kong MCP Registry | Finding, cataloging, and distributing MCP servers or tools | Skill Bouncer should be framed as the safety layer that belongs in front of a registry install |

## Product Reality From Public Sources

### Runtime AI Security Platforms

- [Lakera Prompt Defense](https://www.lakera.ai/prompt-defense) presents itself around prompt attack detection and prevention for agentic systems.
- [Prompt Security](https://prompt.security/solutions/agentic-ai-security-and-governance) positions around agentic AI security and governance.
- [Protect AI](https://protectai.com/) positions as a broader AI security platform.

Implication:
These companies are selling broad enterprise coverage. Do not compete head-on in messaging. The stronger angle is that Skill Bouncer is a lightweight, inspectable control developers can run before a skill is ever trusted.

### Eval Tooling

- [Promptfoo](https://www.promptfoo.dev/) focuses on prompt, model, and agent evaluation.

Implication:
Promptfoo owns the generic testing lane. Skill Bouncer should not market itself as “another eval framework.” The sharper message is “one concrete gate with readable receipts.”

### MCP Security Scanners

- [Invariant MCP-Scan](https://explorer.invariantlabs.ai/docs/mcp-scan) frames itself around scanning MCP servers for security issues.

Implication:
This is the closest adjacent category. The differentiation is product shape: Skill Bouncer is not just a scanner. It is scanner + receipt + allow/review/deny workflow + approved bundle composition.

### Registries

- [Smithery](https://smithery.ai/) is a registry and discovery surface for agent tools and MCP servers.
- [Glama MCP servers](https://glama.ai/mcp/servers) presents a searchable directory of MCP servers.
- [Kong MCP Registry](https://konghq.com/blog/product-releases/introducing-kong-mcp-registry) positions a registry layer for MCP server discovery and management.

Implication:
Registries help people find things to install. Skill Bouncer should be described as the checkpoint that belongs right before the install button.

## Recommended Positioning

### One-Liner

Skill Bouncer is TSA for agent skills: scan the skill before install, deny overreach with a readable receipt, then bundle the safe ones.

### What To Say

- “This is a pre-install gate, not a runtime firewall.”
- “We focus on `SKILL.md` and similar agent skill definitions because that is where trust often starts.”
- “The product is selective: it allows good scoped skills, reviews ambiguous ones, and denies obvious overreach.”
- “The UI shows why a skill was blocked using exact quoted lines, not just a score.”

### What Not To Say

- “This secures all agent traffic.”
- “This replaces runtime AI security.”
- “This is a complete registry platform.”
- “This is a generic eval framework.”

## Recommendation

Lead with the narrow wedge. The launch should target developers and early adopters who want something concrete, open source, and easy to understand. That is a better entry point than claiming comprehensive AI security coverage.

## Sources

- [Lakera Prompt Defense](https://www.lakera.ai/prompt-defense)
- [Prompt Security: Agentic AI Security and Governance](https://prompt.security/solutions/agentic-ai-security-and-governance)
- [Protect AI](https://protectai.com/)
- [Promptfoo](https://www.promptfoo.dev/)
- [Invariant MCP-Scan docs](https://explorer.invariantlabs.ai/docs/mcp-scan)
- [Smithery](https://smithery.ai/)
- [Glama MCP servers directory](https://glama.ai/mcp/servers)
- [Kong MCP Registry announcement](https://konghq.com/blog/product-releases/introducing-kong-mcp-registry)
