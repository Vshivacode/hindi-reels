@echo off
cd /d "%~dp0"
python episode\studio.py
if errorlevel 1 pause
