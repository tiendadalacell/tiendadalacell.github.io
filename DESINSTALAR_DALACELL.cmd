@echo off
chcp 65001 >nul
title Quitar DALACELL
powershell -NoProfile -Command "Remove-Item -ErrorAction SilentlyContinue (Join-Path ([Environment]::GetFolderPath('Desktop')) 'DALACELL.lnk'); Remove-Item -ErrorAction SilentlyContinue (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\DALACELL.lnk')"
echo   Se quito el icono de DALACELL. Sus datos y su pagina NO se borran.
pause
