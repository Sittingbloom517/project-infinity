# User-local installation of an already-built Infinity portable folder.
# No administrator rights required. Existing installations and project data are not removed.
[CmdletBinding(SupportsShouldProcess=$true)]
param()
$ErrorActionPreference = 'Stop'
$source = $PSScriptRoot
$exe = Join-Path $source 'Infinity.exe'
if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw 'Infinity.exe was not found. Extract the entire portable package first.' }
$manifest = Get-Content -LiteralPath (Join-Path $source 'resources\app\package.json') -Raw | ConvertFrom-Json
$version = [string]$manifest.version
if ($version -notmatch '^\d+\.\d+\.\d+$' -or $manifest.name -ne 'project-infinity') { throw 'Invalid build manifest.' }
$target = Join-Path $env:LOCALAPPDATA ("Programs\Infinity Studio\" + $version)
if (Test-Path -LiteralPath $target) { throw "Version $version is already installed at $target. Existing files are unchanged." }
if ($PSCmdlet.ShouldProcess($target, 'Install Infinity Studio and create Start menu shortcut')) {
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    Get-ChildItem -LiteralPath $source -Force | ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $target -Recurse -Force }
    $programs = [Environment]::GetFolderPath('Programs')
    $shell = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut((Join-Path $programs 'Infinity Studio.lnk'))
    $shortcut.TargetPath = Join-Path $target 'Infinity.exe'
    $shortcut.WorkingDirectory = $target
    $shortcut.Save()
    Write-Output "Installed Infinity Studio $version at $target"
}
