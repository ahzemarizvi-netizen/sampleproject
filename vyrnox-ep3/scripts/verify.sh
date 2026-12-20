#!/usr/bin/env bash
# Quality-control checks on a rendered MP4: duration, resolution, fps, codecs, loudness, black/frozen frames.
set -euo pipefail
f=${1:?usage: verify.sh video.mp4}
echo "== streams"; ffprobe -v error -show_entries stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels,bit_rate -of compact "$f"
echo "== format"; ffprobe -v error -show_entries format=duration,size,bit_rate -of compact "$f"
echo "== frames"; ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f"
echo "== loudness"; ffmpeg -hide_banner -i "$f" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|LRA:" | tail -3
echo "== black segments (expect only the ending)"; ffmpeg -hide_banner -i "$f" -vf blackdetect=d=0.3:pix_th=0.06 -an -f null - 2>&1 | grep blackdetect || true
echo "== frozen segments > 2s"; ffmpeg -hide_banner -i "$f" -vf freezedetect=n=0.002:d=2 -an -f null - 2>&1 | grep freeze_ || echo none
