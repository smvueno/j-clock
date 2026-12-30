#!/bin/sh
# Tests, builds and puts dist/ on the gh-pages branch. No GitHub Actions needed.
set -e
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "Commit first."; exit 1; }
npm test --silent > /dev/null || { echo "Tests failed: npm test"; exit 1; }
npm run --silent build
v=$(node -p "require('./package.json').version")
git fetch -q origin gh-pages:refs/remotes/origin/gh-pages 2>/dev/null || true
index=$(mktemp -u)
tree=$(GIT_INDEX_FILE=$index git --work-tree=dist add -Af . && GIT_INDEX_FILE=$index git write-tree)
rm -f "$index"
parent=$(git rev-parse -q --verify origin/gh-pages || true)
c=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "J-CLOCK $v")
git push origin main "${c}:refs/heads/gh-pages"
