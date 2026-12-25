# Installs PC Glance for this user only: no administrator rights needed. Your settings stay when you install a newer version over it.
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path; $src = "$here\app"
$to = "$env:LOCALAPPDATA\Programs\PC Glance"; $exe = "$to\PC-Glance.exe"
$menu = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs"; $reg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PC-Glance'
$ui = [string](Get-ItemProperty 'HKCU:\Control Panel\Desktop' -Name PreferredUILanguages -ErrorAction Ignore).PreferredUILanguages; if (-not $ui) { $ui = (Get-UICulture).Name }   # Windows' display language; a console alone says English on a Chinese one
$zh = $ui -like 'zh*'; $name = if ($zh) { '电脑一眼看' } else { 'PC Glance' }
function Say($en, $cn) { Write-Host $(if ($zh) { $cn } else { $en }) }

if (-not ((Test-Path -LiteralPath "$src\PC-Glance.exe") -and (Test-Path -LiteralPath "$src\PC-Glance.pkg"))) {
    Say 'Some files are missing. Extract the whole zip first, then run Install.cmd again.' '文件不全。请先把整个压缩包解压出来，再双击 Install.cmd。'; exit 1
}
$wv = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
if (-not ("HKLM:\SOFTWARE\WOW6432Node\$wv", "HKLM:\SOFTWARE\$wv", "HKCU:\Software\$wv" | Where-Object { Test-Path $_ })) {
    Say 'PC Glance needs Microsoft Edge WebView2. Get it from https://developer.microsoft.com/microsoft-edge/webview2/ and run this again.' '还缺微软的 Edge WebView2，请先到 https://developer.microsoft.com/microsoft-edge/webview2/ 下载安装，再运行一次。'; exit 1
}

Say "1/2 Installing $name..." "1/2 正在安装 $name……"
if (Get-Process PC-Glance -ErrorAction Ignore) { if (Test-Path -LiteralPath $exe) { Start-Process $exe '--quit' }; for ($i = 0; $i -lt 60 -and (Get-Process PC-Glance -ErrorAction Ignore); $i++) { Start-Sleep -Milliseconds 400 } }
if (Get-Process PC-Glance -ErrorAction Ignore) { Say 'PC Glance is still open. Quit it from the tray icon and run this again.' '它还开着，请先在右下角的小图标上右键退出，再运行一次。'; exit 1 }
New-Item -ItemType Directory -Force $to | Out-Null
robocopy $src $to /MIR /NFL /NDL /NJH /NJS /NP /R:3 /W:1 | Out-Null
if ($LASTEXITCODE -ge 8) { Say 'The files could not be copied.' '文件没有复制完整。'; exit 1 }
Copy-Item -LiteralPath "$here\uninstall.ps1" "$to\uninstall.ps1" -Force
Get-ChildItem -LiteralPath $to -Recurse -File | Unblock-File
$view = "$env:LOCALAPPDATA\PC Glance\webview"; if (Test-Path $view) { Set-Content "$view\ui.version" 'refresh' -NoNewline }   # the new interface, not the one kept from before

$sh = New-Object -ComObject WScript.Shell
foreach ($d in $menu, [Environment]::GetFolderPath('Desktop')) {   # this interface can't write a Chinese file name: saved with a plain one, then renamed
    foreach ($n in '电脑一眼看', 'PC Glance') { Remove-Item -LiteralPath "$d\$n.lnk" -Force -ErrorAction Ignore }   # the one from an earlier version, in either language
    $k = $sh.CreateShortcut("$d\PC-Glance.lnk"); $k.TargetPath = $exe; $k.WorkingDirectory = $to; $k.IconLocation = "$exe,0"; $k.Description = 'See what your PC is doing at a glance'; $k.Save()
    Move-Item -LiteralPath "$d\PC-Glance.lnk" "$d\$name.lnk" -Force
}
New-Item $reg -Force | Out-Null
$kb = [int]((Get-ChildItem -LiteralPath $to -Recurse -File | Measure-Object Length -Sum).Sum / 1KB)
@{ DisplayName = $name; DisplayVersion = '1.2.1'; Publisher = 'EZTECH'; DisplayIcon = "$exe,0"; InstallLocation = $to; URLInfoAbout = 'https://github.com/AlanZChina/pc-glance'; UninstallString = "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$to\uninstall.ps1`"" }.GetEnumerator() | ForEach-Object { New-ItemProperty $reg $_.Key -Value $_.Value -Force | Out-Null }
foreach ($n in 'NoModify', 'NoRepair') { New-ItemProperty $reg $n -Value 1 -PropertyType DWord -Force | Out-Null }; New-ItemProperty $reg 'EstimatedSize' -Value $kb -PropertyType DWord -Force | Out-Null

$p = Start-Process $exe '--warm' -PassThru; $null = $p.WaitForExit(60000)   # Windows checks the new files now, so the first start is not slow
Say '2/2 Done, opening it. Windows asks once: Yes also shows the CPU temperature and the fans, No opens it without them.' '2/2 装好了，正在打开。Windows 会问一次：点“是”能看到处理器温度和风扇，点“否”也能用，只是少这几项。'
Start-Process explorer.exe "`"$exe`""
exit 0
