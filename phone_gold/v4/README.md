# सर्राफ़ा बाज़ार  /  V4

The episode takes place in a fictional North Indian market that retains traditional craft practices. The damaged unbranded phone is contemporary. The scenes are not a reconstruction of a particular historical period.

## Build the stills
Run in PowerShell from HindiExplainerStudio. The current MPFB character sources are packed in v4/art. For an optional asset rebuild use v4/cast.py with the installed MPFB library and the roles pintu pintu_ask seth seth_offer tech. The garment overlays are constructed at scene creation time.

    python phone_gold/v4/type_hi.py
    python phone_gold/v4/labels.py
    $env:SIZE='52'
    $env:QUALITY='9'
    $env:PROOF='1'
    $env:SAVE_SCENE='1'
    blender -b -t 5 --python-exit-code 1 -P phone_gold/v4/setkit.py -- 1 2 3 4 5 6 7 8 9 10 11 12
    python phone_gold/v4/sheets.py

Render one Blender process at a time to limit peak memory. Use selected shot numbers after -- for individual revisions. Each still is 468 by 832. PROOF generates camera samples at frames 1 and 49. The principal still for shot 4 is frame 24. SAVE_SCENE preserves the workshop for editing in work/shot4.blend.

## Design and continuity

- dress.py fits the woven shoulder cloth to the posed mesh and builds the folded head cloth and dhoti. Clothes use warm off-white, madder red and ochre.
- bazaar.py creates the timber shopfront, jewellery counter, garlands, bells, tiled roof, brass pots and rangoli.
- desi.py and workshop.py create a timber workshop with hand wheels, small hammers, hand tools, glazed clay pots, trays, labelled samples and a beam balance.
- The camera stays within the shop or workshop, even during the connector close-up. The hand wheel is a background prop. The scale illustrates the quantity without claiming a precise reading.
- Shots 8 and 9 cut from sorting to finished samples. The industrial recovery stage remains off screen. The material in the dishes represents categories, not recovery from a single phone.
- These are storyboard poses and camera keyframes. Hand and tool action, the cloth simulation, performance and audio timing await the animation stage.
