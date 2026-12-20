# FIX GUIDE: make it ONE continuous 3D film, not 25 separate cut scenes
Based on the screen recording of the render (about 50 s). Give this to Antigravity along with the Master, Final and Design Bible files. Where they conflict on camera, cuts, animation and flow, THIS FILE WINS.

---

## 1. What is good (keep it)
- The new characters (Raju, Sunil, the green-vest collector, the plant staff) are better than the phone-gold models.
- Chintu the dog looks good and reads clearly (the marking gag works).
- The stall banner, the "USED COOKING OIL" labels, the reactor, B100 / B20 signs and the step captions are readable, and the plant equipment has more detail.
- The captions use the yellow keyword highlight.
Keep all of this. The problems are in staging, animation and flow.

## 2. Problems found, with where they show up

| # | Problem | Where | Why it hurts |
|---|---|---|---|
| 1 | It is a slideshow of about 25 separate 2-second clips, each with its own camera placement. Nothing is continuous. | Whole video | No sense of one world or a journey; viewers feel the jumps; retention drops. Your references use long continuous camera moves and travel through the space. |
| 2 | Vehicles do not move. The van, the bus and the truck are parked props; the bus is a single static shot. | Van (0:08-0:11), highway (0:44-0:48) | The story is a journey (oil to factory to bus). If nothing travels, the story does not read. |
| 3 | Clipping and bad placement. The collection van is parked INSIDE the stall area; its cargo box overlaps the cart and the banner; the pump overlaps the bus; the drums float near the stall. | 0:08-0:11, 0:43 | Looks broken and amateur. |
| 4 | The wide shots are too tight and too empty. The stall is a lone cart on cobbles; no crowd, no street, no sky; the highway is a flat grey road with cone trees and a small low-detail bus. | 0:08, 0:44-0:48 | The reference videos' strongest feature (busy wide establishing shots) is missing. |
| 5 | Characters are statues: workers stand with arms hanging, the collector stands still, Sunil repeats the same pose in the last two shots. | 0:11, 0:18, 0:49-0:50 | No acting, no life. |
| 6 | Captions cover the subject (they sit over the banner and the van sign). | 0:08-0:10 | Text fights the image. |
| 7 | Branding is stamped on several objects (the logo on drums, pump and tanks) | plant, depot | Your rule: one place only, physically in the scene. |
| 8 | The molecule shot is dark brown with small dull beads on a flat background; the chain-breaking is unreadable. | 0:21-0:23 | It is the key science moment and it looks muddy. |
| 9 | Close-ups of liquid and jars are static rectangles with nothing else going on (no workers' hands, no pipes, no environment). | 0:25-0:38 | Looks like a screen saver, not a factory. |
| 10 | Quality is inconsistent: the stall and plant have detail, but the highway, trees and the truck are flat primitives. | 0:44-0:48 | Breaks the illusion. |
| 11 | The story's travel is missing: no evening time-lapse, no van arriving and leaving, no road, no gate, no tanker, no passengers boarding. | whole story | The script's journey (stall to agency to factory to bus) is not shown. |
| 12 | The ending has no payoff on the bus: the dog is shown in a close-up, but the whole street scene around the bus (people, driver, honk, reaction) is missing; the last two shots are the same friend repeated. | 0:48-0:50 | A weak ending kills shares and comments. |
| 13 | Lighting is flat and the exposure changes between shots (dark brown stall, bright white lab, grey road). | throughout | No mood continuity. |

## 3. How the reference videos are actually made (copy this method)
The references are NOT a sequence of unrelated close-ups. They are built like a game level plus a film camera:
1. ONE continuous 3D world where locations are placed next to each other in a line or a loop.
2. A film camera that flies through that world on long spline paths (4-10 seconds each), with the subject moving inside the frame.
3. Hero objects and characters that travel through the world (buses drive in, people walk to the door and board, items move along a conveyor), and the camera follows them.
4. "Cuts" are replaced by camera moves: a whip-pan, a fly-through, a follow-the-object handoff, a zoom-through an opening, a match cut on a similar shape or movement.
5. Rich environments in every wide shot (crowd, vehicles, signs, buildings, trees, sky), and macro inserts only as short punctuation between longer moves.
6. Every moving thing is animated by time (paths, wheels, doors, passengers).
Target for our video: only 5-6 true cuts in 58 s (one per scene change); everything else is continuous camera motion.

## 4. The architecture to build (do this before any scene work)

### 4.1 A single deterministic timeline
Render by time t (not real-time playback): for each frame, `update(t)` sets everything, then render. Structure:
```
timeline = {
  camera:  [ {t0,t1,spline:[...points], lookSpline:[...], fov:[a,b], ease} ... ],
  actors:  { raju:[clips...], sunil:[...], chintu:[...], ... each clip has path or place + animation clip + start/end },
  vehicles:{ van:[path segments with speed curve], bus:[...], truck:[...] },
  fx:      { oil colour ramp, steam, bubbles, sparks, stream... keyed by t },
  captions:[...], audio:[...]
}
```
Everything is data. The camera and each moving object read their position from curves, so continuity is automatic.

### 4.2 World layout: stitched locations
Place the locations in one scene along a gently curving road so the camera can fly between them:
```
 x=0..30   MARKET CORNER (stall, crowd)
 x=30..90  GALI and MAIN ROAD (van drives here, traffic)
 x=90..130 FACTORY GATE and PLANT (building shell with the open front face for the camera)
 x=130..170 DEPOT / FUEL PUMP
 x=170..230 HIGHWAY (bus and truck travel)
 loop back: a road returns to the market (for the final shot) OR duplicate the market set at x=240 (reuse assets)
```
Keep 15+ m of road between sets so nothing overlaps, and run an overlap check: no two large props (van, stall, pump, bus) may have intersecting bounding boxes. Park the van in a marked bay at least 6 m from the stall; the van has its own driveway path.

### 4.3 Camera rig
- A camera rig object = position spline + look-at spline + FOV curve + roll noise + handheld noise.
- Use Catmull-Rom splines with centripetal parameterisation; ease with smootherstep per segment; allow a "follow target" mode (camera offset from a moving object with spring smoothing, 0.15 s lag).
- Provide these macros: `follow(obj, offset, lag)`, `orbit(center, radius, a0, a1)`, `flythrough(points)`, `whipTo(nextRigStart)` (a 6-10 frame pan with directional motion blur that lands exactly on the next rig's start pose), `zoomThrough(opening)`.
- Frame the subject with the `points` bounding box and never let heads or hands leave the safe area.

### 4.4 Vehicle animation spec (all vehicles)
- Position is `P(u(t))` on a curve; `u(t)` uses a speed profile (accelerate, cruise, brake) so the vehicle eases in and out.
- Heading = path tangent (smoothed); body yaw lags slightly; steering wheel angle from curvature; front wheels turn by the steering angle.
- Wheel rotation angle += distance / wheel radius per frame (never constant spin). Motion blur on wheels above a speed threshold.
- Suspension: body pitch (brake dive and acceleration squat) and roll in curves, a small bounce on bumps, a rolling vibration.
- Details that sell it: engine idle shake, exhaust puffs on start and acceleration, headlight and tail light on at dusk, brake lights when slowing, indicator blink at turns, doors opening (hinge angle curve), passengers boarding along walk paths, a driver turning the wheel, a conductor leaning out, dust at the tyres, horn bursts with a visual shake.
- Vehicles must interact with the world: slow for the cow, honk, people step aside, other traffic drives in both lanes (at least 3 other vehicles passing).
- The van: arrives from the road, brakes, parks in its bay (30 s of path time is not needed; 3 s), the doors open, Imran steps out; after loading it drives out on a path and the camera follows.
- The bus and the truck: pull into the depot, fill, then drive away on the highway; the camera tracks them with a parallax of roadside trees and posts.

### 4.5 Character movement (not statues)
- Every character has a task, a path and a reaction; no one stands in T-pose or with hanging arms.
- Walk with a path-following controller (speed-matched walk cycle, foot-planting, turn blending, stop and start transitions).
- Add the life layer (breathing, weight shift, blinks, eye darts), anticipation and overshoot on every action, and secondary motion on cloth.
- Interactions are choreographed with contact points (hand to plate, hand to notes, hand to valve), using IK.
- Crowd: 12+ people on waypoint loops in the market and depot, different speeds, some look at the dog.

### 4.6 Lighting and continuity
- One light script across the video: noon (0:00-0:06) to golden hour (0:06-0:12) to bright interior (plant) to late afternoon (depot) to dusk (end). Change it gradually with keyframes on sun angle, colour and intensity, not per-shot presets.
- Add global fill so no shot is dark; keep the mean frame brightness 30-50 percent.
- Same quality everywhere: trees, ground, sky and distant buildings get the same texture and detail level (use HDRI sky, textured ground, tree meshes with leaf cards, building facades with windows).

## 5. Restructured film: 6 continuous sequences (replaces the 25-shot list)
Each sequence is ONE camera path (with only small handheld noise and speed changes). Cuts happen only at the sequence boundaries and are hidden by a whip-pan, zoom-through or match cut.

### Sequence 1: Market corner, noon to evening (0:00-0:13)
- 0:00-0:02 Macro start on the samosa slipping from Sunil's plate; the camera follows it down (tilt) and pulls back low to the ground.
- 0:02-0:06 Camera continues as a low tracking shot behind Chintu: he sniffs the samosa, trots around the bench, marks the cart wheel; the camera orbits 90 deg to show Raju's reaction and the crowd laughing. The market is busy: 12+ people, a cow, scooters, a vegetable seller, pigeons.
- 0:06-0:09 The camera cranes up and back while the light changes to golden hour (time-lapse of the sun and the crowd thinning), ending on a high wide of the stall.
- 0:09-0:13 The camera descends to the stall as Raju pours the black oil into the drum; the van drives IN from the street (headlights sweep across the frame), brakes, parks in its bay 6 m away; Imran steps out, they check the oil, weigh it, pay; the camera orbits the handshake, then moves to follow the drum as it is lifted into the van.
- Handoff: the camera follows the drum into the van (zoom-through the van's cargo opening).

### Sequence 2: Road to the factory (0:13-0:19)
- Starts inside or behind the van, then pulls out to a tracking shot beside it: traffic, an auto-rickshaw, a cow crossing, honking, a school bus, pigeons.
- A crane-up reveals the road leading to the factory; the van turns in at the gate, a guard opens it; the camera passes through the gate with the van and lands in the plant yard (no cut).

### Sequence 3: The plant fly-through (0:19-0:38)
The camera rides along the oil's path, like the reference's factory fly-through:
- Receiving platform: drum tipped over the mesh (the camera is close, then pulls back to show the shed).
- Filter unit (the camera follows the pipe), the heated tank (a ladder and paddle), the reactor (the camera orbits and pushes into the inspection window).
- Molecule sequence: a continuous push through the window into a bright molecular world (teal-blue background, bright orange and magenta chain molecules, glowing alcohol molecules entering, chains snapping with sparkle pops); then the camera pulls back out through the window into the plant; the wall clock time-lapses; the settling tank sight tube shows the layers separating.
- The camera follows the dark glycerin to the drain pot, then swings to the golden fuel flowing through a clear pipe into the product tank where Mr. Verma holds up the jar (the light flare).
- Workers act continuously: they walk between stations, turn valves, read gauges, carry samples. Several workers are always in frame.

### Sequence 4: Blend and fuel (0:38-0:46)
- The camera follows the golden fuel pipe out of the plant, through the wall into the yard, to the tanker. The two flows (golden fuel and diesel) merge in a transparent mixing tube and the display reads B20.
- The tanker drives to the depot (a short follow), the pump nozzle clicks into the bus, passengers board (walk paths), the conductor whistles.

### Sequence 5: The journey (0:46-0:51)
- A continuous tracking shot beside the bus and the truck as they pull out on the highway (wheels rolling, suspension bounce, trees and posts passing for parallax, a lens flare); the camera cranes over a flyover and swoops down to follow the bus back into the market street.

### Sequence 6: Chintu's verdict (0:51-0:58)
- The bus stops near the stall; Raju and Sunil wave; the conductor leans out; the crowd gathers.
- The camera is low, tracking Chintu as he trots to the bus, sniffs the front tyre, marks it; the driver honks; Chintu looks at the camera, trots off; Raju and Sunil react; the camera pushes to Raju's face with the "Sahi ya Galat?" poll and the final caption. Hold the last frame 0.8 s.

## 6. Scenes and details that are missing (add them)
1. The market with a crowd (12+ people), a cow, scooters, a tea stall, a shrine, the vegetable seller.
2. The evening time-lapse with changing sun and lights.
3. The van arrival, the parking, and the van driving away.
4. The road with traffic and the factory gate with a guard.
5. Workers in motion throughout the plant, with a lab check and the clock.
6. The tanker and the blending tube.
7. The bus boarding and the highway journey.
8. The final street scene with the reactions of Raju, Sunil, the driver, the conductor and the crowd.
9. A bright molecule world (replace the brown one).
10. Reaction faces for key moments (Sunil's horror, Raju's anger and joy, Verma's pride).

## 7. Fix list for the specific defects
- Clipping: add an automatic AABB overlap check between all hero props and vehicles; fail the build if overlaps exceed 2 percent of volume except for intended contacts (hands on tools).
- Captions: place in the lower third at about 72 percent from the top, with a soft dark gradient behind; never over a sign or a face; move a caption up if it overlaps a face region; keep to 2-6 words.
- Branding: remove the logo from every object except the small paint on the stall banner. No logos on drums, tanks or the pump.
- Consistent quality: replace all cone trees and flat boxes with detailed meshes; apply the same texturing, the same shadow quality and the same colour grade to every set.
- Exposure: lock the exposure; use the one global light script (section 4.6).
- Dog: keep the model, and add a shot of him following the van with his eyes and watching the bus.
- End: remove the repeated friend shots; end on the verdict scene.

## 8. Animation checklist for every moving thing
Vehicles: path, speed curve, wheel rotation from distance, steering, suspension, lights, exhaust, doors, passengers. Characters: path walk, task loop, life layer, reactions, IK contacts. Props: swaying bulbs, fluttering banners and laundry, rocking drums, rotating paddles and fans, needles, valves, steam. Liquids: flowing along curves with viscosity, colour ramp black to golden. Crowd and traffic: continuous loops at different speeds. Dog: the full behaviour set.

## 9. Automated tests (add to the render script)
- Camera continuity: compute the camera position and rotation delta each frame; flag any jump above a threshold except at the 5 designed transitions; report the number of true cuts (must be 6 or fewer) and the longest uninterrupted camera move (must be 8 s or more in at least 4 sequences).
- Motion test: for every vehicle and character in view, check that position changes over time (no object that should move is static for more than 1 s); wheel rotation must equal distance divided by radius within 5 percent.
- Overlap test: the AABB check of section 7.
- Brightness and caption-overlap checks per shot.
- Save a debug video with camera paths drawn, and a 6-up contact sheet per sequence.

## 10. Process (gates)
A: show the stitched world top view with the camera paths drawn, the vehicle paths and the character paths (a 2D map image) and a low-res flythrough preview with grey boxes. B: replace boxes with assets; show a 10 s preview of Sequence 1 (continuous). C: build Sequences 2-3 and preview. D: Sequences 4-6. E: add the life layer, effects and sound. F: final render and the automated tests. Do not polish textures before the motion and continuity pass.
