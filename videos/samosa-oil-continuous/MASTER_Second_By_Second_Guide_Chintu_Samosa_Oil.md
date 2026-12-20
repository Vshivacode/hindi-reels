# MASTER GUIDE (second by second): "Chintu Bhai aur Samosa ka Kaala Tel"
Give this file, with FINAL_Antigravity_Guide_Chintu_Samosa_Oil_Biodiesel.md, to Antigravity. If they conflict, this file wins on timing, camera, lighting and acting.

Format: 58 s, 9:16, 30 fps, render 1080x1920. Hindi voiceover (separate), Hinglish captions (Hindi in Roman letters, like your reference videos), on-screen chips in English.
Stack: Three.js + Blender GLBs, existing project files (cast.js, dog.js, market.js, workshop.js, details.js, direction.js, film.js, audio.py).

---

## 1. What the two reference videos (bus/zero-fare and shrimp export) do right, and what we copy

| Reference trait | What it looks like in the frames | Copy it like this |
|---|---|---|
| Bright, readable daylight | Blue sky, soft sun, trees, light tiles, no black voids | Noon sun + sky HDRI, strong fill, every set visible to the horizon |
| Wide establishing shots | A bus depot with several named buses, a station building, a port with cranes, a prawn farm from above | Open each location with a wide: stall + street, factory gate + shed, depot + highway |
| Crowded, distinct people | A bus full of passengers in different sarees, shirts, kurtas, each unique | 12+ background people per street/depot set, no two alike |
| Real-world accuracy on signs and vehicles | Route numbers, destination boards, "ZERO FARE" ticket, "FROZEN SHRIMP 10 kg" boxes | Every sign and label says the real thing (e.g. "AUTHORISED OIL COLLECTION", "BLEND B20") |
| Macro process shots | Shrimp on trays on a scale reading 1.000 kg, conveyor, boxes stacking | Oil in jars, scale reading, sight tube, drain valve, all with readable numbers |
| Variety every 2-3 s | Interior, exterior, underwater, factory, port | New angle or place every 2-3 s; new location every 8-10 s |
| Camera is alive | Slow tilts, drifts, low angles, orbits, tracking | Section 5 |
| Captions | One short line mid-lower frame, 2-5 words, the key word in a yellow rounded highlight | Section 7 |
| Data chip | A pill: bold coloured value + description ("23,000 crore+ | AP seafood exports") | Use for facts we can verify |
| Small channel tag in a corner | Handle with a logo | Your rule overrides: branding inside the world only (stall banner paint) |
| Natural idle life | Passengers sway, conductor hands a ticket, people walk to the bus | Section 6 |

Retention lessons from your own insights (phone-gold reel): skip rate was 31.7 percent and half the viewers were gone by about 5 s; the middle held. So this video must: open on motion and a visual question in frame 1, put the first surprise before second 3, and re-hook every 8-10 s.

---

## 2. Global look and render settings (every set)
Renderer: ACESFilmic tone mapping, sRGB output, antialias, PCFSoft shadows (map 2048 or 4096 for the sun), physically based materials only, anisotropy 8+ on textures, mipmaps on.
Post: light bloom (threshold 0.9, strength 0.25), vignette 0.2, film grain 0.04, subtle chromatic aberration at the edges, depth of field only on macro shots, motion blur on whip-pans, a warm LUT for exteriors and a cool LUT for the plant.
Exposure and brightness check: mean frame luminance 30-50 percent in every shot.

Lighting recipes:
- NOON MARKET (hook): directional sun, colour #fff1d6, intensity about 3, elevation 55 deg, soft shadows; sky HDRI (clear sky with clouds) intensity 1; hemisphere fill sky #bfe3ff / ground #8a6a50 at 0.6; light fog (density 0.008) for depth; warm bounce from the cobbles.
- DUSK STALL (evening beat): sun colour #ff9a4a, intensity 2.2, elevation 8 deg, long shadows; sky gradient orange to purple; stall bulb (warm point light, 2700 K, intensity 20, radius 8) and lamp posts turning on; bloom strength raised to 0.4.
- GALI AND VAN: hazy diffuse sun (#fff0d0, intensity 2), building-bounced fill, a cool shadow tint.
- PLANT INTERIOR: skylight panels plus RectAreaLights (5000 K, intensity 6) along the roof, windows spilling daylight shafts (volumetric cones, opacity 0.1), warm accent lamp at the lab bench, light-coloured walls and floor so it reads bright; steel gets an HDRI reflection (envMapIntensity 1.2).
- REACTOR AND GOLDEN FUEL: add a gentle warm emissive inside the golden liquid (emissive #ffb020, intensity 0.5) and a spot with a gobo for sparkles.
- DEPOT AND HIGHWAY (late afternoon): sun #ffe3b0 intensity 2.6, elevation 25 deg, long soft shadows, lens flare on the bus glass.
Colour palette: noon market = warm turmeric, pista green, sky blue; plant = steel blue, white, safety yellow; ending = orange gold.
Materials: oil is a dark glossy transmissive material (roughness 0.1, ior 1.47, attenuation colour #2a1004) turning amber then gold (#ffb020) by lerp; metal gets roughness variation and edge wear; cloth uses a normal map for weave; skin uses subsurface-looking soft shading and a slight rim light.

---

## 3. Cast quick list (details are in the FINAL guide; all NEW models)
Chintu (dog), Raju (vendor), Sunil (friend), Imran (collector), Mr. Verma (supervisor), Worker A, Worker B, bus driver, conductor, plus 12+ background people. Banned: seth, pintu, pintu_ask, vendor, worker4, worker8 GLBs.

## 4. Sets (all with the part counts from the FINAL guide)
A. Samosa stall corner (noon and dusk versions of the same set). B. Collection gali and van. C. Biodiesel plant. D. Depot, pump and highway.

---

## 5. Camera language (every shot)
Each shot has: (1) a main move on a spline with ease-in/out, (2) handheld noise (position 2-4 mm, rotation 0.1-0.25 deg; zero on emotional close-ups), (3) a foreground parallax object crossing at least once, (4) a clear subject in the safe area with head and hands in the framing points.
Lens: 24-28 mm wides, 35 mm mediums, 50-85 mm macros. Depth of field only on macros (f/2.0 look).
Never two static shots in a row. Never a cut on a still frame; cut on motion or a sound hit.

---

## 6. Second-by-second plan

Legend: SHOT size (W wide / M medium / C close / X macro), CAM move, ACT (acting), FX, LIGHT, CAP caption, VO Hindi line, SFX.

### SCENE 1: Market corner, noon (0:00-0:06) HOOK and the first marking gag
| Time | What happens |
|---|---|
| 0:00.0-0:01.2 | X MACRO, slow motion (about 40 percent speed). A golden samosa tips off Sunil's steel plate with a drip of green chutney. Steam curls off it. CAM: starts 30 cm from the plate edge, follows the samosa down with a smooth tilt. LIGHT: hard noon sun with a sparkle on the oil sheen. FX: steam, chutney droplet, crumbs. SFX: a tinny plate slide, a soft whoosh. CAP: none (let the image land). VO begins: "दोस्त की प्लेट से गरमा-गरम समोसा नीचे गिर गया..." |
| 0:01.2-0:02.4 | X to W. The samosa lands on the cobbles with a bounce and a plop; the camera whip-tilts down and pulls back fast to a LOW angle where Chintu's nose pushes into frame, sniffing. Behind him the whole market is visible: crowd, stall, buildings, sky. FX: dust puff, bokeh. SFX: plop, then a long sniff. CAP (yellow highlight): "Chintu bhai sunghta hai…" |
| 0:02.4-0:03.6 | M. Sunil's horrified "arre!" (eyes wide, jaw drop, hands up with the empty plate). Raju stops flipping, jhara in the air. Chintu lifts his head, looks at the samosa, then straight at the cart. CAM: a slow push-in on Chintu's eyes, a tiny rack focus from Sunil to Chintu. ACT: Sunil's plate wobbles, crowd looks, a woman with a bag steps away. |
| 0:03.6-0:05.0 | W low-angle tracking. Chintu trots (ears bouncing, tail up) around the stall bench to the front wheel of Raju's cart; the camera follows low behind him, passing a hanging bulb and a stool in the foreground. He sniffs the wheel, circles once, raises a back leg. CARTOON effect: a short pale stream sprite and two droplets on the wheel (no anatomy close-up). SFX: comic "boing" plus a tiny trickle; a one-beat silence BEFORE the raise. |
| 0:05.0-0:06.0 | M. Whip-pan to Raju: face pops, jhara waved, shouting "Arre Chintu!" Crowd laughs, a boy points. Chintu trots off smug, glances at the camera, tail high. CAP: "Chintu ne cart par mark kar diya!" SFX: record-scratch, laughter bed. |

### SCENE 2: Evening, the strange buyer (0:06-0:12)
| 0:06.0-0:07.8 | W time-lapse. The same stall; the sun drops, shadows stretch, sky turns orange, lamps and bulbs turn on, customers thin out. CAM: a locked-off tripod look with a slow dolly-in (the only "slow" shot, because the time-lapse is the movement). FX: light shafts, birds crossing, scooters streaming. CAP chip: "SHAAM KO…" |
| 0:07.8-0:09.5 | M. Raju pours thick burnt black oil from the kadhai into a rusty drum through a funnel; the oil is heavy, glossy, with bits floating; he coughs from the fumes and wipes his forehead with the gamchha. Chintu is curled up near the stool, one ear twitching. CAP chip: "Jala hua tel = kachra?" |
| 0:09.5-0:12.0 | M two-shot. Imran bhai's van arrives (headlight swing across the wall); he greets Raju with a handshake, dips a stick in the drum, checks it, weighs the can on a hand scale (digits count up), counts notes from a pouch and gives them. Raju's face goes from doubt to a big smile. Chintu watches, tail slowly wagging. CAM: orbit 30 deg around the handover, ending on the notes in Raju's hand. VO line 2 ends here ("...पैसे देकर इसे ले गया!"). CHIP: "Burnt oil bought by authorised agencies". SFX: engine idle, notes rustle, a bright "ding". |

### SCENE 3: The road and the factory gate (0:12-0:15)
| 0:12.0-0:13.8 | W tracking beside the van in traffic: an auto-rickshaw, a cow crossing, a school bus, pigeons bursting up at a horn. The van's "AUTHORISED OIL COLLECTION" board reads clearly. CAM: side tracking at wheel height, then a crane-up to a high wide of the road. Handheld energy. Time-lapse feel (speed 150 percent). |
| 0:13.8-0:15.0 | W. The van reaches the factory gate (sign: "BIO-FUEL PLANT"), a guard opens the gate; the camera passes through the gate with a whip transition into the plant. SFX: gate clang, whoosh. VO line 3 starts. |

### SCENE 4: Filtering (0:15-0:19)
| 0:15.0-0:16.5 | W. Plant interior establishing: skylights, tanks, pipes, workers, a forklift; bright blue-white. CAM: crane-down from the roof trusses to the receiving area. CAP chip: "STEP 1: FILTER" and the progress strip highlights "Filter". |
| 0:16.5-0:19.0 | M to X. Worker B tips the drum over a mesh strainer; thick black oil streams down; the mesh catches burnt crumbs; a separate water layer is drawn off into a jar (the water droplets sink to the bottom). Camera follows the oil down the pipe into the filter unit (pressure gauge needle jumps). Supervisor Verma checks the gauge, taps it twice. CAP: "Pehle chhana jaata hai: jale tukde aur paani alag." FX: oil strings, crumbs, water droplets, steam. |

### SCENE 5: The reactor (0:19-0:27)
| 0:19.0-0:21.0 | M. The filtered oil (now dark amber) enters the reactor; Worker A opens the dosing valve; labelled drums "METHANOL" (alcohol) and "CATALYST" with hazard stickers; the pump hums; gauges move. CAM: orbit around the reactor. CHIP: "STEP 2: REACT". |
| 0:21.0-0:24.0 | X MACRO animation (simple, readable): inside the reactor window the liquid swirls; cut to a molecular view: long, fat chain molecules (bright colours) with a smaller alcohol molecule crowding in, and the chains snapping into smaller pieces with a crack effect; a clean "pop" at each break; a gentle glow on the pieces. CAM: dolly forward into the molecules, 85 mm with shallow depth. CAP: "Bhaari molecules tootte hain!" SFX: swirl, crackle, pops. |
| 0:24.0-0:27.0 | M. Back in the plant: the reactor window shows the liquid turning lighter; temperature display and a timer on the panel; Worker A and Worker B exchange a thumbs-up; Worker A leans on a rail and scratches his back (idle life). Chintu is not here; keep a small plant-cat or pigeon cameo for fun if desired. |

### SCENE 6: Settling and the golden reveal (0:27-0:36)
| 0:27.0-0:29.0 | M. The wall clock spins in time-lapse ("A few hours later"); light through the windows moves; the sight tube shows the liquid separating: dark glycerin sinks, a golden layer rises. CAP chip: "STEP 3: SETTLE". |
| 0:29.0-0:31.0 | X. Worker B opens the drain valve (red wheel); thick dark glycerin drips slowly into a pot. Close on the viscous strand, bubbles popping. SFX: slow drip, valve squeak. |
| 0:31.0-0:34.0 | M to C. Supervisor Verma lifts a glass jar of golden fuel to a window; the light passes through; sparkles dance; the camera pushes to a hero close-up with a flare and a lens bloom; his reaction: eyes wide, a smile. CAP: "Upar bacha: ekdum saaf golden liquid!" SFX: riser, then a bright chime. |
| 0:34.0-0:36.0 | W. The golden fuel flows through a transparent tube into the finished-product tank labelled "BIODIESEL B100"; the progress strip jumps. |

### SCENE 7: Wash, test and blend (0:36-0:44)
| 0:36.0-0:38.0 | M. The wash tank bubbles; a worker draws a sample; bubbles clear. CAP chip: "STEP 4: WASH & TEST". |
| 0:38.0-0:40.0 | X. Lab bench: pH strip dips, notebook gets a green tick, a pen taps, a thumbs-up from Verma. |
| 0:40.0-0:44.0 | W. A tanker at the depot; a hose blends the golden fuel with regular diesel (two coloured flows merge into one in a glass mixing tube); the pump display reads "BLEND B20" (definition caption: "20 percent biodiesel + 80 percent diesel"). VO: "अब ये बन चुका है बायोडीज़ल!" CAM: low-angle tracking along the hose into the pump, then a crane-up to show the full depot. |

### SCENE 8: Bus and truck (0:44-0:50)
| 0:44.0-0:47.0 | W. A red-and-cream bus and a decorated truck fill up; the driver tilts the cap, the nozzle clicks, the conductor whistles; passengers board; the engine starts with a soft exhaust puff and a steady idle. CAM: orbit around the bus nose, ending on the destination board. CAP: "Badi bus aur truck chalane mein kaam aa sakta hai!" |
| 0:47.0-0:50.0 | W tracking. The bus and truck pull out onto the highway at golden hour; speed lines, a lens flare on the windscreen, a whip-pan past a billboard; the camera follows alongside, then crane-up over a flyover; passengers wave from the windows. SFX: engine, horn, a music lift. |

### SCENE 9: Chintu's verdict (0:50-0:58)
| 0:50.0-0:52.5 | W. The bus slows near Raju's stall at dusk; Raju and Sunil wave; the conductor leans out. Chintu trots toward the bus; the whole crowd turns to watch. CAM: low behind Chintu, then a push-in on his smug trot. |
| 0:52.5-0:54.5 | M low-angle. Chintu sniffs the front tyre, circles, and raises his leg exactly as he did at the cart (same cartoon stream). The driver honks; Chintu freezes, looks at the camera, and trots away. Raju claps his forehead; Sunil laughs; the conductor doubles over. SFX: comic horn, the SAME record-scratch from 0:05. |
| 0:54.5-0:58.0 | M to W. Freeze-frame on Raju's face with a "SAHI / GALAT?" poll sticker pulsing; then an un-freeze: Raju shrugs and points to the viewer; the stall banner "RAJU SAMOSA CENTER" with the small "@pura_scene" paint is visible. CAP (big, yellow keywords): "Chintu: sahi ya galat? Comment karo! Share karo! Follow karo!" VO line 7. Hold the last frame 0.8 s. No outro card. |

---

## 7. Captions and graphics (copy the reference style)
- One caption at a time, centred around 65 percent down the frame, white bold rounded sans-serif with a dark outline, 2-6 words, the key word inside a yellow rounded box (like the reference). Font about 5.5 percent of frame height. Show for 0.9-1.6 s per phrase and pop with a quick 100 ms scale bounce.
- Data chips: a rounded pill with a bold coloured left block and a white right block ("B20 | 20 percent biodiesel + 80 percent diesel"). Only include facts that are verified.
- A thin step progress strip at the top: Collect, Filter, React, Settle, Blend, Bus. The current step glows.
- Keep all text inside the 60 px safe margin and above the bottom UI zone.
- Branding only as the small painted line on the stall banner; no corner logo (the references use a corner tag, but your rule says in-world only).

## 8. Acting and animation specs
Every actor runs a base loop, a task motion and micro motions (see the FINAL guide section 7), plus:
- Reactions: crowd turns toward loud sounds within 0.2 s; Chintu's ears track sound sources.
- Crowd: 4 speeds, desynchronised steps; the conductor hands out tickets; a mother adjusts a child's bag; a man checks his phone; a school kid waves.
- Props respond physically: the plate wobbles, the hanging bulb sways when the van passes, the drum rocks when the oil pours, laundry flutters.
- Liquids: viscous, with film and bubbles; oil lerps colour black to amber to gold across scenes 2-6.
- Machines: paddle rotation with motion blur, gauge needle jitter, pipe vibration, steam puffs at valves.
- Dog: gait cycle with head bob, ear flicks, tail tied to emotion, a smug glance direct to camera at 0:05.5 and 0:53.5.

## 9. Sound design map
Ambience per location (market chatter and radio jingle; traffic; plant hum and clangs; depot and highway). Hits: a whoosh on each cut; a tick on each caption; a bass hit on the reveals (golden jar, B20 sign); a riser from 0:30 to 0:31.5; a comic record-scratch at 0:05.5 and 0:53; a 0.3 s silence before each marking gag; distant dog bark; engine and horns. Music: original light groove, ducked under VO by 8 dB.

## 10. Build checklist and gates
Gate A assets and turntables; Gate B characters; Gate C sets (bright, dense); Gate D contact sheet (one frame per 2 s); Gate E 10 s sample with acting and camera; Gate F final. No scene code before Gate A is approved.
Final self-test: (1) Frame 1 has motion and a visual question. (2) First surprise before 0:03. (3) A new angle every 2-3 s and a new place every 8-10 s. (4) Every shot is bright and shows the environment. (5) Nothing idle. (6) No primitives as hero objects. (7) Chintu appears in scenes 1, 2, 9 and one glimpse in scene 8. (8) Every text and sign is readable on a phone.

## 11. Paste prompt for Antigravity
"Use MASTER_Second_By_Second_Guide_Chintu_Samosa_Oil.md for timing, camera, lighting and acting, and FINAL_Antigravity_Guide_Chintu_Samosa_Oil_Biodiesel.md for assets and characters. Match the two reference videos for brightness, crowd density, wide establishing shots, macro process shots, caption style and data chips. Work through the gates and stop at each one to show images."
