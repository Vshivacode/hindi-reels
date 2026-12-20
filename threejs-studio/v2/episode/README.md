# Phone Gold | Full Hindi episode

Open PowerShell and run from this folder. Keep the parent V2 folder, its assets and the V1 node_modules junction in place. Blender is not needed for rendering. The local worker and workshop GLBs have already been built.

    Set-Location "$HOME\HindiExplainerStudio\threejs-studio\v2\episode"
    python render.py check
    python render.py render --online --width 720 --fps 30

The check command exercises both sets, 30 camera tracks, joint matrices, caption timing, the audio scheduler and encoder availability. It never calls the speech service, creates a WebGL renderer or writes a frame. Run python tests.py for the separate offline unit checks.

## Voices and privacy

The render command with --online sends narration text to the Microsoft Edge speech service via edge-tts. Internet is required on first use. Locally cached lines are reused. The narrator uses Swara, with different rates and pitches of Madhur for the two male characters. Personal recordings take priority in either mode.

For fully local speech, record one line per file following voices/lines.txt. Place 01.wav through 14.wav in voices, or use the corresponding MP3 or M4A files. Use clean speech with little silence and no background music. Then run

    python render.py render --local --width 720 --fps 30

If the speech service fails, rerun the online command or supply the missing lines locally. No other step requires a remote service. No generative visual models are used.

## Render options

- For a lower-cost full pass use python render.py render --online --width 360 --fps 24
- For full HD vertical output use python render.py render --online --width 1080 --fps 30
- --software forces SwiftShader if the hardware GPU fails. Expect slower rendering.
- --clean removes dialogue subtitles from the picture. The price and story callouts remain. An SRT is saved in both modes.
- --no-music keeps dialogue, atmosphere and spot effects.
- --redo recomputes completed shots for this configuration.

Output is an H.264 MP4 with AAC audio and a sibling SRT in output. Subtitles are already visible by default, so disable external subtitles in the player if they appear twice. The program does not overwrite an existing completed film. Width is the short edge of a 9:16 frame. 24 and 30 fps are supported.

Press Ctrl+C to interrupt. Repeat the same render command to resume at the unfinished shot. Verified clips in work are reused and incomplete clips are rebuilt. Changing the script, voice timing, generated scene files, size or caption setting can invalidate the cache. Keep Chrome and FFmpeg installed. Allow space for the intermediate clips as well as the finished file. No PNG sequences are written.

## Edit map

- script.py holds the 14 spoken lines. Vertical bars mark shot boundaries and slashes mark caption changes. PRONOUNCE affects speech only.
- audio.py synthesises or reads speech and uses its duration and quiet gaps to place cuts. It generates a percussion and plucked-tone bed, foley and SRT timing. Speech amplitude drives the mouth movements. This is approximate, not phoneme-level sync.
- market.js and cast.js are independent copies adapted from Three.js V2. adapt.py rebuilds them from V2 and will replace edits in those two files.
- workshop.js animates the two worker rigs, hand tools, device components, chips, metal samples and beam balance. assets.py rebuilds the GLBs from the existing Blender modelling utilities if the assets need changes.
- film.js controls each camera and the Hindi caption overlays. browser.py serves the local V2 tree on loopback only for the duration of the command. render.py schedules each frame by its index and streams it straight to FFmpeg.

## Story choices

The worn handset is unbranded. The worker uses a timber bench and brass balance. The connector highlight is explanatory. The industrial recovery stage is a narrated cut between sorted board fragments and recovered samples. The trays illustrate metal types, not a yield from one phone. The 36 phones in the illustrative rack represent several dozen devices. The offer of ₹150 is dialogue, not a market valuation.

No final footage was rendered during implementation. Framing, hand contact, voice pronunciation, subtitle placement and final encoding still need review after the first render.
