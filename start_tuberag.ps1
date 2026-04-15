$baseDir = $PSScriptRoot
Write-Host "Starting TubeRAG Setup..."

$backendDir = "$baseDir\backend"
$frontendDir = "$baseDir\frontend"

# Build Python Env
Write-Host "Setting up Python Backend..."
cd $backendDir
if (-not (Test-Path ".venv")) {
    python -m venv .venv
}
.\.venv\Scripts\python -m pip install -r requirements.txt

# Start Backend
Write-Host "Starting FastAPI server..."
Start-Process powershell -ArgumentList "-NoExit -Command `"cd '$backendDir'; .\.venv\Scripts\python -m uvicorn main:app --reload`"" -WindowStyle Normal

# Start Frontend
Write-Host "Setting up React Frontend..."
cd $frontendDir
npm install

Write-Host "Starting Vite server..."
Start-Process powershell -ArgumentList "-NoExit -Command `"cd '$frontendDir'; npm run dev`"" -WindowStyle Normal

Write-Host "TubeRAG successfully launched in background windows."
Write-Host "Wait 3 seconds and go to http://localhost:5173"
Start-Sleep -Seconds 3
