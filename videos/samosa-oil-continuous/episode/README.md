# Chintu Bhai aur kaale tel ka raaz

Run Preview-Chintu.cmd in the samosa-oil folder. Keep the terminal open and press Play. Use the arrows to move by shot, the slider to seek and the dropdown to slow playback. The older Preview.cmd belongs to the earlier timeline.

Run Render-Chintu.cmd for local 1080 × 1920, 30 fps H.264 with AAC narration. The export is written to output/samosa-oil-pura-scene.mp4. Rename a prior export before running again. An interrupted encoder leaves a partial file. Move it aside before retrying.

Check-Chintu.cmd tests scene construction, camera and object transforms and in-memory drawing without encoding. Run python episode/verify.py to check the browser controls. These checks need Chrome and Python Playwright. Export also uses FFmpeg on PATH. The browser uses the local Three.js installation, the episode models and textures, and samosa-oil-audio.wav in the parent folder.

## Editing

- timeline.js contains shot starts in seconds, scene keys, captions, camera arc and dolly. The WAV provides the playback clock. Re-time this file when narration changes.
- world.js builds the 3D sets, materials, character poses, scene motion, camera paths and in-world decals. The w keys use wavFrame and b keys use board. Other scenes use extra.
- chintu-v3.js, tailor.js and study.js provide Chintu, clothing and the liquid materials.
- player.js draws captions, the process indicator and the moving creator signature. brand.jpg is a local copy of the supplied square logo. Replace it with the same layout to preserve the crop.
- studio.py serves local files and optionally streams frames to FFmpeg. Preview simplifies reflections, shadows, geometry and some background detail. The video encoder samples the timeline at fixed frame times regardless of preview speed.

This cut keeps the supplied audio as the sole soundtrack. Motion is procedural. Close hand contact, feet, fluid motion and cloth are approximations. Check the action and timing in preview before exporting. The branding can deter a simple reupload but cannot prevent removal.
