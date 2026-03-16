#!/usr/bin/env bash
set -euo pipefail

rg -q "Skill Bouncer" README.md
rg -q "Skill Bouncer" PRD.md
rg -q "Skill Bouncer" ARCHITECTURE.md
! rg -q "SkillForge" README.md
! rg -q "SkillForge" PRD.md
! rg -q "SkillForge" ARCHITECTURE.md
