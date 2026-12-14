#!/data/data/com.termux/files/usr/bin/bash
# IA22 VIDEO LAUNCHER V6 — MANUEL, SANS config.json, 0 AUTO
# Usage: bash ia22_video_launcher.sh [youtube|peertube|ipcam|ui] [URL_OU_IP]
set -euo pipefail
FLUX="${1:-ui}"
URL="${2:-}"
case "$FLUX" in
  youtube|peertube) [ -n "$URL" ] || { echo "Usage: $0 $FLUX <url>"; exit 1; }; am start -a android.intent.action.VIEW -d "$URL" ;;
  ipcam) [ -n "$URL" ] || { echo "Usage: $0 ipcam http://192.168.2.10:8080/video"; exit 1; }; echo "IP CAM: $URL (local seulement)"; am start -a android.intent.action.VIEW -d "$URL" -t "video/*" ;;
  ui) PORT="${2:-8090}"; pkill -f "http.server $PORT" 2>/dev/null || true; python3 -m http.server "$PORT" >/dev/null 2>&1 & sleep 1; echo "UI: http://127.0.0.1:$PORT/IA22-VISION-V6-MANUELLE-FUSION.html"; am start -a android.intent.action.VIEW -d "http://127.0.0.1:$PORT/IA22-VISION-V6-MANUELLE-FUSION.html" ;;
  *) echo "Flux: youtube | peertube | ipcam | ui"; exit 1 ;;
esac
