@echo off
setlocal EnableExtensions
title Jarvis Setup
color 0A
cls
echo ============================================
echo         JARVIS SETUP - ek hi baar mein
echo ============================================
echo.
echo Ye window sab kuch khud kar degi.
echo Beech mein ise band mat karo. Internet on rakho.
echo 3 se 10 minute lag sakte hain.
echo.

set "JDIR=%USERPROFILE%\Desktop\jarvis"
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
set "AUTOFILE=%STARTUP%\Jarvis-Auto.bat"

echo [1/6] Python check kar raha hu...
set "PY="
python -c "import sys" >nul 2>nul
if not errorlevel 1 set "PY=python"
if not defined PY (
    py -3 -c "import sys" >nul 2>nul
    if not errorlevel 1 set "PY=py -3"
)
if not defined PY goto NOPY
for /f "delims=" %%V in ('%PY% --version 2^>^&1') do echo       Python mil gaya: %%V
%PY% -m pip --version >nul 2>nul
if errorlevel 1 goto NOPIP

echo.
echo [2/6] Jarvis ka naya code dhoondh raha hu...
set "SRC="
call :FIND "%~dp0"
if not defined SRC call :FIND "%USERPROFILE%\Downloads"
if not defined SRC goto NOSRC
echo       File mili: %SRC%

echo.
echo [3/6] Desktop par jarvis folder set kar raha hu...
if not exist "%JDIR%" mkdir "%JDIR%" >nul 2>nul
if not exist "%JDIR%" goto NOFOLDER
if not exist "%JDIR%\jarvis.py" goto COPYNOW
if exist "%JDIR%\jarvis_old.py" goto COPYNOW
copy /y "%JDIR%\jarvis.py" "%JDIR%\jarvis_old.py" >nul 2>nul
:COPYNOW
copy /y "%SRC%" "%JDIR%\jarvis.py" >nul 2>nul
fc /b "%SRC%" "%JDIR%\jarvis.py" >nul 2>nul
if errorlevel 1 goto COPYFAIL
echo       Naya Jarvis code lag gaya.
if exist "%JDIR%\.env" goto ENVOK
echo.
echo       DHYAN: .env file nahi mili.
echo       Usme tumhari Gemini key hoti hai. Uske bina Jarvis jawab nahi dega.
goto ENVDONE
:ENVOK
findstr /i /c:"GEMINI_API_KEY" "%JDIR%\.env" >nul 2>nul
if errorlevel 1 echo       DHYAN: .env mein GEMINI_API_KEY nahi mili - Jarvis jawab nahi de payega.
:ENVDONE

echo.
echo [4/6] Libraries install kar raha hu. 3 se 8 minute lag sakte hain.
echo       Screen par lines aati rahengi, ye normal hai. Ruko.
%PY% -m pip install --disable-pip-version-check openwakeword onnxruntime
if errorlevel 1 goto PIPFAIL
echo.
echo       Purani libraries bhi check kar raha hu...
%PY% -m pip install --disable-pip-version-check requests python-dotenv pyttsx3 edge-tts SpeechRecognition numpy pyaudio

echo.
echo [5/6] Sab theek laga ya nahi, check kar raha hu...
%PY% -c "import openwakeword, onnxruntime, numpy"
if errorlevel 1 goto VERIFYFAIL
%PY% -c "import pyaudio, requests, dotenv, speech_recognition"
if errorlevel 1 goto MICFAIL
echo       Sab libraries theek hain.
echo.
echo       "Hey Jarvis" ka model download kar raha hu...
%PY% -c "from openwakeword.utils import download_models; download_models(['hey_jarvis'])"
if errorlevel 1 echo       (Model abhi nahi aaya - pehli baar chalane par khud aa jayega.)

echo.
echo [6/6] Desktop icon aur auto-start laga raha hu...
> "%JDIR%\jarvis_launch.bat" echo @echo off
>> "%JDIR%\jarvis_launch.bat" echo cd /d "%%~dp0"
>> "%JDIR%\jarvis_launch.bat" echo echo 2^| %PY% jarvis.py --voice
>> "%JDIR%\jarvis_launch.bat" echo if errorlevel 1 goto JFAIL
>> "%JDIR%\jarvis_launch.bat" echo exit /b 0
>> "%JDIR%\jarvis_launch.bat" echo :JFAIL
>> "%JDIR%\jarvis_launch.bat" echo echo.
>> "%JDIR%\jarvis_launch.bat" echo echo Kuch gadbad hui. Upar ki lines ki photo bhej dena.
>> "%JDIR%\jarvis_launch.bat" echo pause
> "%USERPROFILE%\Desktop\Jarvis.bat" echo @echo off
>> "%USERPROFILE%\Desktop\Jarvis.bat" echo call "%JDIR%\jarvis_launch.bat"
> "%AUTOFILE%" echo @echo off
>> "%AUTOFILE%" echo start "Jarvis" /min "%JDIR%\jarvis_launch.bat"
if not exist "%JDIR%\jarvis_launch.bat" goto LAUNCHFAIL
if not exist "%USERPROFILE%\Desktop\Jarvis.bat" goto LAUNCHFAIL
echo       Desktop icon ban gaya.
if exist "%AUTOFILE%" goto AUTOSTART_OK
echo       DHYAN: auto-start set nahi hua. Desktop icon se Jarvis chal jayega.
goto AUTOSTART_DONE
:AUTOSTART_OK
echo       Auto-start lag gaya.
:AUTOSTART_DONE

echo.
echo ============================================
echo            SETUP POORA HUA
echo ============================================
echo.
echo Desktop par "Jarvis" naam ka naya icon aa gaya hai.
echo.
echo Ab ye karo:
echo   1. Desktop par "Jarvis" icon pe double-click karo.
echo   2. Ek kaali window khulegi, usme "LOCAL standby chalu" likha hoga.
echo   3. Mic ke paas jaake bolo: Hey Jarvis
echo   4. Beep ke baad apna sawaal bolo, jaise: time kya hua hai
echo   5. Band karna ho to us window mein q dabao, ya "bye jarvis" bolo.
echo.
echo Laptop on karne par Jarvis khud start ho jayega.
echo Auto-start band karna ho to "jarvis_band" file double-click karo.
echo.
pause
exit /b 0

:NOPY
echo.
echo [X] Python nahi mila.
echo     Pehle Python install karo (python.org se), phir ye file dobara double-click karo.
goto ENDFAIL

:NOPIP
echo.
echo [X] Python hai, par pip nahi chal raha.
echo     Command Prompt kholo aur ye chalao: python -m ensurepip
echo     Phir ye file dobara double-click karo.
goto ENDFAIL

:NOSRC
echo.
echo [X] Jarvis ki nayi code file nahi mili.
echo     Meri bheji hui "jarvis.py" file download karo (Downloads mein jayegi),
echo     aur ye setup file bhi Downloads mein rakho. Phir dobara double-click karo.
goto ENDFAIL

:NOFOLDER
echo.
echo [X] Desktop par jarvis folder nahi ban paya.
echo     Ek baar phir double-click karo. Phir bhi na bane to bata dena.
goto ENDFAIL

:COPYFAIL
echo.
echo [X] Jarvis ki file copy nahi hui.
echo     Agar Jarvis abhi khula hai to uski window band karo (ya usme q dabao),
echo     phir ye setup file dobara double-click karo.
goto ENDFAIL

:PIPFAIL
echo.
echo [X] Libraries install nahi hui.
echo     Internet ya hotspot check karo, phir ye file dobara double-click karo.
goto ENDFAIL

:VERIFYFAIL
echo.
echo [X] Wake-word wali library install hui par load nahi ho rahi.
echo     Upar ki lines ki photo bhej dena, main dekh ke bataunga.
goto ENDFAIL

:MICFAIL
echo.
echo [X] Mic ki purani library load nahi ho rahi.
echo     Upar ki lines ki photo bhej dena, main dekh ke bataunga.
goto ENDFAIL

:LAUNCHFAIL
echo.
echo [X] Desktop icon nahi ban paya.
echo     Upar ki lines ki photo bhej dena.
goto ENDFAIL

:ENDFAIL
echo.
echo ============================================
echo   SETUP POORA NAHI HUA - upar wali line padho
echo ============================================
echo.
pause
exit /b 1

:FIND
set "D=%~1"
if "%D:~-1%"=="\" goto FINDGO
set "D=%D%\"
:FINDGO
if not exist "%D%" goto :eof
for /f "delims=" %%F in ('dir /b /a-d /o-d "%D%jarvis.py" "%D%jarvis_py*.txt" "%D%jarvis*.py" "%D%jarvis*.txt" 2^>nul') do (
    if not defined SRC call :CHECK "%D%%%F"
)
goto :eof

:CHECK
findstr /c:"Halka Jarvis" "%~1" >nul 2>nul
if errorlevel 1 goto :eof
findstr /c:"CLOUD_ALWAYS_LISTEN" "%~1" >nul 2>nul
if errorlevel 1 goto :eof
set "SRC=%~1"
goto :eof
