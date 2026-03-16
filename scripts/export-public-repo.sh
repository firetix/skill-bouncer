#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out_dir="${1:-$repo_root/dist/public-repo}"
exclude_regex='^(\.superpowers/|docs/superpowers/|playwright-report/|test-results/|coverage/|data/demo/|tmp/|\.vercel/|AGENTS\.md$|dist/|output/playwright/video/)'

rm -rf "$out_dir"
mkdir -p "$out_dir"

git -C "$repo_root" ls-files --cached --others --exclude-standard -z \
  | grep -zvE "$exclude_regex" \
  | rsync -a --from0 --files-from=- "$repo_root/" "$out_dir/"

echo "Public export created at $out_dir"
