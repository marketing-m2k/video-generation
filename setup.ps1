# One-time setup after cloning. Run in PowerShell from the repo root:  powershell -ExecutionPolicy Bypass -File setup.ps1
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Write-Host "1/5 Checking tools (node 20+, ffmpeg, git-lfs)"
foreach ($t in 'node','npm','ffmpeg','ffprobe','git') { if (-not (Get-Command $t -ErrorAction SilentlyContinue)) { Write-Warning "Missing: $t. Install it, then re-run." } }
git lfs install | Out-Null; git lfs pull
Write-Host "2/5 Installing the Remotion kit"
Push-Location "$root\Tools and downloads\growxq-remotion"; npm install; Pop-Location
Write-Host "3/5 Installing video-shotcraft template packages"
$sc = "$root\.claude\skills\video-shotcraft\template"; if (Test-Path "$sc\package.json") { Push-Location $sc; npm install; Pop-Location }
Write-Host "4/5 Installing HyperFrames (telemetry off) and earshot sound-effect maker"
New-Item -ItemType Directory -Force "$root\Tools and downloads\hyperframes" | Out-Null
Push-Location "$root\Tools and downloads\hyperframes"; if (-not (Test-Path package.json)) { npm init -y | Out-Null }; npm install hyperframes@0.10.23; Pop-Location
$env:HYPERFRAMES_NO_TELEMETRY = '1'
$es = "$root\Tools and downloads\earshot"
if (-not (Test-Path $es)) { git clone https://github.com/Leonxlnx/earshot $es; git -C $es checkout 7a7f7c5 }
if (Get-Command python -ErrorAction SilentlyContinue) { python -m venv "$es\.venv"; & "$es\.venv\Scripts\pip.exe" install $es } else { Write-Warning "Python missing: earshot skipped (the kit already ships 5 ready sound effects)." }
Write-Host "5/5 API keys"
$envFile = Join-Path $HOME '.growxq\.env'
if (-not (Test-Path $envFile)) { New-Item -ItemType Directory -Force (Split-Path $envFile) | Out-Null; Copy-Item "$root\.env.example" $envFile; Write-Host "Created $envFile. Open it and paste SMALLEST_API_KEY and SARVAM_API_KEY. Never commit it." } else { Write-Host "Keys file already exists: $envFile" }
Write-Host "Done. Open this folder in Claude Code and ask for a video."
