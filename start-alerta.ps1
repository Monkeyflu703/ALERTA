$project = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $project

$npm = (Get-Command npm.cmd -ErrorAction Stop).Source

$ollama = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"
if (Test-Path $ollama) {
    Start-Process $ollama -ArgumentList 'serve' -WindowStyle Hidden
} elseif (Get-Command ollama.exe -ErrorAction SilentlyContinue) {
    Start-Process ollama.exe -ArgumentList 'serve' -WindowStyle Hidden
}

Start-Process -FilePath $env:ComSpec -ArgumentList @('/k', "`"$npm`" run dev:api") -WorkingDirectory $project
Start-Process -FilePath $env:ComSpec -ArgumentList @('/k', "`"$npm`" run dev -- --host 0.0.0.0") -WorkingDirectory $project

$deadline = (Get-Date).AddSeconds(30)
$webReady = $false
do {
    try {
        Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:5173/' -TimeoutSec 2 | Out-Null
        $webReady = $true
    } catch {
        Start-Sleep -Milliseconds 500
    }
} while (-not $webReady -and (Get-Date) -lt $deadline)

if (-not $webReady) {
    throw 'ALERTA web server did not start at http://127.0.0.1:5173/. Check the ALERTA Web window for errors.'
}

Start-Process 'http://127.0.0.1:5173/'
