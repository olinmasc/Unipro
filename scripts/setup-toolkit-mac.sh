#!/usr/bin/env bash
# Run from the repo root on your Mac. Official installers only. Idempotent.
set -euo pipefail
echo "== Playwright CLI"; npm install -g @playwright/cli@latest
playwright-cli install            # downloads browser (needs normal internet)
echo "== img2threejs (installs into ~/.claude/skills; Claude Code must be installed first)"
npx --yes img2threejs@latest install --host claude
npx --yes img2threejs@latest doctor
echo "== Link every project skill into .claude/skills"
mkdir -p .claude/skills
for d in .agents/skills/*/; do n=$(basename "$d"); [ -e ".claude/skills/$n" ] || ln -s "../../.agents/skills/$n" ".claude/skills/$n"; done
ls -la .claude/skills
echo "Restart Claude Code, then run /skills to confirm discovery."
