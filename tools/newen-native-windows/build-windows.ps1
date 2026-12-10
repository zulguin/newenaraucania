# Windows x64 only. Run in a clean Windows CI VM, after prepare_v317 and the official 2.5D overlay.
# An existing personal Windows installation is not required and is not used.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Project,
  [Parameter(Mandatory)][string]$GameSha256,
  [Parameter(Mandatory)][string]$Marker
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $IsWindows -or -not [Environment]::Is64BitOperatingSystem) { throw 'Windows x64 is required' }
if ($GameSha256 -notmatch '^[0-9a-f]{64}$' -or $Marker -notmatch '^[a-z0-9.-]{5,90}$') { throw 'Invalid candidate identity' }
$Project = (Resolve-Path -LiteralPath $Project).Path
if (!(Test-Path -LiteralPath (Join-Path $Project 'package.json') -PathType Leaf)) { throw 'Missing official native Electron project' }
$indexes = @(Get-ChildItem -LiteralPath $Project -Filter index.html -File -Recurse | Where-Object {
  $_.Directory.Name -ceq 'modo-25d' -and $_.FullName -notmatch '[/\\](node_modules|dist|android)[/\\]'
})
if ($indexes.Count -eq 0) { throw 'No 2.5D game found in Windows project roots' }
foreach ($index in $indexes) {
  $hash = (Get-FileHash -LiteralPath $index.FullName -Algorithm SHA256).Hash
  if ($hash -ne $GameSha256) { throw "Wrong or partial 2.5D payload: $($index.FullName)" }
  $legacy = Join-Path $index.Directory.Parent.FullName 'index.html'
  if (!(Test-Path -LiteralPath $legacy -PathType Leaf)) { throw "Missing legacy campaign: $legacy" }
  $legacyMarkup = [System.IO.File]::ReadAllText($legacy)
  if ($legacyMarkup.Contains('assets/newen_native_25d_link.js')) {
    $linkJs = Join-Path $index.Directory.Parent.FullName 'assets/newen_native_25d_link.js'
    if (!(Test-Path -LiteralPath $linkJs -PathType Leaf) -or ![System.IO.File]::ReadAllText($linkJs).Contains('modo-25d/index.html')) { throw "Missing new mode link script: $linkJs" }
  } elseif (!$legacyMarkup.Contains('modo-25d/index.html')) { throw "No new mode link in $legacy" }
}
if (!$env:CSC_LINK) {
  Remove-Item Env:CSC_LINK -ErrorAction SilentlyContinue
  Remove-Item Env:CSC_KEY_PASSWORD -ErrorAction SilentlyContinue
  $env:CSC_IDENTITY_AUTO_DISCOVERY = 'false'
  Write-Host 'No Authenticode identity configured: installer will be unsigned.'
}
Push-Location $Project
try {
  npm ci --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) {
    # Legacy archive can have a package-lock predating official prepare_v317 updater dependencies.
    npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'Could not install the official Windows build dependencies' }
  }
  npm exec --offline -- electron-builder --win --x64 --publish never
  if ($LASTEXITCODE -ne 0) { throw 'Electron Windows build failed' }
} finally { Pop-Location }
$dist = Join-Path $Project 'dist'
$installers = @(Get-ChildItem -LiteralPath $dist -Filter '*.exe' -File)
if ($installers.Count -ne 1) { throw 'Expected exactly one installable Windows .exe' }
$file = $installers[0]
$stream = [IO.File]::OpenRead($file.FullName)
try {
  if ($stream.ReadByte() -ne 0x4d -or $stream.ReadByte() -ne 0x5a) { throw 'Missing Windows PE header' }
} finally { $stream.Dispose() }
$signature = (Get-AuthenticodeSignature -LiteralPath $file.FullName).Status.ToString()
if ($signature -ne 'Valid' -and ($env:CSC_LINK -or $signature -ne 'NotSigned')) { throw "Unexpected Authenticode status: $signature" }

if ($env:GITHUB_ACTIONS -ne 'true') {
  throw 'Installer exists; run the following smoke verification on a clean CI VM, not on a personal PC'
}
$testRoot = Join-Path $env:RUNNER_TEMP ('newen-win-test-'+[guid]::NewGuid().ToString('N'))
$isolatedInstall = Join-Path $testRoot 'install'
New-Item -Path $testRoot -ItemType Directory | Out-Null
$installed = Start-Process -FilePath $file.FullName -ArgumentList '/S',"/D=$isolatedInstall" -PassThru
if (!$installed.WaitForExit(180000)) { $installed.Kill(); throw 'Timed out installing Windows x64 beta' }
if ($installed.ExitCode -ne 0) { throw "NSIS installer failed: $($installed.ExitCode)" }
$launchers = @(Get-ChildItem -LiteralPath $isolatedInstall -Filter '*.exe' -File | Where-Object Name -notmatch '^uninstall')
if ($launchers.Count -ne 1) { throw 'Official installer did not install exactly one launcher' }
$port=9228
$browserArgs=@("--remote-debugging-port=$port",'--remote-debugging-address=127.0.0.1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader')
$game = Start-Process -FilePath $launchers[0].FullName -ArgumentList $browserArgs -WorkingDirectory $isolatedInstall -PassThru
try {
  node (Join-Path $PSScriptRoot 'smoke-native.cjs') "--port=$port" "--marker=$Marker" '--return=true' "--result=$(Join-Path $dist 'native-windows-smoke.json')" "--snapshot=$(Join-Path $dist 'native-windows-proof.png')"
  if ($LASTEXITCODE -ne 0) { throw 'Installed Windows executable did not pass the launch check' }
} finally {
  if (!$game.HasExited) { Stop-Process -Id $game.Id -Force }
}
$Record = [ordered]@{
  filename = $file.Name
  size = $file.Length
  sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  gameSha256 = $GameSha256.ToLowerInvariant()
  buildMarker = $Marker
  authentiCode = $signature
}
$Record | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $dist 'native-windows-package.json') -Encoding utf8NoBOM
Write-Host ('Installer tested: ' + $file.Name)
