$project = 'C:\Users\ARALINKS ACE\OneDrive\Desktop SY 2024-2025\Desktop\new shot'
$desktop = [Environment]::GetFolderPath('Desktop')
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut((Join-Path $desktop 'ALERTA.lnk'))
$shortcut.TargetPath = 'C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe'
$shortcut.Arguments = "-ExecutionPolicy Bypass -File `"$project\start-alerta.ps1`""
$shortcut.WorkingDirectory = $project
$shortcut.Save()
