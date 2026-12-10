# Windows x64 only. Run in a clean Windows CI VM, after stage-fixed.py directly from the official archive.
# An existing personal Windows installation is not required and is not used.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Project,
  [Parameter(Mandatory)][string]$GameSha256,
  [Parameter(Mandatory)][string]$Marker,
  [Parameter(Mandatory)][string]$Manifest
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $IsWindows -or -not [Environment]::Is64BitOperatingSystem) { throw 'Windows x64 is required' }
if ($GameSha256 -notmatch '^[0-9a-f]{64}$' -or $Marker -notmatch '^[a-z0-9.-]{5,90}$') { throw 'Invalid candidate identity' }
$Project = (Resolve-Path -LiteralPath $Project).Path
if (!(Test-Path -LiteralPath (Join-Path $Project 'package.json') -PathType Leaf)) { throw 'Missing official native Electron project' }
$Manifest = (Resolve-Path -LiteralPath $Manifest).Path
$stage = Get-Content -LiteralPath $Manifest -Raw | ConvertFrom-Json
if ($stage.audit_hardlink_only) { throw 'Audit-only hardlinks cannot be packaged.' }
if ($stage.version -cne '317.18.360') { throw 'Unexpected Windows build version.' }
if ($stage.game_sha256 -ne $GameSha256 -or $stage.marker -ne $Marker -or $stage.canonical_path -cne 'web/modo-25d/index.html') { throw 'No coincide el paquete 2.5D exacto' }
$payload = Join-Path $Project $stage.canonical_path
if ((Get-FileHash -LiteralPath $payload -Algorithm SHA256).Hash -ne $GameSha256) { throw 'Cambió el contenido 2.5D' }
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Use only a clean Windows CI VM' }
$testRoot = Join-Path $env:RUNNER_TEMP ('newen-win-fixed-'+[guid]::NewGuid().ToString('N'))
New-Item -Path $testRoot -ItemType Directory | Out-Null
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
  # Use one publish token. The legacy npm script already adds --publish never;
  # repeating it is parsed as an array and enables the builder's publish path.
  npm exec --offline -- electron-builder --win --x64 --publish never
  if ($LASTEXITCODE -ne 0) { throw 'Electron Windows build failed' }
} finally { Pop-Location }
$dist = Join-Path $Project 'dist'
$installers = @(Get-ChildItem -LiteralPath $dist -Filter '*.exe' -File)
if ($installers.Count -ne 1) { throw 'Expected exactly one installable Windows .exe' }
$file = $installers[0]
$BaselineBytes = 1294839057L
$BudgetBytes = 275000000L
if ($file.Length -gt $BudgetBytes) { throw "Installer exceeds the Windows size cap of $BudgetBytes bytes ($($file.Length) bytes)." }
$stream = [IO.File]::OpenRead($file.FullName)
try {
  if ($stream.ReadByte() -ne 0x4d -or $stream.ReadByte() -ne 0x5a) { throw 'Missing Windows PE header' }
} finally { $stream.Dispose() }
$signature = (Get-AuthenticodeSignature -LiteralPath $file.FullName).Status.ToString()
if ($signature -ne 'Valid' -and ($env:CSC_LINK -or $signature -ne 'NotSigned')) { throw "Unexpected Authenticode status: $signature" }

$asar = Join-Path $dist 'win-unpacked/resources/app.asar'
if (!(Test-Path -LiteralPath $asar -PathType Leaf)) { throw 'Falta app.asar para comprobar la copia única' }
$readback=python (Join-Path $PSScriptRoot 'verify-asar.py') $asar $Manifest
if ($LASTEXITCODE -ne 0) { throw 'El instalador incluyó archivos inesperados o una versión diferente' }
$readback | Set-Content -LiteralPath (Join-Path $dist 'native-windows-asar.json') -Encoding utf8NoBOM
Copy-Item $Manifest (Join-Path $dist 'native-windows-fixed-stage.json')
$isolatedInstall = Join-Path $testRoot 'install'
$finalProfile = Join-Path $testRoot 'installer-profile'
$installed = Start-Process -FilePath $file.FullName -ArgumentList '/S',"/D=$isolatedInstall" -PassThru
if (!$installed.WaitForExit(180000)) { $installed.Kill(); throw 'Timed out installing Windows x64 beta' }
if ($installed.ExitCode -ne 0) { throw "NSIS installer failed: $($installed.ExitCode)" }
$launchers = @(Get-ChildItem -LiteralPath $isolatedInstall -Filter '*.exe' -File | Where-Object Name -notmatch '^uninstall')
if ($launchers.Count -ne 1) { throw 'Official installer did not install exactly one launcher' }
$port=9228
$browserArgs=@("--remote-debugging-port=$port",'--remote-debugging-address=127.0.0.1',('"--user-data-dir={0}"' -f $finalProfile),'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader')
$game = Start-Process -FilePath $launchers[0].FullName -ArgumentList $browserArgs -WorkingDirectory $isolatedInstall -PassThru
try {
  node (Join-Path $PSScriptRoot 'smoke-fixed.cjs') "--port=$port" "--marker=$Marker" "--stage=$Manifest" "--result=$(Join-Path $dist 'native-windows-smoke.json')" "--snapshot=$(Join-Path $dist 'native-windows-proof.png')"
  if ($LASTEXITCODE -ne 0) { throw 'Installed Windows executable did not pass the launch check' }
} finally {
  if (!$game.HasExited) { Stop-Process -Id $game.Id -Force }
}
$Record = [ordered]@{
  filename = $file.Name
  size = $file.Length
  baselineBytes = $BaselineBytes
  sizeCapBytes = $BudgetBytes
  reductionPct = [Math]::Round(100 * (1 - $file.Length / $BaselineBytes), 1)
  sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  gameSha256 = $GameSha256.ToLowerInvariant()
  buildMarker = $Marker
  version = $stage.version
  canonicalPath = $stage.canonical_path
  authentiCode = $signature
}
$Record | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $dist 'native-windows-package.json') -Encoding utf8NoBOM
Write-Host ('Installer tested: ' + $file.Name)
