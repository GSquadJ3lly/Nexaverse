@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\electron.cmd" (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
call npm.cmd start
if errorlevel 1 goto failed
exit /b 0

:failed
echo Der Start ist fehlgeschlagen. Die Ursache steht oben.
pause
exit /b 1
