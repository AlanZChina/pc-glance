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
gone() {   # Quit has to end it by itself
  for i in $(seq 1 14); do kill -0 $P 2>/dev/null || { echo "quit ok ($1, ${i}s)"; return; }; [ $i = 4 ] && sudo sample $P 1 -file "$S/stuck-$1.txt" > /dev/null 2>&1; sleep 1; done
  ps -o pid,stat,command -p $P; echo "QUIT DID NOT WORK: $1"; echo "$1" >> "$S/quit-failed.txt"; kill -9 $P
}
point() { "$PY" -c "import Quartz,time
for i in range(12):
    Quartz.CGEventPost(0, Quartz.CGEventCreateMouseEvent(None, 5, ($1+i, $2), 0)); time.sleep(.05)" || true; }
PY="$PWD/build/venv-macos/bin/python"; "$PY" -m pip install --disable-pip-version-check -q pyobjc-framework-Quartz
quit() { osascript -e 'tell application "PC Glance" to quit' 2>&1 | head -2; gone "$1"; cp "$D/quit-stuck.txt" "$S/python-$1.txt" 2>/dev/null; }
look first '{"language": "en", "colorMode": "dark"}' 15; kill $P; sleep 4
export MACMON="$PWD/packaging/macos/fake_macmon.sh"
look readings-home '{"language": "zh", "colorMode": "light"}' 14; kill $P; sleep 4
look readings-widget '{"widgetWasOpen": true, "language": "zh", "colorMode": "dark"}' 14; kill $P; sleep 4
look readings-3d '{"widgetWasOpen": true, "widgetSkin": "race", "language": "en", "colorMode": "dark"}' 14; kill $P; sleep 4
for k in shelf twin tanks tower chips; do
  look skin-$k '{"widgetWasOpen": true, "widgetSkin": "'$k'", "language": "zh", "colorMode": "light"}' 11
  point 470 170; sleep 1; screencapture -x "$S/skin-$k-hover.png"; point 60 700; quit $k; sleep 1
done
# the window closed with its red button: a click on the Dock icon brings it back, and Quit still quits
look closed '{"language": "en", "colorMode": "dark"}' 11
osascript -e 'tell application "System Events" to tell process "PC-Glance" to click (first button of window 1 whose subrole is "AXCloseButton")' || true
sleep 3; screencapture -x "$S/closed.png"; open -a "$A"; sleep 3; screencapture -x "$S/reopened.png"; quit closed
unset MACMON
look real '{"widgetWasOpen": true, "language": "en", "colorMode": "dark"}' 12; quit real; sleep 2
look last '{"widgetWasOpen": true, "language": "en", "colorMode": "dark"}' 20
ps -axo pid,ppid,%cpu,rss,command | grep -E "PC.Glance|macmon" | grep -v grep > "$S/ps.txt"; cat "$S/ps.txt"
kill -0 $P && echo "still running" || { echo "it closed by itself"; tail -40 "$S/app-last.log"; exit 1; }
kill $P; sleep 5
pgrep -l macmon && echo "macmon was left behind" || echo "macmon stopped with the app"
cp -R "$HOME/Library/Logs/PC Glance" "$S/logs" 2>/dev/null || true
tail -40 "$S/app-last.log"
mkdir -p "$S/crash"; cp "$HOME"/Library/Logs/DiagnosticReports/*.ips /Library/Logs/DiagnosticReports/*.ips "$S/crash/" 2>/dev/null
echo "crash reports:"; ls "$S/crash"
[ -e "$S/quit-failed.txt" ] && exit 1
ls "$S/crash" | grep -iE "macmon|glance" && exit 1 || echo "none of ours"
