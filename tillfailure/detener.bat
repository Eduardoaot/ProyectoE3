@echo off
chcp 65001 >nul
setlocal
title TillfAIlure - Detener
set "stopped=0"

rem 1. Close the server window opened by iniciar.bat, with everything it started.
tasklist /FI "WINDOWTITLE eq TillfAIlure servidor*" | find /i "cmd.exe" >nul
if not errorlevel 1 (
  taskkill /FI "WINDOWTITLE eq TillfAIlure servidor*" /T /F >nul 2>nul
  set "stopped=1"
)

rem 2. Stop anything still listening on the website (5173) or API (4000) ports,
rem    for example when the app was started with "npm run dev" in a terminal.
for %%p in (5173 4000) do (
  for /f "tokens=5" %%i in ('netstat -ano ^| findstr /c:":%%p " ^| findstr LISTENING') do (
    taskkill /PID %%i /T /F >nul 2>nul
    set "stopped=1"
  )
)

if "%stopped%"=="1" (
  echo [OK] TillfAIlure se detuvo.
) else (
  echo No había nada corriendo.
)
timeout /t 3 >nul 2>nul
exit /b 0
