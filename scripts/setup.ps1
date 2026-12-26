# PhysicsLab 安装与启动。参数 -Mode run（默认）| build | web | test
param([ValidateSet('run', 'build', 'web', 'test')][string]$Mode = 'run', [switch]$NoLaunch)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$Root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $Root
$NodeVersion = 'v22.21.1'
$Mirror = 'https://registry.npmmirror.com'

function Say([string]$t) { Write-Host "[PhysicsLab] $t" -ForegroundColor Cyan }

# Vite 需要 Node 20.19 以上或 22.12 以上
function Test-Node([string]$exe) {
  try {
    $v = [version]((& $exe --version) -replace '^v', '')
    return ($v.Major -eq 20 -and $v.Minor -ge 19) -or ($v.Major -eq 22 -and $v.Minor -ge 12) -or ($v.Major -gt 22)
  } catch { return $false }
}

function Install-Node {
  $name = "node-$NodeVersion-win-x64"
  $tools = Join-Path $Root '.tools'
  $dir = Join-Path $tools $name
  if (-not (Test-Path (Join-Path $dir 'node.exe'))) {
    New-Item -ItemType Directory -Force -Path $tools | Out-Null
    $zip = Join-Path $tools "$name.zip"
    $done = $false
    foreach ($base in @("https://nodejs.org/dist/$NodeVersion", "https://npmmirror.com/mirrors/node/$NodeVersion")) {
      try {
        Say "没有找到合适的 Node.js，正在下载便携版：$base"
        Invoke-WebRequest -UseBasicParsing "$base/$name.zip" -OutFile $zip
        $sums = (Invoke-WebRequest -UseBasicParsing "$base/SHASUMS256.txt").Content
        if ($sums -is [byte[]]) { $sums = [Text.Encoding]::UTF8.GetString($sums) }
        $want = ($sums -split "`n" | Where-Object { $_ -match "$([regex]::Escape($name))\.zip" }) -replace '\s.*$', ''
        if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $want.Trim().ToUpper()) { throw '下载文件校验失败' }
        $done = $true
        break
      } catch { Say "下载失败：$($_.Exception.Message)" }
    }
    if (-not $done) { throw '无法下载 Node.js。请检查网络，或从 https://nodejs.org 手动安装后重试。' }
    if (Test-Path $dir) { Remove-Item -Recurse -Force -LiteralPath $dir }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $tools)
    Remove-Item -LiteralPath $zip
  }
  $env:Path = "$dir;$env:Path"
}

function Invoke-Npm([string[]]$a) { & npm @a; if ($LASTEXITCODE -ne 0) { throw "npm $($a -join ' ') 失败，代码 $LASTEXITCODE" } }

function Install-Deps {
  $lock = (Get-FileHash 'package-lock.json' -Algorithm SHA256).Hash
  $stamp = Join-Path 'node_modules' '.physicslab-lock'
  if ((Test-Path $stamp) -and ((Get-Content $stamp -Raw).Trim() -eq $lock)) { return }
  Say '正在安装依赖，首次约需几分钟'
  try { Invoke-Npm @('ci', '--no-audit', '--no-fund') }
  catch {
    Say '官方源安装失败，改用国内镜像重试'
    $env:ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/'
    $env:ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/'
    Invoke-Npm @('ci', '--no-audit', '--no-fund', '--replace-registry-host=always', "--registry=$Mirror")
  }
  Set-Content -LiteralPath $stamp -Value $lock -Encoding ASCII
}

function Install-Electron {
  if (Test-Path 'node_modules/electron/path.txt') { return }
  & node node_modules/electron/install.js
  if ($LASTEXITCODE -ne 0) {
    Say '从 GitHub 下载 Electron 失败，改用国内镜像'
    $env:ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/'
    & node node_modules/electron/install.js
    if ($LASTEXITCODE -ne 0) { throw '无法下载 Electron，请检查网络后重试。' }
  }
}

function Test-Stale {
  if (-not (Test-Path 'dist/index.html')) { return $true }
  $t = (Get-Item 'dist/index.html').LastWriteTime
  $n = Get-ChildItem -Recurse -File src, public, index.html, vite.config.ts, package.json | Where-Object { $_.LastWriteTime -gt $t } | Select-Object -First 1
  return $null -ne $n
}

try {
  if (-not (Test-Node 'node')) { Install-Node }
  Say "Node $(& node --version)"
  Install-Deps
  switch ($Mode) {
    'run' {
      Install-Electron
      if (Test-Stale) { Say '正在构建'; Invoke-Npm @('run', 'build') }
      if (-not $NoLaunch) { Say '正在启动'; Invoke-Npm @('start') }
    }
    'web' { if (Test-Stale) { Invoke-Npm @('run', 'build') }; if (-not $NoLaunch) { Say '浏览器打开 http://localhost:4173 ，关闭本窗口即停止'; Invoke-Npm @('run', 'preview', '--', '--open') } }
    'build' { Invoke-Npm @('run', 'dist:win'); Say '安装包在 release 文件夹'; if (-not $NoLaunch) { Invoke-Item 'release' } }
    'test' { Invoke-Npm @('test') }
  }
  exit 0
} catch {
  Write-Host "[PhysicsLab] 出错：$($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
