@echo off
cd /d "%~dp0"
python preview_hook.py
if errorlevel 1 pause
