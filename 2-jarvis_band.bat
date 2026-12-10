@echo off
setlocal EnableExtensions
title Jarvis Band
color 0E
cls
echo ============================================
echo         JARVIS AUTO-START BAND
echo ============================================
echo.
set "AUTOFILE=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Jarvis-Auto.bat"
if exist "%AUTOFILE%" goto REMOVE
echo Auto-start pehle se band hai. Kuch karne ki zarurat nahi.
goto END
:REMOVE
del /f /q "%AUTOFILE%" >nul 2>nul
if exist "%AUTOFILE%" goto FAIL
echo Ho gaya. Ab laptop on hone par Jarvis khud start nahi hoga.
echo Desktop wale "Jarvis" icon se tum jab chaho chala sakte ho.
goto END
:FAIL
echo File delete nahi hui. Ek baar phir double-click karo.
:END
echo.
pause
