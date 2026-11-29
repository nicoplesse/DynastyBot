# Adds "Clamp-Tabelle" to the Start menu: opens standalone/clamp-table.html as a Chrome app window,
# straight from disk, no server. Pin it once: Start, type "Clamp", right-click, "An Taskleiste anheften".
# Run again after moving the repo:  powershell -ExecutionPolicy Bypass -File standalone\install-shortcut.ps1
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$page = Join-Path $here 'clamp-table.html'
$icon = Join-Path $here 'clamp-table.ico'
$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $chrome) { throw 'Neither Chrome nor Edge found.' }
$url = ([System.Uri]$page).AbsoluteUri
$link = Join-Path ([Environment]::GetFolderPath('Programs')) 'Clamp-Tabelle.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($link)
$shortcut.TargetPath = $chrome
$shortcut.Arguments = "--app=`"$url`" --window-size=1440,960"
$shortcut.WorkingDirectory = $here
$shortcut.IconLocation = "$icon,0"
$shortcut.Description = 'Dynasty Realism Clamp-Tabelle (offline, ohne Server)'
$shortcut.Save()
Write-Output "Start menu shortcut: $link"
Write-Output "Opens: $url"
