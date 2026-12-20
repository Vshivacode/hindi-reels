param([int]$Size=80,[int]$Samples=20)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
    New-Item -ItemType Directory -Force renders,sheets | Out-Null
    foreach ($actor in 'aarav','vikram') {
        blender -b -t 6 --python-exit-code 1 -P actor.py -- $actor $Size $Samples save
        if ($LASTEXITCODE) { throw "Blender failed for $actor" }
    }
    $env:SIZE="$Size"
    $env:SPP="15"
    $env:SAVE="1"
    blender -b -t 5 --python-exit-code 1 -P studio.py -- platform track
    if ($LASTEXITCODE) {throw "Railway render failed"}
    python sheets.py
    if ($LASTEXITCODE) { throw 'Sheet layout failed' }
    python verify.py $Size
    if ($LASTEXITCODE) { throw "Validation failed" }
} finally {Pop-Location}


