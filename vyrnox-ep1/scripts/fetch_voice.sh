#!/usr/bin/env bash
# Downloads the offline Piper voice used for the narration (LibriTTS high, CC BY 4.0) into .cache/voices.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/voices
if [ ! -f .cache/voices/en-us-libritts-high/en-us-libritts-high.onnx ]; then
  curl -fL -o .cache/voices/libritts.tar.gz https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-en-us-libritts-high.tar.gz
  mkdir -p .cache/voices/en-us-libritts-high
  tar xzf .cache/voices/libritts.tar.gz -C .cache/voices/en-us-libritts-high
  rm .cache/voices/libritts.tar.gz
fi
pip install "piper-tts==1.9.2" numpy scipy
echo "voice ready"
