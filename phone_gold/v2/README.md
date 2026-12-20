# Phone Gold V2
Run in HindiExplainerStudio in PowerShell. MPFB posed characters and sign textures are included in phone_gold/v2/art. Blender rebuilds each shot from Python. Rendered frame size for the sheets is 468 x 832.

    $env:SIZE='52'
    $env:QUALITY='12'
    blender -b -t 5 --python-exit-code 1 -P phone_gold/v2/setkit.py -- 1 2 3 4 5 6 7 8 9 10 11 12
    python phone_gold/v2/sheets.py

Pass a subset after -- for individual images. Set $env:SAVE_SCENE='1' to also save editable scenes in work. Frame 24 of shot4.blend is the selected still. Check frames 1 through 49 in camera view. Camera timing in motion.py is provisional per shot and will need matching to Hindi narration. Only the exploded assembly has object motion. The camera study uses two extra stills. Do not concatenate the boards as video.

The sequence uses a street-to-object cut, inspection close-up, exploded view, macro passage, industrial demonstration, scale insert and reverse dialogue angles. Rendered examples exaggerate the plating thickness and illustrate separated metals. The scale is a numerical example, not a measured device. The offer is fictional. No source footage is composited.
