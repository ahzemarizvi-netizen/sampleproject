#!/usr/bin/env bash
# Convert Remotion's full-range JPEG-based output to broadcast-standard yuv420p (TV range, BT.709)
# and move the moov atom to the front for fast YouTube processing. Audio is copied untouched.
set -euo pipefail
in=${1:-renders/one-rule-part3-final-1080x1920.mp4}
tmp="${in%.mp4}.tmp.mp4"
ffmpeg -y -loglevel error -i "$in" \
  -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -profile:v high -level 4.2 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a copy -movflags +faststart "$tmp"
mv "$tmp" "$in"
echo "finalized $in"
