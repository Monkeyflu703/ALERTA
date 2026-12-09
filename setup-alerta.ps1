$ErrorActionPreference = 'Stop'
$Project = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Project

function Update-EnvironmentPath {
    $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $user = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machine;$user"
}

Update-EnvironmentPath

Write-Host 'ALERTA setup: checking Node.js...' -ForegroundColor Cyan
if (-not (Get-Command node.exe -ErrorAction SilentlyContinue)) {
    if (Get-Command winget.exe -ErrorAction SilentlyContinue) {
        winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
        Update-EnvironmentPath
    } else {
        throw 'Node.js is missing and winget is unavailable. Install Node.js LTS manually.'
    }
}

if (-not (Get-Command node.exe -ErrorAction SilentlyContinue)) {
    throw 'Node.js was installed but is not available in PATH. Restart your terminal and run the setup again.'
}

Write-Host 'ALERTA setup: installing project dependencies...' -ForegroundColor Cyan
npm install

Write-Host 'ALERTA setup: checking Ollama...' -ForegroundColor Cyan
$Ollama = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"
if (-not (Test-Path $Ollama)) {
    $OllamaCommand = Get-Command ollama.exe -ErrorAction SilentlyContinue
    if ($OllamaCommand) { $Ollama = $OllamaCommand.Source }
}

if (-not $Ollama -or -not (Test-Path $Ollama)) {
    if (Get-Command winget.exe -ErrorAction SilentlyContinue) {
        winget install --id Ollama.Ollama -e --accept-package-agreements --accept-source-agreements
        Update-EnvironmentPath
        $Ollama = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"
        if (-not (Test-Path $Ollama)) {
            $OllamaCommand = Get-Command ollama.exe -ErrorAction SilentlyContinue
            if ($OllamaCommand) { $Ollama = $OllamaCommand.Source }
        }
    } else {
        throw 'Ollama is missing and winget is unavailable. Install Ollama manually.'
    }
}

if (-not $Ollama -or -not (Test-Path $Ollama)) {
    throw 'Ollama was installed but its executable could not be located. Restart the setup from a new terminal.'
}

Write-Host 'ALERTA setup: starting Ollama...' -ForegroundColor Cyan
Start-Process $Ollama -ArgumentList 'serve' -WindowStyle Hidden
Start-Sleep -Seconds 3

Write-Host 'ALERTA setup: downloading llama3.2 model...' -ForegroundColor Cyan
& $Ollama pull llama3.2

if (-not (Test-Path '.env')) {
    @"
AI_PROVIDER=ollama
OLLAMA_API_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2
VITE_AI_API_URL=/api/interpret
"@ | Set-Content -Encoding UTF8 '.env'
}

try {
    $Desktop = [Environment]::GetFolderPath('Desktop')
    $Shell = New-Object -ComObject WScript.Shell
    $Shortcut = $Shell.CreateShortcut((Join-Path $Desktop 'ALERTA.lnk'))
    $Shortcut.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
    $Shortcut.Arguments = "-ExecutionPolicy Bypass -WindowStyle Hidden -File `"$Project\start-alerta.ps1`""
    $Shortcut.WorkingDirectory = $Project
    $Shortcut.Description = 'Start Ollama, the ALERTA API, and the ALERTA app'
    $Shortcut.Save()
    Write-Host 'Desktop shortcut created: ALERTA' -ForegroundColor Green
} catch {
    Write-Warning 'The desktop shortcut could not be created automatically.'
}

Write-Host ''
Write-Host 'ALERTA setup complete.' -ForegroundColor Green
Write-Host 'Run: npm run start:alerta'
