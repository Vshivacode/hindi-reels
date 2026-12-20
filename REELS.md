# Local reel studio

Run PowerShell in this folder. Keep the legacy Blender scripts and threejs-studio archive separate from the active videos folder. The previous phone render remains in threejs-studio/v2/episode/output.

## Current episode

    cd videos/phone-gold
    python render.py check
    python render.py render --local --width 720 --fps 30

The offline command reads numbered recordings in voices first, then matching cached speech in work. Keep the 14 speech files. For changed narration, provide new numbered WAV files or explicitly choose --online to request missing lines from Microsoft speech. Rerunning resumes complete verified batches. Use --redo to force fresh frames. Use --software for GPU issues, --clean for no overlays, --no-music to omit music. Outputs go into output with an SRT. The 58 angles are encoded in 30 narration batches. No need to render from the archive.

In this episode script.py holds the spoken script, project.json controls scene and edit timing, direction.js sets lens paths, protected points and titles, cast.js controls performances, workshop.js controls tools and parts, and market.js sets the street. Each cut starts at a fraction of its parent beat. Actor and lip clocks continue while the camera restarts. Safe coordinates use a 720 by 1280 reference and scale with output. Test against actual platform controls before posting. The mathematical check cannot detect visual occlusion or judge realism.

## Creating a different story

    python reels.py new story-name
    cd videos/story-name
    python render.py check

A new project is an empty draft. Its engine is copied once. Later changes to the template will not change existing projects. Use independent original models and animation clips in models, artwork and optional score.wav in assets, and narration in voices/01.wav, voices/02.wav and so on. The engine includes no story assets. Dependencies are Python with numpy and playwright, Chrome, FFmpeg and FFprobe on PATH, and local Three.js. If missing, run npm ci. Edge TTS is optional.

Edit project.json. Add scene entries and models such as `{"file":"actor.glb","position":[0,0,0],"clip":"Walk","yaw":0}`. Optional moves maps beat names to start and end positions. Use direction.js for custom acting, lighting and prop interactions. Each lens is [eye, target, vertical field of view, orbit radians, end distance ratio]. Define ordered beats with scene, captions, optional voice override, headline, cuts and optional protect points in world coordinates. Cuts are [fraction, lens name], beginning at zero. Add your own score and unique content, remove the placeholder narration, then set draft to false. Check and render inside that folder. Creating a folder does not generate a story or assets.

## Live browser preview

Double-click Preview.cmd inside a video folder, or run python preview.py. Keep the console open while reviewing. The server listens only on this computer and stops with Ctrl+C. It requires local narration audio. Restart after changing the script, audio or project settings. Reload the browser after changes to JS.

The browser draws both scenes live with the original edit timing and a local audio mix. Fast mode drops shadows. Choose Shadows at 720p to check the lighting. A slow GPU may skip frames during playback to follow the audio. Pause and use left/right arrow keys to see individual frames. Press Space to play, [ or ] to change shots, and Esc to leave full screen. No frame cache or movie is generated.

### Live preview sync update

Fast 360p and 540p now simplify lighting. Use 720p to review shadows and material detail. Allow a short startup interval for shader warm-up. Playback uses a local Web Audio clock with a three-frame audio lead limit. When visuals stall, the audio may briefly wait. Changing speed also changes pitch. Switching tabs pauses the player. Restart the preview server after timeline changes.
