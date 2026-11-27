#!/data/data/com.termux/files/usr/bin/bash
# AI22 LANCER 1LINE — 0 dependance — 100% local
cd ~/MFL && python3 -m http.server 8082 --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1; termux-open http://127.0.0.1:8082/prompt/BIN.html 2>/dev/null || echo "Ouvre: http://127.0.0.1:8082/prompt/BIN.html"
