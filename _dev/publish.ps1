# Veröffentlicht den aktuellen Stand auf GitHub Pages.
# Aufruf:  .\_dev\publish.ps1 "Was sich geändert hat"
param([string]$Message = "Website aktualisiert")

Set-Location (Join-Path $PSScriptRoot "..")
node _dev/build.mjs
if (-not $?) { Write-Error "Build fehlgeschlagen – nichts veröffentlicht."; exit 1 }
node _dev/photos.mjs

git add -A
git commit -m $Message
git push
Write-Host ""
Write-Host "Online in 1–2 Minuten: https://kmeyer22.github.io/energieberatung-website/"
