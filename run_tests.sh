#!/bin/sh
# Quick check: ./run_tests.sh       Full set of balance tools: ./run_tests.sh all
# Needs Node.js. Browser checks (tests/browser) also need Playwright and Chrome; see README.
cd "$(dirname "$0")/tests" || exit 1
node smoke.js || exit 1
if [ "$1" = "all" ]; then
  for t in tools/cnt2.js tools/bat2.js tools/nav.js tools/fort.js tools/diplo.js tools/goals.js; do
    echo "== $t"; node "$t" || echo "   (failed)"
  done
fi
