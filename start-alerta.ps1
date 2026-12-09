$project = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $project

$ollama = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"
if (Test-Path $ollama) {
    Start-Process $ollama -ArgumentList 'serve' -WindowStyle Hidden
} elseif (Get-Command ollama.exe -ErrorAction SilentlyContinue) {
    Start-Process ollama.exe -ArgumentList 'serve' -WindowStyle Hidden
}

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$project'; npm run dev:api"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$project'; npm run dev -- --host 0.0.0.0"

Start-Sleep -Seconds 3
Start-Process 'http://127.0.0.1:5173/'
