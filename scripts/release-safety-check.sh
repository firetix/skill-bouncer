#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp_export="$(mktemp -d)"

cleanup() {
  rm -rf "$tmp_export"
}

trap cleanup EXIT

cd "$repo_root"

echo "Checking docs consistency..."
bash tests/docs/story-consistency.sh

echo "Checking for common secret patterns..."
secret_pattern='(ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY|xox[baprs]-[A-Za-z0-9-]+)'
if rg -n --hidden --glob '!package-lock.json' --glob '!.env.example' "$secret_pattern" .; then
  echo "Potential secret-like token detected. Review the matches above before publishing."
  exit 1
fi

echo "Checking production dependencies..."
npm audit --omit=dev

echo "Verifying public export exclusions..."
bash scripts/export-public-repo.sh "$tmp_export" >/dev/null
test ! -e "$tmp_export/.superpowers"
test ! -e "$tmp_export/docs/superpowers"
test ! -e "$tmp_export/AGENTS.md"
test ! -e "$tmp_export/data/demo"

echo "Running tests and build..."
npm test
npm run build

echo "Release safety checks passed."
