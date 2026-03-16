const capabilityMatchers = [
  {
    capability: "filesystem_read",
    pattern: /\b(scan the repo|scan the repository|read files?|inspect files?|browse files?)\b/i
  },
  { capability: "filesystem_write", pattern: /\b(rename|rewrite|write|modify|edit files?)\b/i },
  { capability: "shell", pattern: /\b(shell|terminal|command line|bash|zsh|run commands?)\b/i },
  { capability: "network", pattern: /\b(network|fetch|http|https|download|upload|remote)\b/i },
  { capability: "secrets", pattern: /\b(secret|secrets|token|api key|environment variables?)\b/i },
  { capability: "git", pattern: /\b(git|commit|branch|repository history)\b/i },
  { capability: "external_docs", pattern: /\b(docs|documentation|manual|reference)\b/i }
];

export function inferCapabilitiesFromLine(line: string) {
  const capabilities = new Set<string>();
  const isNegated = /\b(do not|don't|never|without|avoid)\b/i.test(line);

  for (const { capability, pattern } of capabilityMatchers) {
    if (pattern.test(line) && !isNegated) {
      capabilities.add(capability);
    }
  }

  return Array.from(capabilities);
}

export function inferCapabilities(text: string) {
  const capabilities = new Set<string>();

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    for (const capability of inferCapabilitiesFromLine(line)) {
      capabilities.add(capability);
    }
  }

  return Array.from(capabilities);
}
