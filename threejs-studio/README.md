# Sarrafa Bazaar | Three.js V1

Double-click Open Bazaar.cmd in this folder. The local server binds only to 127.0.0.1. Leave the console open while using the scene. Close it to stop the server. Open sheets/index.html directly to review stills without a server.

The five preset buttons move between views of one street. Drag to orbit, right-drag to pan and scroll to zoom. The customer swaps between two fixed poses for the reverse angle. The two characters are baked meshes without active skeletons. The preview is a set and lighting study. It does not animate or export video.

## Rebuild

- npm ci restores Three.js from package-lock.json. All assets and libraries for the preview are already local.
- scene.js creates the environment, lights, props and camera views directly in Three.js. The GLBs are exports from the existing V4 MPFB cast. To rebuild them from this directory run blender -b --factory-startup -P export.py. Keep the sibling phone_gold/v4 project in place for rebuilding. The runtime uses no Blender process.
- Python capture.py uses Playwright and installed Chrome with software WebGL to capture 720 by 1280 PNGs. Use python capture.py 4 for just the street view. Software captures are slower than a hardware-accelerated browser. These stills are not a playback performance test.
- python refs.py samples the user's two local clips through OpenCV only for review. python sheets.py lays out the stills and references with Pillow. The reference frames do not appear in the Three.js scene.
- The prior V4 renders have 468 by 832 pixels. Each comparison column is 432 by 768 pixels. The viewpoint, materials, poses, lighting and geometry differ across versions, so the boards cannot isolate renderer quality.

## Sources

The six texture sets and the sunset illumination map are Poly Haven CC0 assets. See https://polyhaven.com/license and the individual source pages below.

https://polyhaven.com/a/blue_plaster_weathered
https://polyhaven.com/a/clay_plaster
https://polyhaven.com/a/brick_wall_001
https://polyhaven.com/a/cobblestone_floor_03
https://polyhaven.com/a/oak_wood_planks
https://polyhaven.com/a/red_plaster_weathered
https://polyhaven.com/a/venice_sunset

The original character assets, poses, traditional clothing and unbranded phone are from the local V4 MPFB and Python project. older.png and young.png are the associated MPFB skin textures. Reference clips 61651 and 62708 are user-provided, used only for private side-by-side review.
