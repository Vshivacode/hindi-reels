@echo off
cd /d "%~dp0"
if not exist chintu-stand.bin python sculpt.py
python build.py chintu sunil raju imran sheela worker_a supervisor bus_driver || exit /b 1
python build.py stall plate sniff wheel nightPickup nightLoad || exit /b 1
python build.py receipt filter reactor settle sample road || exit /b 1
python sheets.py || exit /b 1
