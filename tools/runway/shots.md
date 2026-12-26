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
