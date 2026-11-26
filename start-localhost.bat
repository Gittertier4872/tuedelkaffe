@echo off
rem Tuedelkaffe auf localhost starten (Doppelklick genuegt)
rem Nutzt Python, falls vorhanden, sonst Node.js. Beenden: Fenster schliessen oder Strg + C.
cd /d "%~dp0"
set PORT=8080
echo.
echo  Tuedelkaffe startet auf http://localhost:%PORT%
echo  Zum Beenden dieses Fenster schliessen.
echo.
rem Browser erst nach 2 Sekunden oeffnen, wenn der Server laeuft
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%"
where py >nul 2>nul && (py -m http.server %PORT% --directory Website & goto :ende)
where python >nul 2>nul && (python -m http.server %PORT% --directory Website & goto :ende)
where node >nul 2>nul && (node server.js & goto :ende)
echo  Weder Python noch Node.js gefunden. Bitte eins davon installieren.
pause
:ende
