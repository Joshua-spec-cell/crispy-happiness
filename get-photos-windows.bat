@echo off
rem Downloads the stock photographs (Windows, no Python needed). Double-click to run.
cd /d "%~dp0"
if not exist assets\images\graduation mkdir assets\images\graduation
for %%i in (36993798 7944061 8106624 7713436 7942503 7972735 38846535 5717304 1181593 1181571) do (
  echo Downloading %%i
  curl -f -L -A "Mozilla/5.0" -o "assets\images\graduation\%%i.jpg" "https://images.pexels.com/photos/%%i/pexels-photo-%%i.jpeg?auto=compress&cs=tinysrgb&w=1400"
)
pause
