#!/usr/bin/env bash
# Installs the .dmg the way a person does, opens the app with the widget on, and keeps pictures, logs and what macmon says.
set -uo pipefail
S="$PWD/build/smoke"; mkdir -p "$S"
M="$(hdiutil attach -nobrowse -readonly dist/*.dmg | grep -o '/Volumes/.*' | tail -1)"
ditto "$M/PC Glance.app" "/Applications/PC Glance.app"; hdiutil detach "$M" > /dev/null
A="/Applications/PC Glance.app"
codesign --verify --deep --strict "$A" && echo "signature ok"
find "$A" -name macmon -type f | head -1 | while read -r m; do "$m" pipe -s 2 > "$S/macmon.json" 2>&1; done
D="$HOME/Library/Application Support/PC Glance"; mkdir -p "$D"
echo '{"widgetWasOpen": true, "widgetOnStart": true, "language": "en", "colorMode": "dark"}' > "$D/settings.json"
"$A/Contents/MacOS/PC-Glance" > "$S/app.log" 2>&1 &
P=$!
for n in 1 2 3; do sleep 20; screencapture -x "$S/screen$n.png" || true; done
ps -axo pid,ppid,%cpu,rss,command | grep -E "PC.Glance|macmon" | grep -v grep > "$S/ps.txt"; cat "$S/ps.txt"
kill -0 $P && echo "still running after 60 s" || { echo "it closed by itself"; tail -40 "$S/app.log"; exit 1; }
kill $P; sleep 5
pgrep -l macmon && echo "macmon was left behind" || echo "macmon stopped with the app"
cp -R "$HOME/Library/Logs/PC Glance" "$S/logs" 2>/dev/null || true
tail -40 "$S/app.log"
