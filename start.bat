@echo off
echo Starting Amar Alaka (Django Backend + React Frontend)...

start "Amar Alaka - Django Backend" cmd /k "cd /d "%~dp0backend" && .\venv\Scripts\python manage.py runserver"
timeout /t 2 /nobreak >nul
start "Amar Alaka - React Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak >nul
start http://localhost:5173
echo Both servers started! Open http://localhost:5173 in your browser.
