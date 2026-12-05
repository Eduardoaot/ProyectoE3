@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title TillfAIlure - Iniciar

if not exist "node_modules\" goto not_installed
if not exist ".env" goto not_installed

rem If the website is already running, just open it.
netstat -ano | findstr /c:":5173 " | findstr LISTENING >nul
if not errorlevel 1 goto already_running

echo Iniciando TillfAIlure...
echo Se abre una ventana "TillfAIlure servidor". No la cierres mientras uses la app.
start "TillfAIlure servidor" cmd /k "npm run dev"

echo Esperando a que el servidor responda...
set /a tries=0
:wait
ping -n 2 127.0.0.1 >nul
set /a tries+=1
curl -s -o nul http://localhost:5173
if not errorlevel 1 goto ready
if %tries% lss 60 goto wait

echo.
echo [X] La app no respondió en 60 segundos.
echo     Revisa los mensajes en la ventana "TillfAIlure servidor".
echo.
pause
exit /b 1

:ready
start "" http://localhost:5173
echo.
echo [OK] App abierta en http://localhost:5173
echo      Para detenerla, ejecuta detener.bat
timeout /t 4 >nul 2>nul
exit /b 0

:already_running
echo La app ya está corriendo. Abriendo http://localhost:5173
start "" http://localhost:5173
timeout /t 3 >nul 2>nul
exit /b 0

:not_installed
echo [X] La app todavía no está instalada.
echo     Ejecuta primero instalar.bat
echo.
pause
exit /b 1
