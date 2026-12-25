# Uninstalls PC Glance. Your settings stay in %APPDATA%\PC Glance; delete that folder if you don't want them.
$to = "$env:LOCALAPPDATA\Programs\PC Glance"; $exe = "$to\PC-Glance.exe"
$ui = [string](Get-ItemProperty 'HKCU:\Control Panel\Desktop' -Name PreferredUILanguages -ErrorAction Ignore).PreferredUILanguages; if (-not $ui) { $ui = (Get-UICulture).Name }   # Windows' display language; a console alone says English on a Chinese one
$zh = $ui -like 'zh*'
if (Test-Path -LiteralPath $exe) { Start-Process $exe '--quit' -Wait; Start-Process $exe '--uninstall-cleanup' -Wait }
for ($i = 0; $i -lt 40 -and (Get-Process PC-Glance -ErrorAction Ignore); $i++) { Start-Sleep -Milliseconds 400 }
if (Get-Process PC-Glance -ErrorAction Ignore) { Write-Host $(if ($zh) { '它还开着，请先在右下角的小图标上右键退出。' } else { 'PC Glance is still open. Quit it from the tray icon first.' }); Start-Sleep 5; exit 1 }
foreach ($d in "$env:APPDATA\Microsoft\Windows\Start Menu\Programs", [Environment]::GetFolderPath('Desktop')) { foreach ($n in '电脑一眼看', 'PC Glance') { Remove-Item -LiteralPath "$d\$n.lnk" -Force -ErrorAction Ignore } }
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PC-Glance' -Recurse -Force -ErrorAction Ignore
Set-Location $env:TEMP; if (Test-Path -LiteralPath $exe) { Remove-Item -LiteralPath $to -Recurse -Force }
Write-Host $(if ($zh) { '卸载好了。' } else { 'Uninstalled.' }); Start-Sleep 2
