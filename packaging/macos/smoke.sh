#!/usr/bin/env bash
# Installs the .dmg the way a person does, opens the app with the widget on, and keeps pictures, logs and what macmon says.
set -uo pipefail
S="$PWD/build/smoke"; mkdir -p "$S"
# what a person sees after a double click on the .dmg
open dist/*.dmg; sleep 9; screencapture -x "$S/dmg.png" || true
osascript -e 'tell application "Finder" to close every window' > /dev/null 2>&1; hdiutil detach "/Volumes/PC Glance" > /dev/null 2>&1; sleep 2
M="$(hdiutil attach -nobrowse -readonly dist/*.dmg | grep -o '/Volumes/.*' | tail -1)"
ditto "$M/PC Glance.app" "/Applications/PC Glance.app"; hdiutil detach "$M" > /dev/null
A="/Applications/PC Glance.app"
codesign --verify --deep --strict "$A" && echo "signature ok"
find "$A" -name macmon -type f | head -1 | while read -r m; do "$m" pipe -s 2 > "$S/macmon.json" 2>&1; done
D="$HOME/Library/Application Support/PC Glance"; mkdir -p "$D"
chmod +x packaging/macos/fake_macmon.sh
look() {   # name, settings, seconds: opens the app with them and takes a picture
  echo "$2" > "$D/settings.json"
  "$A/Contents/MacOS/PC-Glance" > "$S/app-$1.log" 2>&1 & P=$!
  sleep "$3"; screencapture -x "$S/$1.png" || true
}
look first '{"language": "en", "colorMode": "dark"}' 15; kill $P; sleep 4
export MACMON="$PWD/packaging/macos/fake_macmon.sh"
look readings-home '{"language": "zh", "colorMode": "light"}' 14; kill $P; sleep 4
look readings-widget '{"widgetWasOpen": true, "language": "zh", "colorMode": "dark"}' 14; kill $P; sleep 4
look readings-3d '{"widgetWasOpen": true, "widgetSkin": "race", "language": "en", "colorMode": "dark"}' 14; kill $P; sleep 4
unset MACMON
look real '{"widgetWasOpen": true, "language": "en", "colorMode": "dark"}' 12; osascript -e 'tell application "PC Glance" to quit' || kill $P; sleep 4; kill -0 $P 2>/dev/null && kill $P
look last '{"widgetWasOpen": true, "language": "en", "colorMode": "dark"}' 20
ps -axo pid,ppid,%cpu,rss,command | grep -E "PC.Glance|macmon" | grep -v grep > "$S/ps.txt"; cat "$S/ps.txt"
kill -0 $P && echo "still running" || { echo "it closed by itself"; tail -40 "$S/app-last.log"; exit 1; }
kill $P; sleep 5
pgrep -l macmon && echo "macmon was left behind" || echo "macmon stopped with the app"
cp -R "$HOME/Library/Logs/PC Glance" "$S/logs" 2>/dev/null || true
tail -40 "$S/app-last.log"
mkdir -p "$S/crash"; cp "$HOME"/Library/Logs/DiagnosticReports/*.ips /Library/Logs/DiagnosticReports/*.ips "$S/crash/" 2>/dev/null
echo "crash reports:"; ls "$S/crash"
ls "$S/crash" | grep -iE "macmon|glance" && exit 1 || echo "none of ours"
