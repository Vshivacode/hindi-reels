# Phone Gold V3

Run from HindiExplainerStudio using one Blender process at a time. The included MPFB figures and shop signs are already prepared.

    $env:SIZE='52'
    $env:QUALITY='9'
    $env:PROOF='1'
    blender -b -t 5 --python-exit-code 1 -P phone_gold/v3/setkit.py -- 1 2 3 4 5 6 7 8 9 10 11 12
    python phone_gold/v3/sheets.py

For a single scene, pass just the shot number after --. Set $env:SAVE_SCENE='1' to save editable files. The included work/shot4.blend has camera keyframes at 1, 24 and 49. Use camera view and scrub. The technician holds a storyboard pose. The production pass still needs hand constraints, tool rotation, board movement, face acting, voice timing and rendering.

## Observations from local sampling
Nine sampled frames per reference, including 0, 0.7, 1.5 and 3 seconds plus five points across the remainder. These observations describe selected images. They do not identify the original software.

* 11342, first three seconds. Dust, discarded tires, a brick wall and hard shadows establish the yard while parts arrive. Factory shots later in this clip also use isolated explanatory views. For this project, keep a physical bench visible.
* 14616, 0 to 3 seconds. Moving from a close tetrapod to the curving seafront makes scale legible. Foam, wet surfaces and background apartment blocks carry much of the effect.
* 62708, about 21 to 35 seconds. The masonry, carved edges, opening and people convey the building's scale. A close observation can lead back to a wider view of the same location.
* 61651, 0 to 3 seconds. A low view retains ceiling fan and furniture cues, then shifts to the floor. Later crowd and street shots layer people, trees and architecture.

## Code findings
V2 recovery.scene set parts on a grid. V2 factory.shop was a tight backdrop scaled around a miniature conveyor. V2 motion.rig applied a camera arc per shot without binding the camera to the hands. V2 setkit.mat used a narrow palette of uniform surfaces. Greater sample counts alone reduce noise without fixing those design choices.

V3 workshop.room and benchroom rebuild the same metre-scale layout in every process view. workshop.person loads the technician, varies the arm pose and assigns gloves. The camera moves between subject distances and the probe marks the same contact in shots 5 and 6. The overhead view returns to the work surface. Frames 8 and 9 cut from sorting fragments to inspecting industrial recovery samples. The conversion itself is off screen. The metal samples show categories, not quantities from one phone. The scale reading is illustrative and the shop's offer is fictional.

## Next environment changes
The character's hair and sleeve cuffs, the smooth edges on the bins, repetitive windows and broad uniform lighting still read as synthetic. For further realism, model seams, deformed corners, tool-specific wear and reflections. Add a street beyond the windows and use a directional sun with a skylight. Stage the industrial conversion in a separate supervised facility with a worker observing the enclosed process. Keep all characters and props in 3D.
