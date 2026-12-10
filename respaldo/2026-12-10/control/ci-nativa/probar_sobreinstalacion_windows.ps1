param(
[Parameter(Mandatory)][string]$Original,
[Parameter(Mandatory)][string]$Candidate,
[Parameter(Mandatory)][string]$Marker
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (!$IsWindows -or $env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted') { throw 'Ejecutar solo en un Windows efímero de GitHub Actions' }
$original=(Resolve-Path -LiteralPath $Original).Path
$candidate=(Resolve-Path -LiteralPath $Candidate).Path
$area=Join-Path $env:RUNNER_TEMP ('newen-upgrade-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $area | Out-Null
$target=Join-Path $area 'install'
$profile=Join-Path $area 'profile'
$proof=Join-Path $area 'prueba.json'
$port=9892
function Install-QA($exe) {
  $process=Start-Process -FilePath $exe -ArgumentList '/S',"/D=$target" -PassThru
  if (!$process.WaitForExit(180000)) { $process.Kill();throw 'Tiempo de instalación excedido' }
  if ($process.ExitCode -ne 0) { throw ('El instalador falló: '+$process.ExitCode) }
  if (!(Test-Path -LiteralPath (Join-Path $target 'Newen Araucania.exe'))) { throw 'No encontró el ejecutable oficial' }
}
function Test-QA($phase) {
  $app=Join-Path $target 'Newen Araucania.exe'
  $args=@("--remote-debugging-port=$port",'--remote-debugging-address=127.0.0.1',('"--user-data-dir={0}"' -f $profile),'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader')
  $game=Start-Process -FilePath $app -WorkingDirectory $target -ArgumentList $args -PassThru
  try {
    node (Join-Path $PSScriptRoot 'probar_guardado_windows.cjs') "$phase" "$port" "$proof" "$Marker"
    if ($LASTEXITCODE -ne 0) { throw ('Falló la verificación de datos: '+$phase) }
  } finally {
    if (!$game.WaitForExit(5000)) { Stop-Process -Id $game.Id -Force }
  }
}
Install-QA $original
Test-QA 'seed'
Test-QA 'baseline'
Install-QA $candidate
Test-QA 'upgrade'
