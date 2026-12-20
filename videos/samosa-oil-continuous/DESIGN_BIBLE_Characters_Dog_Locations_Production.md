# DESIGN BIBLE: "Chintu Bhai aur Samosa ka Kaala Tel"
Companion to MASTER_Second_By_Second_Guide and FINAL_Antigravity_Guide. This file defines HOW EVERYTHING LOOKS and the production rules that are easy to miss. If a design here conflicts with an earlier file, this one wins.

Style target: realistic-stylised 3D, like the reference videos (clean PBR, bright daylight, natural proportions, expressive but not cartoonish faces). Not toy-like, not photoreal. Every object has real-world detail and wear.

---

## 1. Global production standards (what is usually forgotten)

### 1.1 Scale, units, axes
- 1 Three.js unit = 1 metre. Y up. Characters face +Z in their rest pose. Origin at the feet.
- Heights: Raju 1.65 m, Sunil 1.75 m, Imran 1.82 m, Verma 1.72 m, Worker A 1.70 m, Worker B 1.66 m, driver 1.68 m, conductor 1.74 m, children 1.1-1.4 m, Chintu shoulder height 0.52 m, body length 0.85 m.
- Door 2.1 m, counter 0.95 m, bus 11 m long x 2.6 m wide x 3.2 m high, three-wheeler 3.2 m x 1.4 m x 1.7 m, tank 2.2 m diameter x 4 m tall. Wrong scale makes everything look like a toy; check with a 1.7 m reference dummy in every set.

### 1.2 Budgets (so it renders in headless Chrome and does not crash)
- Hero asset: 20k-80k triangles, 2k textures. Characters: 25k-45k triangles each, 2k body + 2k head textures. Background people: 8k-15k, share a texture atlas. Total per frame under 3 M triangles; use instancing for repeated props (bricks, cans, windows), LOD for far crowds, and merge static geometry.
- Texture compression: KTX2 or 2048 JPG; no 4k except the hero bus and the stall front.
- Shadow maps 2048 (4096 only for the main sun).
- Render time budget: under 2 s per frame at 1080x1920 on the target machine; if slower, reduce crowd density first, then shadow resolution.

### 1.3 Rig and animation standards
- Humans: Mixamo/humanoid skeleton naming (Hips, Spine, Spine1, Spine2, Neck, Head, LeftShoulder... fingers). 60+ bones, fingers and eyes included. Face: 52 ARKit-style blendshapes or the existing 9-viseme set plus brows, blink, smile, frown, jaw open, eye look.
- Dog: 28 bones (root, spine x4, neck x2, head, jaw, ears x2 x2 bones, tail x5, four legs x4 bones each), with IK on all four feet.
- Required clip library (build once, reuse): idle breathing variants x3, walk, fast walk, run, turn 90/180, lift (heavy), carry, pour, stir, flip food, wipe forehead, count notes, handshake, point, shrug, laugh, shock freeze, fist-shake, thumbs-up, wave, sit, lean on rail, scratch back, check watch, tap gauge, turn valve wheel, write on clipboard, hold jar to light, hold phone, climb ladder. Dog: sleep, wake, sniff, trot, run, sit, scratch, ear flick, shake body, yawn, stretch, tail wag (3 speeds), head tilt, leg-lift (cartoon), smug glance.
- Blend all clips with 0.15-0.3 s crossfades; add the "life layer" (breathing, blinks, weight shift, eye darts) on top of everything.

### 1.4 Continuity rules (viewers notice)
- The same clothes, stains, props and dog markings in every shot. The same drum, the same van, the same plate.
- Time of day: the hook is at noon; scenes 2 and 9 are at dusk; the factory is a different day and bright. Keep shadows consistent within each scene.
- Raju's gamchha stays on the LEFT shoulder; Chintu's folded ear is the LEFT ear; the red neck cloth is always there.
- Screen direction: the oil travels left to right across the screen (stall to van to plant to bus). The bus drives out left to right.

### 1.5 Language and text
- All painted signs in clear English letters (Hindi words in Roman if desired), large and legible at phone size (at least 4 percent of frame height). Captions in Hinglish with the key word highlighted; chips in English.
- Every sign must be on a real surface (painted, printed, stuck), not floating. Make sure text never mirrors on a back face.

### 1.6 Accuracy and safety of content
- Show the process, not a recipe: no quantities, temperatures, chemical formulas or procedure details. Show goggles, gloves and helmets in the plant.
- Keep the facts in the script only: burnt oil is collected by authorised agencies, filtered, reacted with alcohol and a catalyst chemical, glycerin separates, washed and tested, blended with diesel (B20 means 20 percent biodiesel). Verify any extra number before showing it.
- Do not show real brand logos or real people's faces; invent bus operator and fuel station brands (e.g. "CITY TRANSPORT", "BHARAT-STYLE" generic). The dog gag is cartoon level: no anatomy close-ups, no explicit shots.
- Licences: record each downloaded asset's licence in manifest.json; keep attribution text for CC-BY; do not use any asset whose licence you cannot verify.

---

## 2. CHARACTER DESIGN SHEETS
General face style: slightly stylised realistic, large expressive eyes (iris about 1/3 of the eye width), soft nose, natural skin with subtle subsurface and pores in the normal map, visible eyebrows and lashes, teeth and tongue modelled for talking. Indian skin tones from wheatish to dark brown, with hand-to-face colour continuity. Hair has strands or cards, not a solid cap.

### 2.1 RAJU (vendor, 42)
- Body: short and stout; belly; thick forearms; slightly stooped from standing at the stove. Height 1.65 m.
- Face: round, full cheeks, thick black moustache with a few grey hairs, 2-day stubble, heavy-lidded tired eyes that brighten when he smiles, sweat sheen on the forehead, oil spots on the cheek; small red-orange tilak.
- Hair: thinning on top, side-parted and oiled, black with grey at the temples.
- Skin: warm brown (#9a6238), slightly shiny from heat.
- Outfit: half-sleeve checked shirt, faded blue and white (#6f93b8 / #e8eef4), sleeves rolled, top button open, front untucked, turmeric yellow stains and oil spots near the belly; grey-brown checked lungi (#7a7468) tucked in at the waist with folds, hem above the ankle; white cotton gamchha with a red border on the left shoulder; hawai chappals (blue straps, worn soles); steel kada on the right wrist; black thread at the neck with a small amulet; a cheap digital watch on the left wrist.
- Props: iron jhara (ladle), a steel tongs, a small towel, a steel plate stack.
- Posture and motion: wide stance, shoulders forward, big expressive arm gestures; quick wrist action when frying; he laughs with his whole belly.

### 2.2 SUNIL (friend/customer, 25)
- Body: slim, 1.75 m, relaxed posture, phone-in-hand habit.
- Face: oval, clean-shaven with faint shadow, short fashionable haircut with a fade, bright eyes, an easy grin.
- Skin: medium wheatish (#b8845a).
- Outfit: olive-green graphic T-shirt (#6a7a4a) with a small white print, dark blue jeans (#2c3a52) with a slight fade, white sneakers with dirt marks, a black sling bag across the chest, a smartwatch, a thin silver chain.
- Props: steel plate with a samosa and green chutney, a folded newspaper cone.
- Motion: chatty hands, laughs, then the exaggerated "arre!" freeze.

### 2.3 IMRAN BHAI (oil collector, 30)
- Body: tall and lean, 1.82 m, straight posture.
- Face: long face, sharp nose, neat trimmed beard, calm confident eyes, a kind smile; a white crochet skull cap.
- Skin: light brown (#a8744a).
- Outfit: dark navy work shirt (#243a5e) with sleeves rolled to the elbow and a dust stain; green safety vest (#4aa84a) with reflective stripes and the text "AUTHORISED COLLECTION" on the back; faded black jeans; black sports shoes; ID card on a blue lanyard; blue nitrile gloves tucked in the vest pocket; a leather pouch for cash on the belt.
- Props: a dipstick, a hand scale, a clipboard, a blue 20 L jerrycan, a funnel.
- Motion: professional and quick; scans the lane out of habit; light footed.

### 2.4 MR. VERMA (plant supervisor, 48)
- Body: thin, 1.72 m, slight forward lean; hands often behind the back or holding a tablet.
- Face: narrow, receding grey hair neatly combed, rectangular glasses, clean-shaven, deep smile lines.
- Skin: wheatish (#b07a50).
- Outfit: ironed white full-sleeve shirt (#f2f2f0) with sleeves buttoned, black trousers, black leather shoes, white safety helmet when on the floor, ID card on a red lanyard, a pen in the pocket, a wristwatch.
- Motion: adjusts his glasses with one finger, taps a gauge twice, checks his watch, and proudly holds the jar to the light.

### 2.5 WORKER A and WORKER B
- A: wiry, 1.70 m, 24 years old, round-faced, light stubble, a red gamchha tied under a yellow helmet; grey coverall (#6c737a) with orange reflective stripes, goggles on the forehead, blue gloves, steel-toe boots. Lazy streak: leans on rails, scratches his back.
- B: heavy-set, 1.66 m, 38 years old, thick moustache, white helmet, same coverall in a larger size with a sweat patch on the back, checks everything twice, a pencil behind the ear.

### 2.6 DRIVER and CONDUCTOR
- Driver: 55, round, moustache, thick glasses, khaki uniform shirt (#b8a878) and trousers, a checked cotton towel on the neck, tilak, a steel kada, a small Ganesha keychain.
- Conductor: 28, thin, khaki shirt with a name badge, leather ticket bag across the chest, a ticket machine, a whistle, hangs off the door with one hand, taps the side of the bus twice for "go".

### 2.7 SHEELA (cameo, optional)
- 38, medium build, glass bangles, red bindi, a long braid with a mogra flower, cotton saree in green (#3a8a5a) with a yellow border, pallu tucked at the waist, chopping onions behind the stall, laughs at Chintu.

### 2.8 BACKGROUND CROWD (12+)
Make a variety table; each gets a unique combination of: height (1.1-1.85 m), build, skin tone, hair, outfit, colour, bag/prop, and walking speed.
- School kids in blue and white uniform with red ties, backpacks; an office worker with a tiffin bag and an ID lanyard; an old woman in a white cotton saree with a jute bag; a policeman in khaki with a lathi; a girl in a salwar kameez with a dupatta; a delivery boy with a helmet and a box; a paan-chewing uncle in a safari suit; a cyclist with a milk can; two auto drivers in khaki; a mother with a toddler on her hip; a college student with earphones.
- Behaviours: walking, standing in a queue, talking on the phone, haggling, texting, shooing flies, adjusting a bag strap, glancing at the dog.

### 2.9 Lineup test
All characters in one image: different silhouettes, heights and colours; each is identifiable in black silhouette; faces readable at 150 px high.

---

## 3. CHINTU BHAI: DOG DESIGN
Breed and look: Indian pariah (desi) street dog, medium size, lean but healthy, athletic.
- Proportions: shoulder 52 cm, body length 85 cm, head about 20 percent of the body length; deep chest; a tucked waist; long slender legs; a wedge-shaped head with a moderate stop; a medium muzzle; a black nose.
- Coat: short, dense, sandy-fawn (#c8955a) on the back and sides, a lighter cream (#ead2a8) on the belly and legs, a white chest blaze and four white socks, a darker brown (#8a5a30) saddle shading on the back, black tipping on the ears and muzzle.
- Ears: the RIGHT ear stands up, the LEFT ear is folded at the tip (flop), both with thin hair and pink inner skin.
- Tail: medium length, curled up over the back when he is confident, down when he is wary, a white tip.
- Eyes: amber brown (#6a3a18) with a bright catch-light, expressive brows (the fur patches above the eyes lift and furrow).
- Accessories: a faded red cloth tied around the neck (#b02a22), dust on the paws, a small scar notch on the right ear.
- Fur rendering: layered fur cards or shell fur on the body with a soft rim light; subtle colour variation noise; wet nose specular; a tongue that shows when panting.
- Personality: lazy but sharp, sassy, proud; he always looks straight at the camera when he is smug.
- Behaviours to animate (all required): sleep (rib breathing), wake, ear flick, sniff trail (nose to the ground with a twitch), scratch with the hind leg, yawn, stretch, trot, run, sit, shake whole body, tail wag by emotion, head tilt, play bow, the marking pose (sniff the wheel, circle once, raise a back leg, tail up, smug glance), smug trot-off.
- Marking gag implementation: a pale-yellow stream as a thin tube/sprite with a short life and two splash droplets, off-centre in the frame, with a comic "boing", never a close-up on anatomy.
- Sounds: panting, sniff, paw steps on cobbles, a short bark, a comic squeak.

---

## 4. LOCATION DESIGN SHEETS (layout, objects, textures, mood)

### 4.1 Market corner (stall) layout (top view, metres)
```
 N (back)  [ 3-storey buildings: pink / pista green / sky blue, shops at ground level ]
           [ tea stall ]   [ SHRINE ]   [ vegetable cart ]      street goes left-right
 stall -->  [RAJU SAMOSA CENTER cart 2.4 x 1.2]   bench   dog sack
 cobbled square 14 x 10 m with a puddle, a lamp post, a banyan tree on the right
 S (camera side)  parked scooters, an auto-rickshaw, a cow near the tree
```
- Ground: grey-brown cobblestones with moss in the gaps, oil stains near the stall, a puddle with reflection, scattered newspaper and a banana peel.
- Buildings: 3-4 storeys; plaster in pink (#e8a0a8), pista green (#9ac8a0), sky blue (#88b8d8), peeling with brick showing; balconies with railings and hanging clothes; AC units; tangled wires; a transformer on a pole; a water tank on the roof; hand-painted shop signs ("SHARMA PAAN CORNER", "NEW STAR TAILORS", "CHAI-SUTTA", "MOBILE REPAIR").
- The stall: blue-painted wooden cart (#2a5a9a) with chipped paint and rust, tin roof, a hanging banner "RAJU SAMOSA CENTER" in red and yellow lettering with "@pura_scene" in small white paint at the lower right, a yellow bulb; glass display case (triangular stacks of samosas, kachori, jalebi on newspaper); clay-and-brick chulha with the big black kadhai (hammered texture, soot rings) and a red LPG cylinder; steel containers, thalis, ladles on nails; chutney bowls; a cash tin; a transistor radio; a Ganesha photo with a garland and incense; a stool; a jute sack bed for Chintu under the bench; a rusty drum with a funnel.
- Mood: warm, busy, noisy; at noon bright and saturated, at dusk a golden-orange glow with long shadows and bulbs on.
- Background life: a vegetable seller weighing, a customer haggling, kids with ice cream, a cyclist, a cow chewing, pigeons on a wire, a paan stall radio.

### 4.2 Collection gali and van route
- A narrow lane 3.5 m wide with high walls in faded yellow and teal, a drain, hanging laundry, a cat on a wall, painted house numbers, wall posters, a temple bell sound in the background; then a main road with an auto-rickshaw, a school bus, a cow in the middle, a traffic signal, a flyover.
- The three-wheeler: white with a yellow roof (#f0d040), dents, rust patches, a board "AUTHORISED OIL COLLECTION" and a phone number placeholder, marigold on the mirror, a lemon-and-chilli charm, a "HORN OK PLEASE" back panel.

### 4.3 Biodiesel plant layout (top view)
```
 gate -> [ reception: tilt platform + strainer ] -> [ filter unit ] -> [ heated tank ] -> [ REACTOR ] -> [ settling tank ] -> [ wash tank ] -> [ product tank ]
 lab bench in the corner; forklift and pallets; chemical store behind a yellow cage; control room with a window; wall clock; safety posters
```
- Building: tin shed 30 x 15 m, steel trusses, translucent skylight strips, white-painted walls to 2 m with grey above, a light grey epoxy floor with yellow walkway lines and some oil stains, an eyewash station, fire extinguishers, a bulletin board.
- Equipment colours: stainless steel (#b8c0c8) tanks with white insulation and blue bands (#2a6ab0); pipes colour-coded (oil: brown, methanol: red, water: blue, fuel: yellow); safety-yellow rails and ladders; red valve wheels.
- The reactor: a taller stainless vessel with a round inspection window showing swirling amber liquid, a motor and gearbox on top, a dosing pump and two labelled drums beside it ("METHANOL", "CATALYST" with hazard diamond stickers), a control panel with switches, a temperature and timer display (numbers without specifics, like "TIME 03:00:00" only).
- Settling tank: a long vertical glass sight tube beside it showing two layers (dark bottom, golden top), a drain valve with a red wheel and a small drip pot.
- Product tank: a stainless tank with a label "BIODIESEL B100" and a sight tube of golden fuel.
- Lab: a wooden bench with beakers, test tubes, a pH strip card, a notebook with ticks, a digital balance, a microscope.
- Mood: bright, clean, cool blue-white with warm accents; steam and light shafts.

### 4.4 Depot and highway
- A depot yard 40 x 25 m with painted bays, a fuel pump island with a canopy, a sign "BLEND B20", a sand bucket, a flag, an air pump, a small office with a tea stall, trees around, a billboard on the highway.
- The bus: red (#b4262c) lower body and cream (#efe2c0) upper, with a thin yellow stripe, route number "27", destination "CITY CENTRE", panel seams, rivets, dents, mud splash, mirror arms, a Ganesha idol with a marigold garland on the dashboard, interior seats in teal with yellow handrails (like the reference).
- The truck: an Indian-style decorated truck, orange and blue body, painted art on the cabin ("HORN OK PLEASE", flowers), a garland on the bonnet, a tarp on the load.
- Highway: a flyover, a divider with painted kerb stripes, palm trees, billboards, an autorickshaw, a scooter family of three, cows on the median, golden dusk.

---

## 5. Background object kit (build once, reuse everywhere)
Street: lamp posts, electric poles with wires, transformer, garbage bin, drain cover, pothole, speed breaker, kerb stones, bollards, signboards, hoardings, political posters, wall paintings, shrine with a red cloth and diyas, tea stall with a kettle and glasses, vegetable cart with piles of produce, plastic chairs, scooters, bicycles, handcarts, auto-rickshaws, pigeons, a cow, a cat, crows.
Stall: a plate stack, jhara, tongs, chutney bowls, a radio, a cash tin, an LPG cylinder, a drum, a funnel, newspaper cones, a bulb, steel containers, a broom, a water jug.
Plant: pallets, a forklift, drums, jerrycans, hoses, valve wheels, flanges, pipe supports, a ladder, a control panel, a clock, extinguishers, safety posters, a first-aid box, an eyewash, a notice board, lab glassware, a balance.
Depot: a pump with a hose, cones, barriers, a tyre stack, a tea stall, a bench, a waiting shed, a timetable board, a tricolour.
Decals and textures: grime, soot, rust, oil stains, peeling paint, chalk marks, stickers, tape, hand-painted text, wear on edges, water streaks, dust, bird droppings.

---

## 6. VFX and shader kit (design intent)
- Oil: transmissive dark liquid with high gloss, thick viscosity (slow stream with strings), a rainbow film at edges, bubbles with specular highlights; colour ramp black to amber to gold; sparkle particles in the final fuel.
- Steam and smoke: soft billboards with a noise-driven dissipation, lit orange by the flame.
- Flame: 3 layered flame cards with a flicker shader and a point light flicker at 8-20 Hz.
- Molecules: instanced spheres and capsules with emissive colours; chains made of bead segments that snap apart with a small shockwave ring and sparkles.
- Heat shimmer: a screen-space distortion plane above the kadhai and the exhaust.
- Water drops, dust, light shafts (volumetric cones), lens flares, speed lines, screen shake, motion blur.
- Cartoon marking stream: a thin tube with a pale-yellow emissive material, 0.4 s lifetime, two droplet particles, a comic puff; keep it brief.

---

## 7. Sound assets and mix
Ambience loops: market (voices, radio, horns, pressure cooker whistle), gali (distant temple bell, scooters), plant (hum, pumps, clangs), depot (diesel engines, announcements), highway (traffic). SFX: sizzle, bubble, pour, glug, drip, valve squeak, gauge click, pump clunk, bus horn, engine start and idle, bark, sniff, record-scratch, whoosh, tick, bass hit, chime, riser, laughter bed, notes rustle, gate clang. Music: original groove with tabla and light synth; duck 8 dB under VO. VO: record separately in Hindi, 0:00-0:58, and use its RMS to drive lip movement for the visible speaker only.

---

## 8. Review gates and a "definition of done"
Gate A assets and turntables; B characters and dog (lineup, rig tests, expressions sheet: neutral, happy, angry, shocked, sad, smug); C sets (one wide per location, bright and dense, with a 1.7 m dummy for scale); D contact sheet (one frame per 2 s, plus a luminance and framing report); E 10 s sample (acting, camera, FX, sound); F final.
Done means: (1) all assets pass the turntable review, none is a primitive, (2) no banned models used, (3) every shot passes the framing check, (4) mean brightness 30-50 percent, (5) no pop-in or flicker, no clipping hands, no feet sliding, (6) every sign is readable and spelled correctly, (7) captions, chips and the progress strip stay inside the safe area, (8) the file is under 30 MB for sharing and plays on a phone, (9) continuity checklist passed, (10) a licence list exists for every external asset.

## 9. Common failure modes to avoid
Primitive hero objects; reused character models; dark scenes; tight crops with no establishing shots; floating text; statues; the same camera move in every shot; a bare background with a few props; crowds that move in sync; liquids that look like painted cylinders; scale mismatches; a bus without a driver or passengers; Chintu appearing only in the final shot; too many captions on screen; the end with a long outro.
