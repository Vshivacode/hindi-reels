# Sarrafa Bazaar | Three.js V2

Double-click Open Bazaar.cmd to open a local preview. Keep its console running until finished. The preview is served on loopback only. The V1 installation supplies Three.js through the node_modules junction. No hosted viewer or remote model is required.

## Reviewing the scene
- Use the time slider to scrub from 0 to 8 seconds. The five camera presets cue selected moments. Select the second view and drag the time slider to zero for the start of the inspection.
- Play and pause leave the camera under your control. Drag to orbit, right-drag to pan, scroll to zoom. On slow graphics hardware, playback can take longer than eight seconds. The clock is scene time.
- Open sheets/index.html directly for the four still sheets. The references in the right column are from the local clips and show different places. They are not scene textures.
- All primary comparison stills are 720 × 1280 PNGs. The JPEG sheets scale them to fit. No video is exported.

## Design
The shopkeeper retains his pagri, spectacles, moustache and cream woven jacket. Pintu wears a green check shirt with dark trousers. The trader lifts and angles the phone, looks up and gestures. Pintu leans, raises his hand and nods. Mouth movement uses timed shapes, without a recorded voice. The bazaar has two fruit sellers, three bystanders and six pedestrians on offset paths, plus fans and moving foliage.

## Project map
- scene.js contains the live scene, buildings, planting, camera presets and playback. cast.js drives the 52 joints for each of 13 actors, facial shapes, cloth variation, hair strands and crowd paths. Both files run directly in the browser.
- assets contains the live GLBs, skins, HDR and surface maps. V1 has the original material source links in its README. The crowd uses variations on two lower-detail rigs. Poses, not full cloth physics, drive the garments.
- vendor.py builds the additional MakeHuman figure through the local MPFB extension. export.py produces the four skinned GLBs from the character files in work/art and modelling utilities in the local phone_gold/v4 directory. Existing GLBs are sufficient for preview.
- capture.py uses local Chrome, Playwright and software WebGL for deterministic stills. sheets.py uses Pillow and the V1 reference stills, V1 renders and V2 captures.
- work is development scratch space. The scripts there are historical edits and are not a build system. Run the commands below from threejs-studio/v2 to refresh the sheets.

    python capture.py v2_ 3 3-1.8 3-5.9 1 1-0.3 1-5.3 2 4 4-3.4 4-5.9 0-6.4 0 --verify
    python sheets.py

## Limits of this study
The poses use authored procedural curves. Hands and feet have no physical contact solver, so sliding or intersections can occur. The hand-held phone follows the right hand. No voice sync or final camera edit has been done. This is a visual review before production.
