# FINAL GUIDE: "Chintu Bhai aur Samosa ka Kaala Tel" (used cooking oil to biodiesel)
This single file replaces all earlier briefs for this video. Give it to Antigravity as the only brief.
Format: 58 s, 9:16, 30 fps, render 1080x1920. Hindi voiceover (recorded separately), English on-screen captions and signs.
Stack: Three.js + Blender (GLB assets) + the existing project structure (cast.js, dog.js, market.js, workshop.js, details.js, direction.js, film.js, audio.py).

---

## 0. Why the last attempt failed (do not repeat)
1. Hero objects (van, tanks, bus) were boxes and cylinders.
2. Old phone-gold character models were reused.
3. Every shot was a tight crop: no place, no environment, cropped faces.
4. Scenes were dark, with black voids behind subjects.
5. Nothing was reviewed before the full render.
The five rules in section 2 exist to stop each of these.

---

## 1. The story and the script

Star of the video: CHINTU BHAI, the street dog. The hook and the ending both belong to him.

### Voiceover (Hindi) with timing and the English caption shown on screen
| Time | Hindi voiceover | English caption |
|---|---|---|
| 0:00-0:06 | दोस्त की प्लेट से गरमा-गरम समोसा नीचे गिर गया... पर चिंटू भाई ने उसे सूँघा, और सीधा दुकानदार के ठेले पर ही मार्किंग लगा दी! | "Chintu bhai just marked the cart!" |
| 0:06-0:12 | पर उससे भी अजीब बात शाम को हुई, जब एक आदमी आया, और इसी जले हुए काले तेल के बदले दुकानदार को पैसे देकर इसे ले गया! | "Evening: a man PAYS for the burnt oil" |
| 0:12-0:19 | ऑथराइज़्ड एजेंसियाँ इस तेल को एक ख़ास फ़ैक्ट्री ले जाती हैं, जहाँ पहले छानकर जले टुकड़े और पानी अलग होता है। | "Step 1: Filter burnt bits and water" |
| 0:19-0:27 | फिर रिएक्टर टैंक में ख़ास केमिकल और अल्कोहल मिलाकर इसके भारी मॉलिक्यूल्स तोड़े जाते हैं। | "Step 2: Reactor breaks the heavy molecules" |
| 0:27-0:36 | कुछ घंटों में भारी ग्लिसरीन नीचे बैठकर निकाल दिया जाता है... और ऊपर बच जाता है एकदम साफ़, चमकता हुआ गोल्डन लिक्विड! | "Step 3: Glycerin settles. Golden fuel on top!" |
| 0:36-0:44 | वॉश और टेस्ट के बाद इसे नॉर्मल डीज़ल में मिलाया जाता है। अब ये बन चुका है बायोडीज़ल, जो बड़ी बस और ट्रक चलाने के काम आ सकता है! | "Step 4: Wash, test, blend with diesel = Biodiesel" |
| 0:44-0:50 | (bus and truck beat, no new words; the voiceover line above finishes over the visuals) | "Big buses and trucks can run on it" |
| 0:50-0:58 | तो चिंटू भाई ने सही किया या ग़लत? कमेंट में बताओ, ये वीडियो रोज़ समोसे खाने वाले दोस्तों को शेयर करो, और फॉलो करो! | "Chintu: Sahi or Galat? Comment! Share. Follow." |

Open loop: "something weirder happened in the evening" is planted at 0:06 and paid off by the buyer scene, the factory chain and the bus.
Facts to keep accurate (visual only, no how-to quantities): filter solids and water, mix with alcohol and a catalyst chemical, heavy glycerin settles at the bottom, clean fuel on top, wash and test, blend with ordinary diesel. The script says "agencies authorised" so show an ID or authorisation board on the collection van. India's FSSAI RUCO programme can be a small sign; verify before showing.

---

## 2. The five rules
R1. No primitive as a hero object. Anything on screen for more than a second is a modelled asset with many parts, bevels, textures, decals and wear. A box or cylinder is allowed only as a small sub-part.
R2. New characters. Do not load seth.glb, pintu.glb, pintu_ask.glb, vendor.glb, worker4.glb or worker8.glb for any named character. Build the cast in section 4.
R3. Assets first, scenes second. No scene code until every asset has passed a turntable review (section 3).
R4. Wide, then medium, then close. Every location opens with a wide establishing shot. Never two close-ups in a row. Never crop a face or the hands doing the action. Headroom 8 percent, safe area from project.json.
R5. Bright, dense, alive. Mean frame brightness 25-55 percent. At least 40 visible props per set and 8 moving background people or animals in street sets. Nothing is ever a still statue (section 7).

---

## 3. Pipeline with approval gates (Antigravity must stop and show images at each gate)
Gate A: assets/manifest.json plus a turntable sheet (6 views per asset). I approve.
Gate B: character lineup sheet plus rig tests (walk, run, lift, point, laugh, shock). I approve.
Gate C: set screenshots (one wide per location, bright, dense). I approve.
Gate D: contact sheet, one mid-frame per shot, plus a framing report. I approve.
Gate E: 10-second sample of three shots with acting, camera, effects and sound. I approve.
Gate F: final render and the motion audit.

Asset sources (each listed in the manifest with licence and part count): modelled in Blender via headless bpy scripts (preferred for Indian-specific items), CC0 libraries re-skinned for India (Poly Haven, Quaternius, Kenney; check licences), image-to-3D outputs cleaned in Blender, Mixamo for rigs and animation, procedural Three.js only for liquids, particles, the dog fur and small details.
Blender script recipe per asset: reference proportions, base shape, bevel modifier, array modifier for rivets and windows, boolean cut-outs, solidify for panels, PBR materials with image textures, decals (stickers, labels, hand-painted text), wear and dirt maps, export GLB. Turntable render must be recognisable at 128 px and must not look like a plain solid shape.

Automated checks in the render script: fail if a hero asset has fewer than 15 meshes or 500 triangles; fail if a forbidden GLB is used; flag shots with brightness under 20 percent or over 70 percent, or with very low edge density; flag any head/hand point outside the safe area; always save review/contact_sheet.jpg and review/assets_sheet.jpg.

---

## 4. Characters (all new; MakeHuman CC0 or Mixamo base plus custom clothing meshes bound to the skeleton)
1. CHINTU BHAI (dog, hero). Indian pariah, sandy-brown coat, white chest and paws, one ear folded, one up, thin but fit, curly tail, faded red cloth at the neck. Build on dog.js but upgrade: fur cards, muzzle and nose shape, eye shine, pads and claws, scruffy tail. Behaviours: sleep, sniff trail, ear flick, scratch, sit, trot, tail-wag by mood, head tilt at camera, the "marking" pose (sniff the wheel, circle once, raise a back leg, smug glance), and a smug trot-off. Marking is cartoon-level: a short pale stream sprite and a few droplets, no close-up of anatomy.
2. RAJU, samosa vendor, 42, stout, round face, thick moustache, oily side parting, tilak, black neck thread, steel kada. Faded blue-white checked half-sleeve shirt with turmeric stains, grey checked lungi with folds, white gamchha on the left shoulder, hawai chappals. Signature: wipes his forehead with the gamchha, flicks batter to test oil, shouts "garam samosa!", licks his thumb to count notes, reacts to the dog with a fake-angry wave.
3. SUNIL, the friend/customer, 25, slim, jeans, graphic T-shirt, backpack, sling bag, sneakers, a steel plate with a samosa and green chutney. Signature: talks while eating, drops the samosa with a horrified "arre!" face.
4. IMRAN BHAI, authorised oil collector, 30, tall and lean, short beard, white crochet cap, dark-blue work shirt with rolled sleeves, green vest "AUTHORISED COLLECTION AGENCY", jeans, shoes, ID lanyard, gloves. Signature: checks the oil with a stick and a test strip, weighs with a hand scale, pays notes from a pouch, smiles.
5. PLANT SUPERVISOR MR. VERMA, 48, thin, glasses, grey hair, ironed white shirt, black trousers, ID card, tablet. Signature: adjusts glasses, taps gauges twice, checks his watch.
6. PLANT WORKERS (two different bodies): A young, wiry, red gamchha under a yellow helmet; B heavy-set, white helmet, moustache. Grey coveralls with reflective stripes, goggles, blue gloves, safety boots. Signature: A leans on a rail and scratches his back, B double-checks every valve; they exchange glances.
7. BUS DRIVER (55, round, moustache, khaki uniform, checked towel, tilak) and CONDUCTOR (28, thin, khaki, ticket bag, whistle).
8. SHEELA (Raju's wife) optional cameo: green cotton saree, bangles, bindi, braid, chops onions in the back.
9. BACKGROUND (12+ unique people): school kids with backpacks, an office worker with a tiffin, an elderly woman with a jute bag, a policeman, a cyclist with a milk can, a girl in a salwar suit, a delivery boy, a paan-chewing uncle, two auto drivers.
Lineup check: no two share a silhouette; readable at phone size.

---

## 5. Sets and assets (minimum detail)

### 5.1 Samosa stall at a busy market corner (hero set)
Cart: blue-painted wooden cart with chipped planks, tin roof with rust, hanging yellow bulb with a shade, hand-painted banner "RAJU SAMOSA CENTER" with a small "@pura_scene" painted on the lower edge as the only branding in the video; glass display case with stacked samosas, kachori and jalebi on newspaper; brick-and-clay chulha with a black hammered-metal kadhai (two handles, oil surface with bubbles and shimmer), red gas cylinder and hose, jhara ladles, steel thalis, containers, chutney bowls (green and tamarind), newspaper cones, a cash tin, a transistor radio, a Ganesha picture with a garland and incense smoke, a stool, a jute sack bed for Chintu. A visible oil drum with a funnel for the used oil.
Street: peeling pastel buildings with balconies, AC units, wires and a transformer pole, hand-painted shop signs in English letters, a roadside shrine, auto-rickshaws, scooters, a vegetable cart, a tea stall, a cow, potholes with puddles, garlands, posters, laundry. Time of day: lunch-time sun for the hook, a golden-orange dusk for the evening beat.

### 5.2 Collection van (three-wheeler cargo)
Curved cabin, single headlight, handlebar steering, small windscreen and wiper, open cargo box with rails, rear step, horn text decal, lemon-chilli charm, marigold on the mirror, spare tyre, dents, rust, dirt; a board "AUTHORISED OIL COLLECTION" and a number plate; blue jerrycans and a drum tied with rope.

### 5.3 Biodiesel plant (shed)
Corrugated roof with steel trusses, roof lights, yellow floor lines, oil stains, safety posters (English), wall clock, eyewash station, pallets.
Equipment (each detailed): receiving tank with a mesh strainer and a tilting platform; filter unit with a pressure gauge and hand wheel; heated tank (stainless, rivets, dished top and bottom, manhole, ladder with a cage, sight glass, thermometer, insulation with straps, paddle motor); REACTOR TANK with an inspection window and a glass viewing port showing swirling liquid, chemical dosing drums labelled "METHANOL" and "CATALYST" with hazard stickers, a dosing pump; settling tank with a sight tube showing two layers; a drain valve with a red wheel and a small pot collecting dark glycerin; wash tank with bubbles; a lab bench with beakers, test tubes, a pH strip, a notebook and a microscope; a finished-product tank with a sight tube of golden liquid and a label "BIODIESEL B100". Pipes colour-coded with flow arrows, flanges and bolts, valves, supports, steam puffs, gauge needles that move.

### 5.4 Depot and fuel pump
State-transport style bus (red and cream) with at least 40 parts: body shell from a side-profile extrusion; windscreen with wipers; framed side windows with sliding-pane lines; door with a hand rail; grille slats; two round headlights plus indicators; dented bumper; number plate; destination board "CITY CENTRE"; roof rail; rear ladder; tail lights; side mirrors on arms; wheel arches; six wheels with tread, hubcaps and lug nuts; panel seams, rivet lines, mud splashes, stickers; a Ganesha idol and garland visible inside; seats. A truck (Indian-style, painted with "HORN OK PLEASE" art, flower garland, a decorated cabin) beside it. Fuel pump with a hose, nozzle, digit display, a sign "BLEND B20", a sand bucket, a flag.

---

## 6. Shot list (every shot has a moving camera, handheld noise, foreground parallax object and at least three effects)
1. 0:00-0:02 WIDE: market corner lunch rush, Sunil (the friend) walks up to the stall with a plate; the camera tracks sideways past a hanging bulb; Chintu sleeps under the bench; steam and chatter. Samosa smell lines.
2. 0:02-0:04 MEDIUM: Sunil bites, talks, and the samosa slips off the plate. Slow motion falls; the camera dips to the ground.
3. 0:04-0:06 CLOSE-MEDIUM: Chintu wakes, sniffs the samosa (nose twitch, ears up), looks at it, then at the cart. Cut to a low angle: he circles the cart wheel, raises a back leg, a tiny pale stream and droplets, he glances smugly at the camera. Raju in the background: eyes wide, jhara raised. Caption "Chintu bhai just marked the cart!" Sound: a comic record-scratch plus a sizzle.
4. 0:06-0:09 WIDE: time-lapse of the sun setting over the stall, lamps turning on, crowd thinning; Raju pours burnt black oil into the drum. Caption "Evening: a man PAYS for the burnt oil".
5. 0:09-0:12 MEDIUM: the collection van arrives; Imran checks the oil, weighs it, counts and hands the notes; Raju surprised and happy; Chintu watches, tail wagging.
6. 0:12-0:15 WIDE TRACKING: van and city traffic, cow blocking the road, a horn; arrival at the factory gate with a board.
7. 0:15-0:19 WIDE then CLOSE: plant interior establishing, then oil poured through the mesh; burnt bits and a water layer separate; camera follows the oil as it flows through the filter.
8. 0:19-0:27 MEDIUM then MACRO: the oil goes into the reactor; Worker A opens the dosing valve, the chemical drums are shown; a transparent port shows swirling liquid; then a MACRO animation of long, heavy molecule chains breaking into smaller pieces (colourful, simple, readable) with a "breaking" crack effect; camera orbits the tank.
9. 0:27-0:31 MEDIUM: wall clock time-lapse ("a few hours"), the sight tube shows the liquid separating: dark glycerin sinks to the bottom, golden layer on top.
10. 0:31-0:36 MEDIUM then CLOSE: the worker opens the drain valve; thick dark glycerin drips into a pot; a close-up of the golden fuel with a light flare; the supervisor holds a jar to the light.
11. 0:36-0:40 MEDIUM: wash tank bubbles; lab test (test strip, notebook tick, thumbs-up).
12. 0:40-0:44 WIDE: tanker truck blends the golden fuel with diesel; the pump display reads "BLEND B20"; a label "BIODIESEL" appears.
13. 0:44-0:50 WIDE TRACKING: the bus and the truck fill up and drive away through the city at dusk; speed lines; passengers wave; the camera whips past.
14. 0:50-0:58 WIDE then MEDIUM: the bus pulls up near Raju's stall; Raju and Sunil wave; Chintu trots up, sniffs the bus front tyre, and marks it; the driver honks; Chintu trots off, smug. Freeze on Raju's face with a "Sahi / Galat?" poll sticker; final caption "Comment! Share! Follow!" The stall banner shows "@pura_scene". Hold the last frame 0.8 s.

Callback logic: shot 3 (marks the cart) and shot 14 (marks the bus) bookend the video; add a mid glimpse of Chintu in shots 5 and 13 so the audience expects him.

---

## 7. Natural acting (nothing is idle)
Every character, animal and machine always runs three layers: a base loop (breathing, weight shift), the task motion, and micro motion (blinks every 2.5-5 s, eye darts, eyebrows, head tilts, finger fidgets). Add anticipation before each action and overshoot after it; add secondary motion on gamchha, saree, lanyard, hair, ears and tail (spring damped). Eyes lead and the head follows. Feet never slide. Characters react to loud events (horn, splash) by flinching and looking at the source. Background people each have a different task and speed; a few glance at the camera for a frame. The dog never stops being a dog: ear flicks, sniffing, scratching, yawning, stretching, shaking off, tail speed tied to emotion.
Emotion arcs: Sunil is happy, then horrified, then laughing; Raju is busy, then angry, then pleased; Chintu is sleepy, then curious, then smug.

## 8. Camera (live 3D)
One continuous 3D world; the camera moves through it in every shot. Per shot: a main move (dolly, orbit, crane, tracking, whip-pan, rack focus, through-object), a handheld layer (low-amplitude noise, higher in action), and foreground parallax objects. Lenses 28-35 mm for wide, 50-85 mm for close. Depth of field with bokeh, motion blur on fast moves, bloom on flame, oil and golden fuel, grain, vignette. Use the points bounding-box framing with each character's head and both hands.

## 9. Effects
Hot oil with bubbles, pops, spatter and heat shimmer; smoke and steam; incense curls; flame flicker with a flickering light; pouring liquid with a viscous stream and splash rings; the oil colour changing from black to amber to gold across the plant; molecule animation; liquid layers separating in the sight tube; gauge needles, valve wheels, paddles with motion blur; dust motes and light shafts; vehicle exhaust, tyre dust, headlight cones, lens flare; startled pigeons, a flapping plastic bag, laundry, a cow; money fans with a shine; counters that count up; the cartoon marking stream; zoom punches, flashes and screen shake on impacts; caption pop animations.

## 10. Editing
Average shot length 3-4 s, hook shots 1-2 s. Pattern interrupt every 8-10 s. Vary transitions (match cut, whip-pan, zoom-through a barrel opening, object wipe, flash cut, speed ramp); no long dissolves. A top progress strip with the steps (Collect, Filter, React, Settle, Blend, Bus). One caption at a time, 8-14 words, key word in yellow, above the platform UI zone. Sound beat map: a whoosh on each cut, a tick on each label, a bass hit on each reveal, an ambience bed per location, a riser before the golden reveal, a 0.3 s silence before each dog gag. Original synth music only. Grade: warm and saturated at the stall, cool steel-blue with orange accents in the plant, golden-hour at the end.

## 11. Branding
The @pura_scene text appears only as small paint on the stall banner (visible in shots 1 and 14), not as an overlay and not as an outro card. No logo anywhere else.

## 12. Final self-check (run before delivering)
- [ ] No hero object is a primitive; the manifest shows part counts.
- [ ] Six new characters plus Chintu; none from the banned list.
- [ ] Every location opens with a wide shot; no faces cropped.
- [ ] The scenes are bright, with visible environment and crowd.
- [ ] The oil colour changes black to golden through the plant.
- [ ] The molecule-breaking and glycerin-settling visuals are clear without sound.
- [ ] Chintu marks the cart in shot 3 and the bus in shot 14, with plants in between.
- [ ] Every shot has camera motion, handheld noise, parallax and 3+ effects.
- [ ] Nobody is idle (motion audit: pose comparison over 10 frames).
- [ ] Gates A to F were shown and approved.
- [ ] Final file under 30 MB for sharing.

## 13. Prompt to paste into Antigravity
"Follow FINAL_Antigravity_Guide_Chintu_Samosa_Oil_Biodiesel.md exactly; it replaces all earlier briefs. Do not reuse the phone-gold character models, and do not use primitive shapes for hero objects. Work through gates A to F and stop at each gate to show me the images before continuing. Start with the asset manifest and the turntable sheet."
