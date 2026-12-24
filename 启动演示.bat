@echo off
cd /d "%~dp0"
if exist "dist\CMIES-demo.html" (
  start "" "dist\CMIES-demo.html"
) else (
  start "" "index.html"
)

