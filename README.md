# Hindi Explainer Studio

This is the working copy on the laptop. Keep using this directory for future changes. Open index.html for the offline gallery. Click any sheet for the full image. The current pass is Version 6. The previous folder holds Version 5 stills and refs holds the original comparison frames. No ZIP is needed.

## Editing

- renders contains four .blend scenes and the matching 720 x 1280 PNGs. Open the .blend files in Blender. Numpad 0 shows the shot camera and F12 renders a still.
- sheets contains character and railway comparisons, face and hand details, and the previous versus current overview.
- actor.py builds the MPFB characters, expressions, grip, costumes, props and posed hands. grooming.py adds hair curves and eye adjustments.
- studio.py builds the camera-specific sets and lighting. landscape.py makes balconies, facades, tree crowns, branches and palms.
- sheets.py creates the review images. verify.py checks the files and links. work contains temporary logs and previews.

## Rebuild in PowerShell

    ./build.ps1

Run this in the project folder. It overwrites generated stills, Blender scenes and sheets. Keep your own Blender edits under distinct filenames. The cast renders first because the platform appends the characters as passengers. To rebuild just the comparisons run python sheets.py followed by python verify.py. The scripts do not create video or archives.

For a single shot use a new PowerShell process in this folder.

    blender -b -t 5 --python-exit-code 1 -P actor.py -- aarav 80 20 save

Change aarav to vikram for the driver. Use the environment variables shown in build.ps1 for studio.py. Rendering uses Blender Cycles.

## Local dependencies and sources

Tested with Blender 5.2.3 LTS and the enabled MPFB 2.0.18 extension in blender_org, the existing MakeHuman library, Python 3.12, Pillow and Segoe UI. Assets include the base mesh, expression units, teeth_base, high-poly brown eyes, eyebrow008, eyelashes01, short01, skin materials, male_casualsuit03 and 06, and MoustacheViking by Rehman Polanski. Rebuilding requires the MPFB library on this machine. The review layout uses Video-14075.mp4 at 0 and 32.7 seconds and Video-2625.mp4 at 32.5 and 0 seconds. Movie pixels are used only in the comparisons.

These are posed studies. Check hand contact, parenting of props and garment deformation before animation. The folder is outside OneDrive. Changes here are local.
