@echo off
chcp 65001 >nul
title Instalar DALACELL
echo.
echo   ==========================================
echo      DALACELL - Instalando la aplicacion
echo      (c) 2026 Bryan Hernandez Chaves
echo   ==========================================
echo.
set "DEST=%LOCALAPPDATA%\DALACELL"
if not exist "%DEST%" mkdir "%DEST%"
copy /Y "%~dp0dalacell.ico" "%DEST%\dalacell.ico" >nul
copy /Y "%~dp0DESINSTALAR_DALACELL.cmd" "%DEST%\DESINSTALAR_DALACELL.cmd" >nul

set "NAV="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "NAV=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined NAV if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "NAV=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined NAV if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "NAV=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined NAV if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "NAV=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined NAV if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "NAV=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined NAV (
  echo   No encontre Google Chrome ni Microsoft Edge en esta computadora.
  echo   Instale Google Chrome y vuelva a abrir este instalador.
  pause
  exit /b 1
)
echo   Navegador: %NAV%

set "PS=$s=New-Object -ComObject WScript.Shell;"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$w=New-Object -ComObject WScript.Shell;" ^
 "$destinos=@([Environment]::GetFolderPath('Desktop'),(Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'));" ^
 "foreach($d in $destinos){" ^
 "  $l=$w.CreateShortcut((Join-Path $d 'DALACELL.lnk'));" ^
 "  $l.TargetPath='%NAV%';" ^
 "  $l.Arguments='--app=https://tiendadalacell.github.io/app.html --start-maximized';" ^
 "  $l.IconLocation='%DEST%\dalacell.ico';" ^
 "  $l.Description='DALACELL - Tienda, clientes, cobros y gastos';" ^
 "  $l.WorkingDirectory='%DEST%';" ^
 "  $l.Save()" ^
 "}"
if errorlevel 1 (
  echo   No se pudo crear el acceso directo.
  pause
  exit /b 1
)
echo.
echo   LISTO. Ya tiene el icono DALACELL en el Escritorio y en el menu Inicio.
echo   Se abre como un programa, sin barra de direccion.
echo.
start "" "%NAV%" --app=https://tiendadalacell.github.io/app.html --start-maximized
pause
