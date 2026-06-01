#!/bin/bash
# GitHub-қа жіберу: https://github.com/Meiirkhan999/AutoSyllabus
set -e
cd "$(dirname "$0")"

echo "=== GitHub push ==="

if ! gh auth status &>/dev/null; then
  echo "GitHub-қа кіру керек (бір рет):"
  gh auth login
fi

git add -A
git status
if ! git diff --cached --quiet 2>/dev/null; then
  git commit -m "Update AutoSyllabus project" || true
fi

git push -u origin main

echo ""
echo "Дайын! https://github.com/Meiirkhan999/AutoSyllabus"
