# 15-second railway pilot

Railway-15s.mp4 is the finished preview. The photo comparison in comparison.jpg uses supplied Video-2625.mp4 only for the reference panels. Neither that footage nor its soundtrack is in the movie. The guide track was for timing only.

Time in seconds | Picture
---|---
0.00 | Locomotive pass
1.33 | Push toward Vikram at the controls
2.80 | Speedometer up to 110
4.30 | Blink and head drop
6.60 | Tracking along coach windows
8.03 | Hand close-up
9.40 | Moving wheel and suspension
11.13 | Pull back to the sleeping driver
12.50 | Push toward the flashing VCD warning

The attached source scenes remain unchanged. The Blender scripts pose and render meshes in memory. For quick iteration the source frames use 288 x 512 or 324 x 576, local optical flow between frames and a 540 x 960 compositing pass. Output is upscaled to 720 x 1280. The dial is drawn procedurally. The motion preview is an illustration and the warning timing is dramatized.

## Rebuild from HindiExplainerStudio

Run the following in PowerShell. Cached frames are reused. If changing a shot, first preserve its old numbered PNGs outside pilot/frames so the renderer generates replacements. The scripts require the original project scenes, Blender, FFmpeg, Python, Pillow, NumPy, OpenCV, SciPy and SoundFile.

    blender -b --factory-startup -t 5 --python-exit-code 1 -P pilot/motion.py -- cab
    blender -b --factory-startup -t 5 --python-exit-code 1 -P pilot/motion.py -- rail
    blender -b --factory-startup -t 3 --python-exit-code 1 -P pilot/props.py -- wheel device
    python pilot/mix.py
    python pilot/edit.py
    python pilot/review.py

The saved voice clips use Hindi Madhur Neural through edge-tts. voice.py contains the narration and needs network access only if regenerating missing speech. mix.py synthesizes the sound effects and backing music. The optional reference comparison in review.py uses the source MP4 from Downloads.
