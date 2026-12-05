@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title TillfAIlure - Instalar

echo ==================================================
echo   TillfAIlure - Instalación
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto no_node
for /f %%v in ('node -v') do echo [OK] Node.js %%v
echo.

echo [1/3] Instalando dependencias. Puede tardar unos minutos...
call npm install --no-fund --no-audit
if errorlevel 1 goto npm_failed
echo.

echo [2/3] Configurando .env y la base de datos MySQL...
node server\scripts\setup.js
if errorlevel 1 goto setup_failed
echo.

echo [3/3] Creando las cuentas de prueba...
call npm run seed --silent
if errorlevel 1 goto seed_failed
echo.

echo ==================================================
echo   Instalación lista.
echo   Para abrir la app, ejecuta iniciar.bat
echo ==================================================
echo.
pause
exit /b 0

:no_node
echo [X] No se encontró Node.js.
echo     Instálalo desde https://nodejs.org (versión 18 o más nueva)
echo     y vuelve a ejecutar instalar.bat.
echo.
pause
exit /b 1

:npm_failed
echo.
echo [X] Falló la instalación de dependencias (npm install).
echo     Revisa tu conexión a internet y vuelve a ejecutar instalar.bat.
echo.
pause
exit /b 1

:setup_failed
echo.
echo [X] No se pudo preparar la base de datos. Lee el mensaje de arriba.
echo.
pause
exit /b 1

:seed_failed
echo.
echo [X] No se pudieron crear las cuentas de prueba. Lee el mensaje de arriba.
echo.
pause
exit /b 1
