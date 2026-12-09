@echo off
setlocal
cd /d "%~dp0"

set "OLLAMA=C:\Users\%USERNAME%\AppData\Local\Programs\Ollama\ollama.exe"
if exist "%OLLAMA%" (
  start "" /MIN "%OLLAMA%" serve
) else (
  where ollama.exe >nul 2>&1
  if not errorlevel 1 start "" /MIN ollama.exe serve
)

start "ALERTA API" cmd /k "cd /d "%~dp0" && npm run dev:api"
start "ALERTA Web" cmd /k "cd /d "%~dp0" && npm run dev -- --host 0.0.0.0"

powershell -NoProfile -Command "$deadline=(Get-Date).AddSeconds(20); do { try { $r=Invoke-RestMethod 'http://127.0.0.1:5173/' -TimeoutSec 1; break } catch { Start-Sleep -Milliseconds 500 } } while((Get-Date) -lt $deadline); Start-Process 'http://127.0.0.1:5173/'"

endlocal
