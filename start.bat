@echo off
echo Starting PixelForge Backend Server...
start cmd /k "cd server && npm run dev"

echo Starting PixelForge Frontend Client...
start cmd /k "cd client && npm run dev"

echo PixelForge is launching!
echo The backend will be available on port 5000
echo The frontend will automatically open in your browser
