# Shot list

Each shot is made in two steps in the Runway app: first the **still image**, corrected until it is technically right, then the **video** from that image. Images are the cheap place to fix mistakes. The first video cost 320 credits (8 s, 1080p).

| Shot | Asset | Reading in the caption | State |
|---|---|---|---|
| 1 | BFP-1A | Outboard bearing vibration 0.32 in/s · alert 0.30 in/s | In the game (b97) |
| 2 | GT-1 | Exhaust temperature spread 46°F · limit 40°F | In the game (b98) |
| 3 | HRSG-1 | Makeup-water flow +35% against baseline · limit +15% | In the game (b99) |
| 4 | GSU-2 | Acetylene 4 ppm · limit 1 ppm | In the game (b100) |

Same look in all: night, cool overhead light, one warm amber accent on the part that matters, no people, no text.

## Shot 2 · GT-1 (combustion liner cracking)

Image:

```
Photorealistic industrial film still, 16:9, inside the acoustic enclosure of a heavy-duty 250 MW gas turbine in a modern power plant at night. Side three-quarter view of the turbine casing: a large horizontal split steel casing with a bolted flange line, and a ring of identical can-type combustors evenly spaced around it, each with a bolted round end cover and one fuel-gas pipe from a common ring manifold. Behind them the casing widens into the insulated exhaust section. Heavy support legs on a steel base. Clean grated walkway with handrails. Cool overhead industrial light, warm amber accent on the combustor nearest the camera. Realistic metal texture, shallow depth of field. All covers closed. No visible flame, no glow, no smoke, no aircraft engine, no fan blades, no people, no text, no logos.
```

Correction that was needed (image version 2): remove the two large combustors that appeared outside the ring, keep one single ring of equal combustors, and remove every open-ended tube.

Fixed after the video, without credits: water droplets appeared on the casing in the close-up. A running turbine casing is hot and dry. For the next shots add "all surfaces dry, no water droplets, no condensation" to the video prompt.

Check: heavy-duty industrial turbine, not a jet engine · combustors identical, evenly spaced, closed · every fuel pipe connects at both ends · no flame outside the casing.

## Shot 3 · HRSG-1 (HP evaporator tube leak)

The advisory says "no visible leak", so the clip must **not** show steam or water.

Image:

```
Photorealistic industrial film still, 16:9, upper platform of a large heat recovery steam generator at a combined-cycle power plant at night. A long horizontal insulated steel steam drum with one small closed oval manway door at its end, about one quarter of the drum diameter, held by two short yokes, resting on saddles. A row of identical insulated riser pipes leaves the top of the boiler casing, each with one smooth bend, and enters the side of the drum. Steel grating, handrails, structural columns, the tall exhaust stack behind. Smooth aluminum insulation jacketing with clean seams. Cool overhead light, warm amber accent on the pipe bends nearest the camera. Cold clear winter night. Realistic metal texture, shallow depth of field. Everything dry and intact. No steam, no water, no leak, no smoke, no people, no text, no logos.
```

Correction that was needed (image version 2): the first prompt asked for a round bolted manway and the result was far too large for a high-pressure drum. The prompt above is already corrected.

Fixed after the video, without credits: the picture darkened to a third of its brightness during the push-in. For the next shots add "same exposure from first to last frame, do not darken" to the video prompt.

Check: every riser goes from casing to drum, none ends in the air · one drum in focus · no steam at all · handrails continuous.

## Shot 4 · GSU-2 (winding insulation breakdown)

Image:

```
Photorealistic industrial film still, 16:9, outdoor generator step-up transformer at a power plant on a cold clear winter night. One very large oil-filled power transformer on a concrete pad inside a low oil-containment curb: rectangular welded steel tank with vertical stiffeners, three tall porcelain high-voltage bushings on top, each with its own overhead conductor leaving through the top of the frame, a horizontal cylindrical oil conservator above one end, and radiator banks with cooling fans along the side. A concrete fire wall beside it. At the bottom of the tank wall, facing the camera, a small closed oil-sampling valve with a capped fitting. Cool overhead light, warm amber accent on the sampling valve and the tank wall around it. Clean gravel, thin frost. Realistic painted metal. No oil leak, no smoke, no fire, no sparks, no electric arcs, no people, no text, no logos.
```

Corrections that were needed (image version 2): connect the bushings to conductors (the first image looked out of service), remove a cloud that looked like smoke, and clean dark streaks from the conservator. The prompt above already includes the conductors.

The camera move was made from the approved still image, with depth, instead of a Runway video: nothing moves in this shot, so it cost no video credits. Worth considering for any shot of equipment at rest.

Check: exactly three high-voltage bushings, equal and vertical · one conservator · radiators joined to the tank · no arcs, oil or smoke · no second transformer.

## Opening still · the plant (transition to the drawing)

Still image only, no video. **Attach `plant-reference.png`** (the drawn plant, without text): the photo dissolves into that drawing, so every element must be where the drawing has it.

```
Create one still image only. Do not generate a video.
Use the attached drawing as the composition reference: keep the same camera, framing, horizon, and the position and size of every building. Turn it into a photorealistic photograph; do not keep the flat drawing style.
Subject: a modern 2x1 combined-cycle power plant in a snowy valley before dawn, seen from the side, from a slightly raised viewpoint, wide 16:9.
From left to right, exactly as in the reference: steel lattice transmission tower and outdoor switchyard; large transformers; two parallel power trains, one in front and one directly behind it, each with a gas turbine enclosure under a tall boxy air inlet filter house, then a tall rectangular heat recovery steam generator; two tall slender exhaust stacks side by side at the center; a long steam turbine building with a row of warm lit windows; one large concrete cooling tower on the right, fully visible.
All buildings stand on the same ground line at the middle of the frame. The lower half is open snowy ground, dark and empty. Snow-covered mountains behind, dark blue cloudy sky.
Cold blue light, warm amber lights on the equipment, light snow. Thin white vapor from the stacks and the cooling tower.
No round fans or wheels on the buildings: the circles in the drawing are only symbols. No flames, no dark smoke, no coal, no people, no text, no numbers, no logos.
```

Positions in the drawing, as a share of the frame width (tolerance about 3 points): tower and switchyard 0 to 14, transformers 15 to 22, gas turbine trains 22 to 38, HRSGs 38 to 50, stacks 49 to 54, steam turbine building 55 to 72, cooling tower 77 to 91. Ground line at 52% of the height, stack tops at 10%.

Check: positions above · two parallel trains, never four machines in a row · exactly two stacks · one cooling tower, not cut · dark empty ground below · no smoke, no text.

## Tour of the plant (opening scene 4, "Follow the energy")

One tour: zoom in to the plant, then each machine in the order of the energy. Made in pieces and joined in the game, because a single long AI take changes the equipment along the way and cannot follow the narrator.

| Piece | Source |
|---|---|
| 1. Zoom in to the plant | New video (A), from the approved plant still |
| 2. GT-1 · fuel becomes fire | Existing clip, first seconds |
| 3. HRSG-1 · fire becomes steam | Existing clip, first seconds |
| 4. ST-1 · steam becomes power | New still (B), then new video (C) |
| 5. BFP-1A · water back to the boilers | Existing clip, first seconds, without the added vibration |
| 6. GSU-2 · power to the grid | Existing clip, first seconds |

The existing clips end on the warning sign. Only their first seconds are used here, without readings, so round 1 keeps its surprise. Scene length and narration do not change. Names and functions are written by code.

### A · Zoom in to the plant (video)

Attach the approved plant still as the first frame.

```
Animate the attached image as the exact first frame. 5 seconds, or the shortest length available above 4 seconds, 16:9, one single take, no audio. Tell me the credit cost and wait for my approval before you generate.
Camera: one slow, smooth, continuous push-in in a straight line from the wide view toward the gas turbine building left of center, the beige building under the two tall louvered air inlet filter houses. Constant speed. End with that building and its filter houses filling most of the frame. No cuts, no orbit, no tilt, no shake.
Every building, pipe, stack and tower stays rigid and unchanged. Nothing is added or removed: exactly two exhaust stacks, one cooling tower, two filter houses. Do not enter the building.
Only the white vapor from the stacks and the cooling tower drifts slowly, and light snow falls. Keep the same cold blue light and warm amber lamps from first to last frame.
No people, no vehicles, no text, no numbers, no logos, no flames, no dark smoke.
```

Check: two stacks and two filter houses in every frame · no new doors, pipes or signs in the close-up · straight move, so the next piece can start on it.

### B · ST-1 steam turbine (still image only)

```
Create one still image only. Do not generate a video.
Photorealistic industrial film still, 16:9, inside the turbine hall of a modern combined-cycle power plant at night. Side three-quarter view of one 250 MW steam turbine generator on the operating floor, all on one straight horizontal shaft line.
From left to right: a compact high and intermediate pressure turbine casing, thick steel, horizontally split, with a heavy bolted flange line and insulated steam pipes entering from below; one large insulated crossover pipe rising from it and curving down into the top of the low pressure turbine; the low pressure turbine, a much wider and taller casing with a smooth rounded hood; a closed coupling guard; and a long cylindrical generator with a smooth steel housing.
The shaft is fully enclosed: no visible blades, no open rotor. Every pipe connects at both ends. Clean painted concrete floor, steel handrails, an overhead bridge crane in the dark background.
Cool overhead industrial light with one warm amber lamp glow on the low pressure casing. All surfaces dry. The machine looks in normal operation and well maintained.
No people, no text, no numbers, no logos, no steam leaks, no smoke, no fire, no sparks, no warning lights.
```

Check: one machine, not two · casings, crossover pipe and generator on the same shaft line · the crossover goes from the intermediate pressure casing to the low pressure casing · no exposed blades · nothing looks damaged or in alarm.

### C · ST-1 (video)

Only after still B is approved. Attach it as the first frame.

```
Animate the attached image as the exact first frame. 5 seconds, or the shortest length available above 4 seconds, 16:9, one single take, no audio. Tell me the credit cost and wait for my approval before you generate.
Camera: one slow, smooth, continuous push-in toward the low pressure turbine casing. Constant speed. No cuts, no orbit, no shake.
All equipment stays completely still and rigid. Keep every bolt, pipe and flange unchanged. Nothing opens, rotates, bends, appears or disappears. Same lighting and exposure from first to last frame.
All surfaces dry. No people, no text, no logos, no smoke, no steam, no fire, no sparks, no leaks.
```

## Closing film ("One job. Done right.")

Five new still images replace the drawn 3D scenes of the job on BFP-1A. The plant at night, the pump and the control room reuse approved material. Titles, work order, permits, EAM and APM screens, RPN and Job readiness stay in code, so the images carry no readable text. The current 3D film stays as the backup and on phones. Movement is added afterwards, without credits; a video is decided shot by shot later.

The job, as the film tells it: work order WO-B101, replace the thrust bearing at the outboard end of BFP-1A, 1 mechanic and 1 helper, 6 h, inside a night window from 22:00 to 06:00. The old bearing is a rolling bearing (outer race pitted), so the new one is too.

| Image | Film scene | Attach as reference |
|---|---|---|
| D. Area secured | Permits, lock out, barricade | Pump, wide view |
| E. Parts kitted | Storeroom | None |
| F. Tools staged | Tools beside the pump | Pump, wide view |
| G. The work | Start and execution | Pump, bearing end |
| H. The city at dawn | "The city wakes up." | None |

References: first and last frame of the approved BFP-1A video. Order: D first. If the pump is not the same machine in D, stop and correct the prompt before making F and G.

### D · Area secured (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the pump, motor, baseplate, pipes and hall. Keep the same machine: same shapes, same flanges, same bolts, same dark blue baseplate.
Photorealistic industrial film still, 16:9, night, inside the same plant hall. The pump train is stopped and secured for maintenance, seen in the middle distance and slightly out of focus.
In the sharp foreground, on the right third: the handwheel of one closed isolation valve on a pipe, held by a steel chain with one red safety padlock and one plain red blank tag. The chain passes through the handwheel and around the valve yoke, so the wheel cannot turn.
Around the pump, a complete barrier: orange posts with white bands and black bases, joined by one continuous yellow and black striped tape at waist height, with clear walking space between the tape and the pump.
Clean, dry concrete floor. Cool overhead industrial light, one warm amber accent on the padlock.
Leave the left third calm and darker, for titles added later.
No people, no text, no letters, no numbers, no logos, no screens, no smoke, no steam, no fire, no sparks, no leaks.
```

**Correction (D2).** In the first still the pump is right, but the chain only goes around the hub of the wheel, so the valve could still be opened; it also comes out of the bottom of the padlock, and the barrier is open on the left. A closed lockout cover is simpler to draw and correct. Attach the first still D:

```
Edit the attached image. Create one still image only. Do not generate a video.
Keep the pump, motor, baseplate, pipes, hall, camera, focus and lighting exactly as they are. Change only these three things:
1. Remove the chain, the padlock and the tag completely, including the piece of chain hanging below. In their place, enclose the whole handwheel in one closed round red plastic valve lockout cover: two matching half shells, joined by a hinge, that hide the full wheel, its spokes and its rim, with only the valve stem passing through the back toward the valve. The two halves are held shut by one red safety padlock through the hasp at the lower edge. One plain blank red tag hangs from the padlock shackle.
2. Complete the barrier on the left: from the first orange post on the left, the same yellow and black striped tape continues backward to one more orange post behind the pump, at the same height, so the left side is closed.
3. Soft, even amber light on the cover and the padlock. No bright spark, flare or star.
No people, no text, no letters, no numbers, no logos.
```

Check: no part of the wheel can be reached · one padlock with one shackle, really through the hasp · no chain left · left side of the barrier closed · the pump has not changed.

First still D: same pump as the reference · the lock is on the isolation valve, not on the pump casing · the chain really blocks the wheel · tape continuous from post to post, not crossing the pump · tag blank.

### E · Parts kitted (still image only)

```
Create one still image only. Do not generate a video.
Photorealistic industrial film still, 16:9, inside the clean spare parts storeroom of a power plant at night. A steel counter in the foreground with one open orange parts box, lined with dark foam.
Inside the box, neatly separated: one new large angular contact ball bearing, about 25 centimeters across, bright clean steel, with an outer ring, an inner ring, one row of evenly spaced balls and a brass cage; one new shaft oil seal; two new O-rings; and one folded lint-free cloth. The bearing is the hero of the image, lying flat and complete.
Behind the counter, tidy steel shelves with plain closed boxes, out of focus, and a steel mesh partition.
Cool overhead light, one warm amber lamp on the bearing. Shallow depth of field. Everything clean, dry and organized.
Leave the right third calm and darker, for a screen added later.
No people, no hands, no text, no labels, no barcodes, no numbers, no logos, no screens.
```

Check: one bearing, round, with even balls and two complete rings · not a gear or a roller chain · new, no rust · boxes without labels.

### F · Tools staged (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the pump, motor, baseplate, pipes and hall. Keep the same machine: same shapes, same flanges, same bolts, same dark blue baseplate.
Photorealistic industrial film still, 16:9, night, inside the same plant hall. The pump is stopped, closed and complete. Beside its bearing end, on the free floor in the foreground, stands one red steel tool cart with four wheels and closed drawers.
On top of the cart, laid out in order on a dark mat: three combination wrenches from large to small, one long torque wrench, one three-jaw bearing puller and one dial indicator on a magnetic stand. On the lower shelf, one closed orange parts box.
Nothing touches the pump. No loose tools on the floor or on the baseplate. Clean, dry concrete floor.
Cool overhead industrial light, one warm amber accent on the tools. The cart is sharp, the pump slightly out of focus behind it.
Leave the left third calm and darker, for titles added later.
No people, no text, no numbers, no readable dial, no logos, no screens, no smoke, no steam, no fire, no sparks, no leaks.
```

Check: same pump as the reference · pump still closed · tools whole and recognizable, not merged · four wheels on the floor · no numbers on the dial.

### G · The work (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the bearing end of the pump and the hall. Keep the same machine, pipes and dark blue baseplate.
Photorealistic industrial film still, 16:9, night, inside the same plant hall. The pump is stopped for maintenance and the round end cover of the bearing housing has been removed, showing one stationary steel shaft end, centered in the open round housing.
One mechanic kneels beside the pump, seen from behind over the shoulder, face not visible: yellow hard hat, safety glasses strap, ear protection, orange high-visibility jacket with plain reflective bands, dark work trousers, cut-resistant gloves. With both hands the mechanic guides one new bright steel ball bearing straight onto the end of the shaft. The bearing is concentric with the shaft and its size matches the housing.
The removed round cover and its bolts lie in order on a clean dark mat on the floor. The small oil lines next to the housing are disconnected and closed with plain caps.
All surfaces clean and dry. Calm, precise, controlled mood. Cool overhead industrial light, one warm amber work lamp on the hands and the bearing.
Exactly one person, two hands, five fingers on each glove. No face, no text, no numbers, no logos, no screens, no smoke, no steam, no fire, no sparks, no leaks.
```

Check: one person, face not visible · two correct hands, away from any pinch point between bearing and housing · bearing in line with the shaft · open end is the free end of the pump, not the coupling side · hard hat, glasses, ear protection and gloves on.

### H · The city at dawn (still image only)

```
Create one still image only. Do not generate a video.
Photorealistic cinematic film still, 16:9, a wide, high view over the Salt Lake Valley in Utah at dawn in winter, looking east. A broad flat valley of low houses and tree-lined streets in a regular grid, light snow on the roofs, a small group of mid-rise downtown buildings on the left, and the long snow-covered Wasatch mountain range across the whole background.
The sun is just about to rise behind the mountains: a warm gold line of light along the ridge, soft pink and blue sky above, the valley still in cool blue shade.
Thousands of warm lights on in homes and streets, in every neighborhood, without dark areas. A few cars with headlights on one long straight avenue. Calm, ordinary, peaceful morning.
Leave the upper third as clear sky, for a title added later.
No people in close view, no recognizable landmark in the foreground, no power plant, no smoke, no fog covering the city, no text, no signs, no numbers, no logos.
```

Check: lights on everywhere, no dark district · sunrise behind the mountains, not in front of them · streets form a believable grid · calm sky for the title.

### Technician's record (two more still images)

The technician's screens (my work, start, photo, comment, closing codes, completed) are drawn by code in the style of a field work app, with the data of WO-B101 and labeled as simulated. Runway never makes a screen with text. It makes two images: the photo the technician takes, and the hands that hold the tablet. The code places the live screens on the tablet and the photo inside the camera screen.

| Image | Film scene | Attach as reference |
|---|---|---|
| I. The old bearing | Photo taken by the technician | None |
| J. Tablet at the pump | Photo, comment, closing codes, completed | Pump, bearing end |

### I · The old bearing (still image only)

```
Create one still image only. Do not generate a video.
Photorealistic close-up photo, 4:3, as if taken by a mechanic with a work tablet at the job, at night. On a clean dark rubber mat lies one used outer ring of a large ball bearing, about 25 centimeters across, separated from its balls and inner ring. The ring is tilted toward the camera so the curved inner raceway is clearly visible.
On the raceway, in the lower center of the image, one localized area of fatigue pitting: a cluster of small irregular craters with rough edges in the polished running track, about the length of a thumb. The rest of the raceway is smooth, with a dull wear band and a thin film of dark, dirty oil.
Beside the ring, slightly out of focus, a few used steel balls and one folded cloth with dark oil stains.
Direct white flashlight from above, so the pits cast small shadows. Sharp focus on the damaged area. Realistic, honest maintenance photo.
The ring is complete and round, not cracked or broken in two. No red rust, no fire marks, no hands, no people, no text, no numbers, no logos.
```

Check: the pits are on the inner raceway of the outer ring, where the balls run · one localized area, not the whole ring · ring complete · no rust.

### J · Tablet at the pump (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the pump, pipes and hall in the background. Keep the same machine and light.
Photorealistic industrial film still, 16:9, night. Over-the-shoulder view of one mechanic standing in front of the closed pump, holding one rugged black work tablet in portrait position with both hands. The tablet is large in the frame, on the right half of the image, sharp, facing the camera almost straight on, with all four corners of the screen visible.
The screen has a 3:4 shape and is completely blank: one flat, even, light gray surface, lit from inside, with no icons, no reflections and no gradient. It gives a soft light on the gloves.
The mechanic wears cut-resistant gloves and an orange high-visibility jacket with plain reflective bands. The hands hold the tablet only by its left and right edges; no finger or thumb covers the screen.
The pump behind is closed, complete and slightly out of focus. Cool overhead industrial light, one warm amber accent on the pump. Leave the left third calm and darker, for titles added later.
Exactly two hands, five fingers on each glove. No face, no text, no icons, no numbers, no logos, no smoke, no steam, no fire, no sparks, no leaks.
```

Check: four corners of the screen visible and straight · nothing over the screen · screen empty · two correct hands · pump closed, bearing end cover in place.

### Storeroom issue (two more still images)

The part was confirmed and reserved before the job, so it is ready when the technician arrives. The technician follows the Issue Transaction of Digital Work: work order, scan the part, scan the bin, quantity, save. The EAM issues 1 EA to WO-B101, stock in bin A-14-03 goes from 2 to 1 and the part is charged to the work order. The screens, the codes on the labels and the red scan line are drawn by code. Order in the film: K, L, then E (the box open, part issued).

| Image | Film scene | Attach as reference |
|---|---|---|
| K. The part is ready | Technician and storekeeper at the bin | E (parts kitted) |
| L. Scan at the bin | Scan the part, scan the bin, issue | E (parts kitted) |

### K · The part is ready (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the storeroom, its steel shelves, mesh partition and light, and for the orange parts box. Keep the same box: same shape, same orange, same black handle.
Photorealistic industrial film still, 16:9, night, inside the same storeroom. Two people stand at a tidy steel shelf, seen at chest height. The frame ends just above their shoulders, so no face is visible.
On the left, a storekeeper in a plain navy blue work shirt, one hand resting on the orange parts box, which is closed and waiting alone in its own open shelf space at waist height. The other hand makes a calm, open gesture toward the box.
On the right, seen from behind, a mechanic in an orange high-visibility jacket with plain reflective bands, holding one small rugged black handheld computer at the side, its screen turned away from the camera.
On the shelf edge right under the box, one plain blank white label. The other shelf spaces hold plain closed boxes, in order.
Cool overhead light, one warm amber lamp on the orange box, which is the center of attention. Calm, prepared, friendly mood.
Exactly two people, two hands each, five fingers on each hand. No faces, no text, no barcodes, no numbers, no logos, no readable screens.
```

Check: same orange box as E, closed · no faces · two correct people and hands · one blank label under the box.

### L · Scan at the bin (still image only)

```
Create one still image only. Do not generate a video.
Use the attached image as the exact reference for the storeroom, its steel shelves and light, and for the orange parts box. Keep the same box: same shape, same orange, same black handle.
Photorealistic industrial film still, 16:9, night, inside the same storeroom. Close view of one open shelf space with the orange parts box, closed, seen from the front, in the left half of the image.
Two plain blank white rectangular labels, flat, clean and facing the camera: one on the steel shelf edge right under the box, and one on the front of the box. Both are fully visible.
On the right, in the sharp foreground, one gloved hand of a mechanic with an orange high-visibility sleeve holds one rugged black handheld computer in portrait position. Its screen faces the camera almost straight on, with all four corners visible. The top edge of the device points toward the labels.
The screen has a tall 9:16 shape and is completely blank: one flat, even, light gray surface, lit from inside, with no icons, no reflections and no gradient. The hand holds the device by its sides and back; no finger or thumb covers the screen.
Cool overhead light, one warm amber lamp on the orange box. Box, labels and device are all in focus; the shelves behind are soft.
Exactly one hand, five fingers. No face, no laser beam, no text, no barcodes, no icons, no numbers, no logos.
```

Check: two blank labels, flat and complete · four corners of the screen visible and straight · nothing over the screen · same orange box, closed.

## Closing film: voices of the crew

Twelve short lines, five voices, one file per line. The code plays them on the film clock and lowers the music. Runway makes only the voices: no video, no music, no effects. The radio sound on some lines is added afterwards. The narrator (Kendrick) keeps the ending to himself, from 98.5 s.

Times are seconds of the finished film (2:10). "Max" is the room each line has before the next line or cut.

| File | Voice | Starts | Max | Line |
|---|---|---|---|---|
| `c01` | Reliability Engineer | 9.1 | 5.9 | B F P One A is above its vibration alert. We need to replace that bearing before it fails. |
| `c02` | Operator, radio | 16.2 | 6.8 | Operations confirms the window. Ten P M to six A M. B F P One B carries the load. |
| `c03` | Planner | 24.0 | 3.7 | Storeroom, maintenance: are parts and tools ready for tonight? |
| `c04` | Storekeeper, radio | 27.6 | 2.7 | Storeroom here. Bearing kit is reserved. |
| `c05` | Operator, radio | 31.2 | 3.0 | Pump is isolated, drained and locked out. |
| `c06` | Technician | 34.4 | 3.8 | My lock is on. Zero energy verified. Area secured. |
| `c07` | Storekeeper | 39.2 | 3.6 | Here it is. One thrust bearing kit, ready for you. |
| `c08` | Technician | 47.2 | 2.6 | Part scanned. Issued to the job. |
| `c09` | Technician | 53.2 | 3.6 | Tools are staged. We're ready to start. |
| `c10` | Technician | 73.6 | 4.5 | New bearing fitted. Photos and findings recorded. Work complete. |
| `c11` | Operator, radio | 81.0 | 6.0 | Locks removed. B F P One A is running normally. The system is back up. |
| `c12` | Reliability Engineer | 93.0 | 5.0 | Vibration is back to normal. The risk on B F P One A is mitigated. |

```
Create speech audio only. Do not generate any video, image, music or sound effects.
Before you generate, tell me the credit cost and wait for my approval.

I need 12 separate audio files, one per line, with 5 different voices from your voice catalog. English, natural American accent. These are professionals talking to each other at work during a night shift in a power plant. Calm, confident, brief. Not actors, not announcers, no drama. Close microphone, clean and dry: no echo, no room noise, no background, no breaths at the start.

Voices. Use the same voice for every line of the same character. Do not use Kendrick, he is the narrator.
- RELIABILITY ENGINEER: woman, about 40, clear, thoughtful, steady.
- OPERATOR: man, about 50, deep, calm, used to talking on a radio.
- PLANNER: woman, about 35, brisk, friendly, organized.
- STOREKEEPER: man, about 60, warm, helpful.
- TECHNICIAN: man, about 30, direct, practical.

Lines. Say exactly these words. Say the letters B F P one by one, then "One A" or "One B".
c01 RELIABILITY ENGINEER, concerned but calm, under 5.5 seconds: "B F P One A is above its vibration alert. We need to replace that bearing before it fails."
c02 OPERATOR, confirming, under 6.5 seconds: "Operations confirms the window. Ten P M to six A M. B F P One B carries the load."
c03 PLANNER, asking, under 3.6 seconds: "Storeroom, maintenance: are parts and tools ready for tonight?"
c04 STOREKEEPER, answering at once, under 2.3 seconds: "Storeroom here. Bearing kit is reserved."
c05 OPERATOR, factual, under 2.9 seconds: "Pump is isolated, drained and locked out."
c06 TECHNICIAN, careful, under 3.7 seconds: "My lock is on. Zero energy verified. Area secured."
c07 STOREKEEPER, friendly, under 3.5 seconds: "Here it is. One thrust bearing kit, ready for you."
c08 TECHNICIAN, brief, under 2.5 seconds: "Part scanned. Issued to the job."
c09 TECHNICIAN, ready, under 3.5 seconds: "Tools are staged. We're ready to start."
c10 TECHNICIAN, satisfied, under 4.4 seconds: "New bearing fitted. Photos and findings recorded. Work complete."
c11 OPERATOR, relieved but professional, under 5.8 seconds: "Locks removed. B F P One A is running normally. The system is back up."
c12 RELIABILITY ENGINEER, quietly proud, under 4.8 seconds: "Vibration is back to normal. The risk on B F P One A is mitigated."

First make only one short sample per character (c01, c02, c03, c04 and c06) so I can approve the 5 voices. After I approve, make the other 7 with the same voices.
Give me each line as its own file, WAV or MP3, named c01 to c12. Do not join them.
```

Check: exact words · same voice for the same character · one file per line, no music · each line under its limit · letters B F P clear.

## Opening film: the sound of the homes

Plan approved by Saúl on December 28 after hearing a test mix of scenes 1 and 2. The game plays it since b121 (`HOMES` in `index.html`). All sounds are in. The whole song (`m2`) plays in Arrival. Goal: the audience hears people who depend on electricity before they hear about the plant, so the trip in scene 6 has something to lose. It should feel like the first minutes of a thriller series: few sounds, close to the ear, and silence used on purpose.

**One idea holds it together: a breath.** An oxygen concentrator beside a bed is the first sound of the film, alone, over black. It comes back in the trip, when everything else goes quiet, and in "Nothing happens". Nobody explains it. The audience understands that it needs power.

Rules:

- Kendrick's recordings, their times and the scene lengths do not change. Voices are heard only in his pauses. Under his voice there are only effects, very low.
- Homes stay lit and the concentrator never stops, not even in the trip. The story is lost generation and replacement power, not a blackout.
- No medical alarm, no person in distress. Some people in the room live with these machines.
- All voices, stations and music are invented. No real broadcaster, song or brand.
- Heard only on the one screen that has the sound (`narrHome`). It follows `scEl()`: Pause stops it, Resume and reload pick it up. If a file is missing, that sound is skipped and the scene plays as today. Phones download nothing.
- The words of each line also show small on the screen, with their source ("On the radio").

Times are seconds inside each scene. Kendrick speaks from 1.5 to 15.5 in scene 1, from 1.2 to 12.2 in scene 2, from 0.3 to 21.1 in scene 6, and until 28.6 in scene 12.

| Scene | Second | Sound | What it does |
|---|---|---|---|
| 1 · The cold, 5:42 AM | 0.0 | `h1` breath of the concentrator, alone; then very low under the scene | The first sound is a life that needs power |
| 1 | 4.2 | `h2` a furnace lights | Together with the first windows |
| 1 | 15.6 | `m1` country song on the radio, only its start without lyrics; low under the host, gone at 24 | The radio wakes the first home. It replaces the folk alarm |
| 1 | 15.9 | `h3` coffee maker, low, under the radio | |
| 1 | 16.8 | `l01` radio host (the recording lasts 7 s) | |
| 1 | 24.6 | `l02` daughter; one breath of `h1` just before her, then low | We learn whose breath it is |
| 2 · 6:00 to 7:00 AM | 12.7 | `h4` exercise music on a TV | |
| 2 | 13.8 | `l03` exercise instructor | "Breathe in" answers the concentrator |
| 2 | 20.0 | `l04` TV news anchor | The homes begin to overlap |
| 2 | 26.4 | `h5` busy kitchen: toaster, then water and plates | It is what stops at 32.0 |
| 2 | 28.6 | `l05` mother, after the news | The whole valley at once |
| 2 | 32.0 | All homes stop at once. About 3 s with one breath, the hum of the lines and "8 MW" on the screen | All of that hangs on 8 MW |
| 5 · The delivery, 7:15 AM | 18.9 | `w1` a man late for a call: his laptop is dead, he plugs it in: "Thank goodness for the power. I'm connected." Then 1.5 s of silence | Someone gives thanks for the power right before it is in danger |
| 6 · The night it broke, 3:17 AM | 2.95 | The trip, as today | |
| 6 | 11.0 | Alarm and machines gone. `h1` alone, low, under Kendrick | Someone is asleep and does not know |
| 6 | 21.2 | The breath alone, closer. `l06` (night radio) is not used: it repeats what the narrator has just said | The silence does the work |
| 12 · "Nothing happens" | 26.0 | `h1` alone, low under the narrator, clear from 28.9 s, and 6 s into scene 13 | The same breath. This time nobody noticed anything |

Notes from the test:

- `h1` arrived as a steady motor without breaths. The motor stays, very low; the breath (one every 3.9 s) is made by code. Saúl approved how it sounds.
- `x2` and `x3` (runner and voice assistant) are out, by decision of Saúl on December 28. The recordings also said "six fifteen", "eight degrees below zero" and "clear skies", but at that moment the screen shows 7:00 AM and −9°F, and it is snowing.
- Not used in these scenes: the milk frother (the coffee maker already says it) and the choral alarm, which may be tried softly in "Nothing happens".

### Voices (six lines, five voices)

| File | Voice | Max s | Line |
|---|---|---|---|
| `l01` | Radio host | 6.0 | Good morning, Salt Lake Valley. It's five forty-two, and eight below zero. Stay in, stay warm. |
| `l02` | Daughter | 4.5 | Morning, Dad. Your machine ran all night. Good. |
| `l03` | Exercise instructor | 4.5 | Arms up. Breathe in. And let it go. |
| `l04` | News anchor | 6.5 | Seven A M. Schools are open, roads are icy, and power demand is near its winter peak. |
| `l05` | Mother | 3.0 | Cocoa's ready! Grab your coat! |
| `l06` | Radio host, night | 6.5 | Half of a local power plant is down tonight. The utility is buying power to keep homes warm. |

```
Create speech audio only. Do not generate any video, image, music or sound effects.
Before you generate, tell me the credit cost and wait for my approval.

I need 6 separate audio files, one per line, with 5 different voices from your voice catalog. English, natural American accent. These are ordinary people and local broadcasters early on a very cold winter morning. Real and understated, not a commercial, no exaggerated acting. Close microphone, clean and dry: no echo, no room noise, no background.

Voices. Do not use Kendrick, he is the narrator. Do not imitate any real person or station.
- RADIO HOST: man, about 50, warm, relaxed, local radio. Same voice for l01 and l06.
- DAUGHTER: woman, about 40, soft, close, speaking to her father who is just waking up.
- INSTRUCTOR: woman, about 30, calm and encouraging, exercise class on TV.
- ANCHOR: woman, about 45, clear, brisk, local TV news.
- MOTHER: woman, about 35, cheerful, in a hurry, calling to the next room.

Lines. Say exactly these words.
l01 RADIO HOST, easy morning energy, under 6 seconds: "Good morning, Salt Lake Valley. It's five forty-two, and eight below zero. Stay in, stay warm."
l02 DAUGHTER, almost a whisper, relieved, under 4.5 seconds: "Morning, Dad. Your machine ran all night. Good."
l03 INSTRUCTOR, slow, following a breath, under 4.5 seconds: "Arms up. Breathe in. And let it go."
l04 ANCHOR, factual, under 6.5 seconds: "Seven A M. Schools are open, roads are icy, and power demand is near its winter peak."
l05 MOTHER, calling out, under 3 seconds: "Cocoa's ready! Grab your coat!"
l06 RADIO HOST, middle of the night, lower and more serious, not alarmed, under 6.5 seconds: "Half of a local power plant is down tonight. The utility is buying power to keep homes warm."

First make l01 and l02 so I can approve the tone. After I approve, make the other four.
Give me each line as its own file, WAV or MP3, named l01 to l06. Do not join them.
```

Check: exact words · each line under its limit · l01 and l06 sound like the same man · no music or room behind. The radio and TV sound is added afterwards, without credits.

### Effects (five files)

```
Create sound effects only. No speech, no singing, no video, no image.
Before you generate, tell me the credit cost and wait for my approval.

I need 5 separate audio files. Realistic, recorded close, inside a quiet home early on a winter morning. No music except in h4. No voices.
h1, 20 seconds, can loop: a home oxygen concentrator beside a bed. A soft low motor and a gentle, slow, regular puff of air every 4 seconds. Peaceful, someone is asleep. No beeps, no alarm, no coughing.
h2, 6 seconds: a home gas furnace starts. One click, a soft ignition, then warm air begins to flow through a vent.
h3, 8 seconds: a drip coffee maker finishing. Gurgles, a little steam, then coffee poured into a mug.
h4, 10 seconds: calm, simple, original music for a morning exercise class, heard from a television in the next room. Not similar to any known song.
h5, 8 seconds: a busy family kitchen. Toaster pops, microwave hums, water runs, plates, quick footsteps. No voices.

First make only h1 so I can approve it. After I approve, make the other four.
Give me each sound as its own file, WAV or MP3, named h1 to h5. Do not join them.
```

Check: no words in the background · h1 calm and regular, with no alarm · h4 original.

### Second step, only if the sound works: what we see

Today both pauses show the same street. In the first pause and the second one, four short close views could go with the sounds: the concentrator light beside a bed, coffee falling into a mug, the TV light on an exercise mat, a warm vent under a frosted window. Four still images, moved by code like the street and the control room, so no video credits. No faces and nothing readable in them. Prompts will be written after the sound is approved.

## Opening film: the community (eight still images)

Approved by Saúl on December 30, one by one. Made in the Runway app as still images, no video. The complete prompts are in the storyboard document that Saúl keeps. All of them ask for: one still image, photorealistic documentary film still, 16:9, winter in the Salt Lake Valley before dawn, cold blue outside and warm amber inside, the lower fifth simple for text, no brands, no readable text. References: `closing/window.webp` for the interiors, `opening/neighborhood.webp` for the exteriors.

| File in `opening/` | Scene and second | Heard with it | Changed afterwards, without credits |
|---|---|---|---|
| `kitchen` | 1 · 15.2 | Song, coffee maker, radio host | Dark spots under the cabinet and the numbers of the dial |
| `oxygen` | 1 · 0 (only its light) and 24.2, 6 · 21.2, 12 · 26.2 | A daughter; later only the breath | A brown stain on the grille, the digits of the flowmeter |
| `carehome` | 2 · 12.4 | Exercise class on TV | The window showed daylight: now it is before dawn |
| `crossing` | 2 · 22.1, 6 · 11.0 | News: "roads are icy" | The crossing street also had green: now it has red. A stop sign and the invented signs |
| `hospital` | 12 · 24.2 | "Nothing happens" | The word HOSPITAL on the canopy, made by code |
| `breakfast` | 2 · 26.0 | Kitchen | Nothing |
| `desk` | 5 · 18.6 and 28.1 | Late for a call (a man) | The first version showed a woman. `desk-call.webp` is his screen, drawn by code |
| `tower` | 5 · 25.5 | "The router's blinking, so the internet is up" | A little darker |

Check for any new image of this group: the hour outside the window, no medical equipment outside the father's room, traffic lights that do not contradict each other, natural hands, dignity.

## Opening film, scene 12: the planned inspection (one still image) — NOT approved, nothing generated

For January 26, from 18.6 s of scene 12: the last card ("Replaces the cracked liner") becomes a real person doing the work. Without it the scene stays complete with the photo of the plant. **Saúl confirms the technique first, then the credit cost Runway shows, then generates.** One still image, no video.

Reference: `opening/tour-2.webp` (our own GT-1, same model as GT-2), so the machine is the one people have already seen.

```
Use the attached image as the exact reference for the machine: same industrial gas turbine, same ring of combustion cans with round bolted covers, same enclosure walls, walkway and handrails. Do not redesign the equipment.
One still image, photorealistic documentary photograph, 16:9. Tell me the credit cost and wait for my approval before you generate.
Scene: planned maintenance. The turbine is stopped and cold. On ONE combustion can the round end cover has been removed and rests on a clean padded mat on the walkway, with its bolts in a tray. All the other covers stay bolted.
One maintenance technician stands on the walkway beside the open can, seen from the side and slightly behind, calm and concentrated. The technician guides a thin flexible borescope into the opening with gloved hands. A small handheld viewer hangs from the neck strap with its screen turned away from the camera.
PPE: white hard hat, safety glasses, hearing protection, plain dark blue flame-resistant coverall, gloves, safety boots. A plain red lockout padlock on a closed valve handle nearby.
Light: a portable work lamp gives warm light on the hands and the open can; the enclosure stays cool and dim. Tidy work area.
Composition: technician and open can in the right half. The lower fifth and the left third are simple and dark for text.
No text, no labels, no numbers, no logos, no readable screens. No fire, no smoke, no steam, no sparks, no leaks, no damage to the casing, no second person, no extra hands or fingers.
```

Check before it goes in: one can open and only one, cover and bolts match the others, the borescope enters the open can, two hands with five fingers, PPE complete, nothing running.

The close-up of the green light is **not** generated: the film goes into our own picture of the concentrator and the light is drawn by code, so room and machine match exactly. 0 credits.

## Opening film, scene 2: the school (one still image) — NOT approved, nothing generated

For the news, "Schools are open": 20.0 to 22.1 s of scene 2, 7:00 AM on February 2. One still image, no video. **First the credit cost Runway shows, then Saúl's approval, then generate.**

Reference to attach: `opening/neighborhood.webp`, for the light, the snow and the mountains. A test with one of the photos Saúl sent (darkened, not in the repository) set the framing and the light. Those photos are only for the architecture (brown brick, pale stone, an entrance under a canopy): do not attach them. The school is invented, because the picture is public and shows children.

```
Use the attached image as the exact reference for the light, the colors, the snow and the mountains: same winter, same valley, same hour before sunrise.
One still image, photorealistic documentary film still, 16:9. Tell me the credit cost and wait for my approval before you generate.
Scene: an invented neighborhood public school in the Salt Lake Valley, Utah, at 7:00 on a winter morning, just before sunrise. Two-story building in brown brick with pale stone bands, a low arched parapet over the main entrance, and a wide canopy on brick columns. Every classroom window is lit in warm amber and the light falls on the snow in front of the doors.
The school day is beginning: the front doors are open, one adult staff member in a winter coat holds a door, and four or five students with coats, hats and plain backpacks walk in, small in the frame and seen from behind, faces not visible. One yellow school bus waits at the curb with its headlights on, seen from the side, its stop arm folded.
The walkway has been cleared and salted; there is fresh snow on the lawn, the roof edges and the bare trees. The snowy Wasatch mountains stand behind, dark blue. The sky is deep blue with the first pale light over the ridge.
Camera: eye level, straight on from across the street, 35 mm lens, level horizon, calm wide composition. The whole front of the school is visible. The roof line sits just above the middle of the frame, with the mountains and open sky above it. Entrance near the center. The upper right corner and the lower fifth are simple and dark for text: no lit windows in the upper third.
Exposure: dark but readable. The building, the snow and the walkway keep visible detail; the windows glow without burning out.
Mood: calm, safe, ordinary.
No text, no school name, no letters or numbers on the building, the bus or the signs, no logos, no flags with writing, no mascots, no banners. No falling-snow streaks, no fog, no sunlight, no blue daytime sky, no real or recognizable school, no close-up faces, no extra limbs.
```

Check before it goes in: it is still dark outside, all windows lit, no readable letters (the bus and the canopy most of all), natural hands and legs, nobody in danger near the bus.

## Video prompt for all shots

Replace TARGET: shot 2 "the combustor lit in amber", shot 3 "the pipe bends lit in amber", shot 4 "the oil-sampling valve lit in amber".

```
Animate this image as the exact first frame. 8 seconds, 16:9, one single take, no audio. Tell me the credit cost and wait for my approval before you generate.
Camera: one slow, smooth, continuous push-in toward TARGET, ending in a medium close-up, then hold still for the last 2 seconds. No cuts, no orbit, no shake.
All equipment stays completely still and rigid. Keep every bolt, pipe and flange unchanged. Nothing opens, rotates, bends, appears or disappears. Keep the lighting constant. Same exposure from first to last frame: do not darken.
All surfaces dry: no water droplets, no condensation.
No people, no text, no logos, no smoke, no steam, no fire, no sparks, no leaks.
```

Vibration or other effects are added afterwards, without credits.
