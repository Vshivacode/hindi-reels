# Phone Gold storyboard
Run from the HindiExplainerStudio directory with Blender and Python on PATH.
The packed MPFB figures and sign textures are in phone_gold/art. To regenerate these manually use python phone_gold/type_hi.py and blender -b -P phone_gold/cast.py -- pintu pintu_ask seth seth_offer with the installed MPFB asset library.
For stills use the following PowerShell commands. Pass individual shot numbers after -- to revise selected shots.

    $env:SIZE=52
    $env:QUALITY=10
    blender -b -t 5 --python-exit-code 1 -P phone_gold/setkit.py -- 1 2 3 4 5 6 7 8 9 10 11 12
    python phone_gold/sheets.py

The layout expects 468 by 832 PNGs. Captions summarize the Hindi script. Camera labels describe proposed motion. The plating thickness and separated metal piles are illustrative. The example reading is independent of the fictional shop offer.
