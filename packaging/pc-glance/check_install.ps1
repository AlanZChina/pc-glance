# Installs PC-Glance.msi the way a person does, opens the program, and uninstalls it. Only for a throwaway PC
# (GitHub's): it removes PC Glance from the PC it runs on.
param([string]$Msi = "dist\windows\PC-Glance.msi", [string]$Out = "build\check")
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "This check uninstalls PC Glance: it runs on GitHub only" }
New-Item -ItemType Directory -Force $Out | Out-Null
$Msi = (Resolve-Path $Msi).Path; $Out = (Resolve-Path $Out).Path
$app = "$env:ProgramFiles\PC Glance"
$want = (Get-Content "$(Split-Path $Msi)\build.json" -Raw | ConvertFrom-Json).version
function Msi([string]$verb, [string]$log) {
    $p = Start-Process msiexec -ArgumentList $verb, "`"$Msi`"", "/qn", "/norestart", "/l*v", "`"$Out\$log`"" -PassThru -Wait
    if ($p.ExitCode -ne 0) { throw "msiexec $verb ended with $($p.ExitCode)" }
}
function Entry { Get-ItemProperty "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*" | Where-Object { $_.PSObject.Properties["DisplayName"] -and $_.DisplayName -eq "PC Glance" } }

Msi "/i" "install.log"
$v = (Get-Item "$app\PC-Glance.exe").VersionInfo
Write-Host "installed: $($v.ProductName) $($v.ProductVersion), $($v.CompanyName)"
if ($v.ProductName -ne "PC Glance" -or $v.ProductVersion -ne $want) { throw "the exe says $($v.ProductName) $($v.ProductVersion), not PC Glance $want" }
$e = Entry
if (-not $e -or $e.DisplayVersion -ne $want) { throw "Windows lists version $($e.DisplayVersion), not $want" }

python tools\smoke_start.py --exe "$app\PC-Glance.exe" --shot "$Out\home.png" 2>&1 | Tee-Object "$Out\smoke.txt"
if ($LASTEXITCODE -ne 0) { throw "the installed program did not start properly" }

Msi "/x" "uninstall.log"
if (Test-Path $app) { Get-ChildItem $app -Recurse -Force | Select-Object -First 20 FullName; throw "files were left in $app" }
if (Entry) { throw "PC Glance is still in Windows' list" }
if (Get-ScheduledTask -ErrorAction SilentlyContinue | Where-Object { $_.TaskName -match "PC.?Glance|StellarHub" }) { throw "a scheduled task was left" }
Write-Host "installed, opened and uninstalled cleanly"
