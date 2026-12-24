@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -m http.server 8721 --bind 127.0.0.1
) else (
  python -m http.server 8721 --bind 127.0.0.1
)
pause
