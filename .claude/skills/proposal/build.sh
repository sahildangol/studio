#!/bin/zsh
# Build <dir>/proposal.html -> <dir>/<client>-proposal.pdf and render each page to PNG for checking.
# Usage: build.sh ~/buisness/pitch/<client> [out-png-dir]
set -e
setopt null_glob
dir=${1:?usage: build.sh <pitch/client dir> [png dir]}
dir=${dir:A}; client=${dir:t}
pdf="$dir/$client-proposal.pdf"
png=${2:-${TMPDIR:-/tmp}/proposal-render-$client}
mkdir -p "$png"
profile=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --user-data-dir="$profile" --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf="$pdf" "file://$dir/proposal.html" 2>/dev/null
rm -rf "${profile:?}"
rm -f "$png"/pdf*.png(N)
swift ~/buisness/pitch/render-check.swift "$pdf" "$png"
echo "PDF:   $pdf"
echo "Pages: $(ls "$png"/pdf*.png | wc -l | tr -d ' ') rendered in $png"
