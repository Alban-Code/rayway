# Pilote l'environnement de dev : Postgres (Docker) + API + front.
# L'API et le front tournent chacun dans leur fenêtre PowerShell ; les PID sont gardés dans scripts/.dev-pids.json.
#
#   .\scripts\dev.ps1                  démarre (défaut)
#   .\scripts\dev.ps1 restart          ferme puis relance API + front (Postgres reste up)
#   .\scripts\dev.ps1 stop             ferme API + front
#   .\scripts\dev.ps1 stop -Db         ferme aussi Postgres
param(
    [ValidateSet('start', 'stop', 'restart')]
    [string]$Action = 'start',
    [switch]$Db
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $PSScriptRoot '.dev-pids.json'
Set-Location $root

# docker écrit sa progression sur stderr : sous Windows PowerShell 5.1 avec 'Stop', ça lève une
# erreur alors que la commande réussit. On se fie donc au code de sortie, pas à stderr.
function Invoke-Docker {
    $ErrorActionPreference = 'Continue'
    & docker @args 2>&1 | ForEach-Object { Write-Host "$_" }
}

function Stop-App {
    if (Test-Path $pidFile) {
        foreach ($p in (Get-Content $pidFile -Raw | ConvertFrom-Json).PSObject.Properties) {
            Write-Host ">> Fermeture $($p.Name) (PID $($p.Value))" -ForegroundColor Cyan
            # /T tue aussi node et ses enfants ; PID déjà mort = pas grave
            if (Get-Process -Id $p.Value -ErrorAction SilentlyContinue) { taskkill /PID $p.Value /T /F | Out-Null }
        }
        Remove-Item $pidFile
    } else {
        Write-Host '>> Rien à fermer (aucun PID enregistré).' -ForegroundColor DarkGray
    }
    if ($Db) {
        Write-Host '>> Arrêt de Postgres...' -ForegroundColor Cyan
        Invoke-Docker compose stop db
    }
}

function Start-App {
    Write-Host '>> Postgres (docker compose)...' -ForegroundColor Cyan
    Invoke-Docker compose up -d --wait db
    if ($LASTEXITCODE -ne 0) { throw 'Docker a échoué : Docker Desktop est-il lancé ?' }

    $api = Start-Process powershell -PassThru -ArgumentList '-NoExit', '-Command', "`$Host.UI.RawUI.WindowTitle='rayway api'; Set-Location '$root'; npm run dev:api"
    $web = Start-Process powershell -PassThru -ArgumentList '-NoExit', '-Command', "`$Host.UI.RawUI.WindowTitle='rayway web'; Set-Location '$root'; npm run dev:web"
    @{ api = $api.Id; web = $web.Id } | ConvertTo-Json | Set-Content $pidFile

    Write-Host '>> API http://localhost:3000 | Web http://localhost:5173 (chacun dans sa fenêtre)' -ForegroundColor Green
}

switch ($Action) {
    'start'   { Start-App }
    'stop'    { Stop-App }
    'restart' { Stop-App; Start-App }
}
