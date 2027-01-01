# Working on this repository

Static workshop game (GitHub Pages) for a live event on January 18, 2027. **`main` is the live game**: every merge publishes.

## Who does what

| Who | Does |
|---|---|
| Saúl | Decides, checks technical accuracy, runs Runway, merges |
| Claude | Writes prompts and code on a branch, processes clips, opens the pull request |
| Codex | Reviews every pull request: code, technical content of prompts, regressions. May propose fixes on its own branch |
| Runway | Makes images and clips from `tools/runway/shots.md`. Saúl starts it |

## How work moves

1. Claude adds or changes a shot in `tools/runway/shots.md` and opens a pull request.
2. Codex reviews it. Findings are answered or fixed before any credits are spent.
3. Saúl makes the still image, then the video, in Runway.
4. Claude checks the clip, prepares it for the web and wires it into the game in a new pull request.
5. Codex reviews. Saúl tests and merges.

One branch per piece of work. Two agents never push to the same branch.

## Rules

- Never commit to `main` directly and never merge. Saúl merges.
- Never run `generate`, locally or in Actions: it spends credits.
- Never put an API key in the repository. It is public.
- Small changes only. Keep existing screens, texts and formats unless the task says otherwise.
- Never test against the live Firebase database. Block external requests or set `localStorage.rrfb` to a local mock.
- Product text is in English. Raise `BUILD` in `index.html` when the game changes, and the `?v=` of `film.js` and `cinema.js` with it (`node --test tests/*.mjs` checks it).
- Equipment data (tags, readings, limits) comes from `ASSETS` in `index.html`. Clips and captions must match it.

## Review checklist for clips (`CLIPS` in `index.html`)

- If the file is missing or slow, the crew board appears as always.
- Plays on `#stage`, `#show` and the monitor in `#host`, only in round 1 (also over its concept card), once per game and window. Participant phones never download it.
- A clip that is not loaded yet still starts when it is ready (up to 10 s). Pressing the same crew again retries a failed clip or replays a finished one.
- The caption repeats the reading in `ASSETS` exactly.
- File under 6 MB, H.264, no audio track, labeled as AI-generated.

Run `npm test` in `tools/runway` when changing that folder. It uses a fake server and costs nothing.

Test facilitator features with the real buttons, starting from **Go** in the run of show. Setting the state by hand skips the concept card and hides bugs.

## Opening film (`cinema.js` + `film.js`)

- `film.js` shows four still images (`opening/` and the window of `closing/`) with depth, light, snow and live screens over the drawn opening. Everything readable on the screens is SVG written by code, never part of an image.
- `*-map.png`: red = depth, green = when each window lights up (street) or where the screens are (control room).
- The drawn opening is the backup: it stays whenever an image or WebGL is missing. Only a copy opened from a folder (`file://`) shows the images flat, because browsers do not let WebGL read them there. Keep all paths working. The trip and rewind scenes use the images only when both the street and the control room are loaded. If the plant photo is missing, the street dissolves straight into the drawing.
- Scene 4 shows the real plant with one silent clip (`opening/tour.mp4`: zoom, GT-1, HRSG-1, ST-1, BFP-1A, GSU-2), cut to the narrator: fire at 2.6 s, steam at 5, power at 7.6. Captions are code (`at` in `cinema.js`): move both together. The clip follows `clk()`, is kept whole in memory for a lost connection and is not used on phones. If it is missing or stalls, the drawn tour plays. Big screens ask for it as soon as they open (`Cine.preload`); if it arrives during the scene, it joins at the second where it should be. Browsers pause silent clips in a covered window and refuse `play()`: that is never final, the clip comes back when the window is seen or the stall ends. The console says "Plant video ready", loading, on hold or not available (`Cine.tour()`, sent with the narrator report). No readings or warnings there: round 1 keeps its surprise.
- `opening/tour-1.webp` to `tour-6.webp` are the first frame of each shot. `tour.toPics()` shows them with a slow push-in (`SHOTS`), without video. A screen above 2600 px wide always uses them: on an 86-inch 4K TV the clip stalled although the same laptop decodes it well. Other screens change to them when the clip fails, stalls or is not ready. The drawing is the last backup. If the clip is cut again, take the pictures again. The console says "Plant pictures ready".
- `Cine.note()` also counts long stops of the picture (over 0.4 s) and changes of screen size: a bad HDMI link or a TV that changes mode shows there.
- `plant.webp` is fitted to the drawn plant at camera `{x:1950,y:230,w:1620}` so the drawing can replace it at any moment. In scene 3 it stays behind the title, which sits low on the snow (`#cttl.low`). If that camera or the drawing changes, fit the photo again.
- Use `clk()`, not `performance.now()`, so everything stops on Pause.
- 4K TV: above 1920 px wide `fit()` keeps the 1920 layout and enlarges `#cine`, so the text stays readable. The film grain stays still and covers the screen once: a moving grain twice the size of a 4K screen flickered on an 86-inch TV. Do not add moving full-screen layers. The console shows the size and speed of the screen (`Cine.screen()`), and "Slow screen" under 20 frames per second. For the event set the TV to 1920 × 1080 at 60 Hz.
- Graphics reset (a TV connected or changing mode): the images are loaded again (`Film.lost`, up to 3 times) and the clip is reloaded after an error, up to 3 times; the drawing stands in meanwhile. The console keeps the "Last incident" (`Cine.note()`). While the clip is on, the drawing under it is hidden.
- Scene lengths live in `SD` in `index.html`; the narrator depends on them.
- The opening film (scenes 1 to 13, 5:03) has a fixed length, cut to the narrator. The slides after it (Who we are, The method, How we play) share the minutes given to their topic on the console (`sdur`, never under 60% of `SD`). **Go** on Opening story turns auto-advance on. Each scene ends 2 to 6 s after the narrator or its last movement; scenes 1, 2 and 5 are longer for the sounds of the homes. Raise `AGV` when the topics or minutes of `AG` change. Always ask `sdur(i)` for the length of a scene, not `SD`.
- `S.bld` is the version of the window that runs the game (`#host` or `#stage`). A big screen with an older one shows "Click here to reload it" (`#oldv`): twice a fix was judged on a window that had not been reloaded. "Last incident" says in which scenes the picture stopped.
- Nothing flashes. Alarms breathe slowly (`brth`, 2 s or more), the red mood is a still tint. A pulsing frame, a black cut or fast alarm lights looked like a faulty TV on an 86-inch screen, and can hurt people sensitive to flashes.
- `#cine.k4` (above 2600 px wide): lines and pipes move in steps, no filters inside the drawing, no steam, and slow camera moves (8 s or more) move the finished picture (`drift`) instead of drawing it in every frame.
- The story has its own dates (`DAY1`, `NIGHT` in `cinema.js`): last winter, February 2, 2026 at 5:42 AM; the following night, February 3 at 3:17 AM; February 4 at 10:17 AM, capacity restored 31 hours later; the rewind goes to January 13. The date of the event (console) is used only in Arrival. Never mix them.
- What is seen follows what is heard: in scene 2 the news is cut to its words (`l04`): "Schools are open" 21.1 s (`school`, in at 20.0), "roads are icy" 22.3 (crossing, in at 22.1), "power demand" 23.4 (the plant and "8 MW", in at 23.2). The homes come back at 26 and stop at 31.9, when only the plant and the breath are left; in scene 5 the numbers come with the words (742 at 4.5 s, 750 at 8.5, 8 MW at 10.7) and the call (18.6 s) shows a home.
- Little on the screen when people speak: `setHud({v:'cm'})` chooses the lines (c clock, t temperature, d demand, o output, m margin). Scenes 1, 3 and 5 have none.
- The concentrator is the thread. The film opens in the dark with its green light and ends on it: both use `HERO` (`f`, `d` of `Film.on`: another framing for one shot, with the light as the fixed point). At the end the room darkens and the light and the breath stay on, and the breath goes on 6 s into scene 13: the machine never seems to stop. Scene 12 lasts 37 s and scene 13 lasts 14 s for that pause. `oxygen.webp` is 2752 px wide because the camera goes in.
- The trip has one sound (the turbine runs down) and then almost silence. The boom, the shake and the sparks belong to the drawn backup only. The room of the trip and the room of "Nothing happens" move the same way (`z` 0 to .3 in 6.5 s).
- A home never looks as if it lost its power: at the end of the call the whole picture darkens at once, never a lamp first. At the end of scene 12 the green light and the breath never go out: only the room darkens.
- The community (`LAZY` in `film.js`, files in `opening/`): `kitchen`, `oxygen`, `carehome`, `school`, `crossing`, `hospital`, `breakfast`, `desk`, `tower`. `shots()` in `cinema.js` cuts them to the sound: `at` is the ms of the scene, the same clock as `HOMES`, so move both together. The next picture is loaded while one is on the screen and the others leave the graphics card (at most three at once, `Film.held()`); all of them wait compressed in memory. Changes during a shot go through `tune()`, so a picture that arrives late comes in as it should look by then. `fb` stands in when one is missing or late: `house` and `road` (closer framings of the street, same picture) or `home` (`closing/window.webp`).
- Crossing and oxygen are one picture each for the morning and for 3:17 AM (`NT`: less light, windows with green in the map go off, no traffic). The hospital is seen once, at 3:17 AM in scene 12, between the control room and the concentrator.
- Lights drawn over the pictures: `led` (machine, never fades with the picture), `call` (`desk-call.webp`, his screen, on at 31.2 s of scene 5), `beacon` (tower), `cars` (morning only). They have no layer while they are not used.
- A screen that joins or reloads in the middle of a scene gets the second of the scene (`Cine.show(i, at)`): the steps already past run at once, in order and without sound, and then the rest get their timers (`catchUp`).
- `film.js`: `house` and `road` share the picture of the street (`as`).
- `s05b` and `s12b2` are `s05` and `s12b` with one sentence cut in a pause ("Every hour. All week." and "Same failure."). The complete recordings stay in `voice/`.
- Opening clock: 5:42 AM, then 6:00 to 7:00 while demand climbs to 742 MW, 7:10 at the plant, 7:15 at the delivery. Trip night: 3:17 AM, then 3:25 when ST-1 has come down. Demand climbs "in under two hours".
- GT-2 trip in the opening: 750 MW, then 500 (GT-2 gone), then about 375 (ST-1 has less steam). Cost: 375 MW × 31 h × $210/MWh = $2,441,250. It is the gross value of the lost generation at the replacement price, not the bill for the power bought. The narrator says "an estimated two point four million dollars in replacement power": the label keeps those words and adds "gross value of the lost generation". Always label it as an estimate on screen. The round exercises still use their own figures; do not change them without Saúl.
- Homes stay lit after the GT-2 trip: the story is lost generation and the cost of replacement power, not a blackout.

## Closing film (`finale.js`)

- 2:10 in total: the job on BFP-1A, the APM scene, then a narrated ending of 31.5 s (`EPI`, `EPL`). `warp` gives the storeroom 3 s more than its film time.
- Real images (`closing/`, plus the plant and control room from `opening/`) replace the drawn 3D, shot by shot (`PS`). The 3D film stays as the backup: it plays if any image fails, on phones and in a copy opened from a folder. The titles, screens and ending are the same on both. The change from 3D to images happens only at a cut; the first seconds stay black while the images load. Big screens fetch all its files when the last round starts (`Finale.preload`).
- `*-map.png`: red = depth. In the control room, green = screens; the big screen shows the canvas `O.scr`. The work order and the permit are the same canvases the 3D film uses.
- Technician's screens are code (`devAt`), in the order of the real app: Issue Transaction, part, bin, quantity; then start, photos, comment, closing codes, completed. All labeled as simulated. The labels and the phone screen in `scan.webp` and `closed.webp` were drawn onto the image: change the data there too.
- The ending answers the opening ("eight degrees below zero", "they trust the heat will be there"). One recording, `voice/closing.mp3`, starts 1 s into it; `EC` (cuts), `SAY` (words) and the title times in `endAt` follow its words: move them together. It always plays with the film, on the one screen that has the sound (`narrHome`). Without it, its words are written on the screen.
- The crew speaks during the job (`LINES`: start, length, file, who, words, in seconds of the finished film). Files are `voice/c01.mp3` to `c12.mp3`; the operator and `c04` have a radio sound baked in. The words also show in the lower bar, so a missing file still reads. The music drops while someone speaks. The execution scene stays without voices on purpose.
- "What you practiced today" shows the crews and the names the players typed (up to 8 per crew, then "+N more").
- Job readiness moves to the left in the permits and tools shots, is hidden in the storeroom and leaves at 58.4 s so it does not cover the technician.
- Check new class names against `index.html`: `.ph`, `.fxa` and others were already in use.

## Narrator (`NARR` in `index.html`, recordings in `voice/`)

- Each cue is `[start ms, file, words, length s]`. The words must match the recording: the browser voice reads them when the file is missing or cannot play. To add a recording, save it as `voice/<file>.mp3`; then update its length.
- Two devices, two clocks: `S.sT` is the time of the screen in charge. `S.ck` names the screen whose clock wrote it, and `gNow()` is that clock seen from here (`ckSee` measures every screen with its heartbeats). A screen that takes charge moves `S.sT` and `S.fin` to its own clock first (`ckKeep`). When the second of the scene jumps on a screen, `secN` goes up and that screen places its picture and its voices again. A window reloaded in the middle of a sentence waits up to 2.5 s for the recording before the backup voice reads it. Never compare `S.sT` with `Date.now()`: with a laptop 1.6 s ahead the start of the sentences was cut.
- Recordings are decoded one scene ahead (`voxAhead`). A sentence up to 2.5 s late is said whole and the next ones wait for it. `cueLog` keeps the plan, the real start and end, and the reason when one did not play; the console shows "Voices heard — 19 of 19".
- Cues follow the scene clock (`scEl`): pause stops the voice, resume and reload pick the sentence up where it should be. Only the screen that has the sound speaks, and it keeps all the recordings in memory in case the connection drops.
- Scene 6 starts at 0.3, 4.35, 8.25 and 14.2 s so the cues do not overlap. Check start + length against the next cue and against `SD` when a recording changes.
- Scene 12: `s12c` starts at 20.6 s so "And on February third" is heard as the control room comes in (21.2 s) and "nothing happens" as the title appears (24.35 s) with the hospital. Move it if the title moves.
- All recordings are leveled to about -18 LUFS, peak under -1.5 dB. Level a new one the same way.
- One voice at a time. A late backup voice is read only if it ends before the next cue; otherwise the cue is skipped. A recording that starts silences the browser voice.
- `narrHome` names the one screen that tells the story. Only it downloads the recordings (compressed; each scene is decoded when it starts) and reports to the console through `narrator`. Participant phones download nothing.
- "Hear this voice" plays on the console and is disabled while the opening runs or is paused.
- The voice is AI-generated (Runway catalog); the console says so.

## Sound of the homes (`HOMES` in `index.html`, files in `homes/`)

- Radio, TV, family, heating and an oxygen concentrator (`h1`) in scenes 1, 2, 5, 6, 12 and the start of 13. The plan is in `tools/runway/shots.md`. The thread is the breath: it opens the film alone, stays when everything stops, and comes back in the trip and in "nothing happens".
- Same clock and same screen as the narrator (`scEl`, `narrHome`, `audible`). Pause, a new scene, Back and Restart stop everything; resume joins at the right second. Phones download nothing. It plays only when the narration is on.
- Three buses: `bed` (loop, level points `lv` in ms), `fx`, `vox`. `HMAMB` lowers the machine and wind sounds of the scene. Kendrick's files, times and volume do not change.
- People never speak over the narrator or over each other: a line waits for the one before it and is skipped if it cannot end by `to`.
- `h1` is an exact cycle of 6 breaths (23.22 s); `ph` moves the breaths. Keep the length if the file changes.
- Files are already mixed: radio and TV sound, room and level are baked in. A missing file is skipped. The console shows "Opening sounds ready — X/Y", what is missing and what is playing on that screen.
- `m1` (start of the song, no lyrics, already lowered for the host) wakes the house in scene 1. `w1` (late for a call) ends scene 5: "Thank goodness for the power. I'm connected.", then silence, then the trip. Its recording was cut: "seven fifty" (the clock says 7:15) and the greeting at the end.
- `m2` is the whole song in Arrival (`arTick`), 30 s and 45 s of pause. A music link in the console replaces it and `off` silences it. It does not need the narration.
- Homes never lose power: no outage, no medical alarm, nobody in distress.

## Plant output

`plantMW` in `index.html` gives the net MW for any set of tripped assets. Never add up the losses of each asset: A, B and C share train 1. Run `node --test tests/plant-model.test.mjs` after changing it. Direct losses, MWh, costs and scores per crew are separate and come from `ASSETS`.

## Phones (`#play`)

- `playFocus` keeps the screen on what needs an answer: the open step on your turn, the top after Submit, while waiting or coaching. It never moves the page while someone types, and only moves on a new round, status or step.
- During a round the crew card shows only the characters who play it. "See crew" opens the full list; it closes again on the next round. Pending work from earlier rounds stays visible to its owner.
- On phones the open step comes right after the status, and Submit right after the step.
- Round 1: evidence shared with the Reliability Engineer arrives closed, as "Waiting for your review". "Mark as reviewed" (`rev`) closes it as "Reviewed ✓" and the sender sees "Reviewed by RE ✓". Scoring stays closed until all of it is reviewed (`revGate`); a review cannot be undone and does not change the score. Evidence from an open seat is released by itself but still has to be reviewed.
- Arrival and Crew up: joined players see `hqCard`. Characters nobody has picked wait at Human Resources; each one picked is stamped HIRED and walks to the crew's area with the player's name. It follows `S.players` and auto-play, restarts nothing when the page redraws (delays come from the clock, `lag`), and leaves during the opening film so eyes stay on the big screen.
- Break (`S.hold==='break'`): joined players see `btRender`: countdown from the run of show and seven ideas acted by their own character, in SVG and CSS only. It waits while someone is typing, a new crew message is announced on the button, "See my crew and messages" opens the normal screen (pending work can be finished there) and it closes by itself when Round 3 starts.
- Memory: iPhone Safari closes the page when it runs out ("A problem repeatedly occurred"). On phones (`PHONE`: touch, coarse pointer and short side under 600 px, so a touch laptop at high zoom is not a phone) the opening uses the drawing without photos, the console monitor lays `#cine` and `#finroot` out at 400 x 225 and enlarges them, and clips are released after playing. If the console or stage still closes by itself, it comes back in calm mode (`CALM`): same controls, plain text picture, one tap to restore. Do not add full-size layers, `will-change` or preloaded media to `#host` on phones.
