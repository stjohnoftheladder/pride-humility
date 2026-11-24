# Mini game scorecard

Scores from the game critic (`.claude/skills/game-critic/SKILL.md`): a model
playing each mini game in a headless browser as a first-time player, scoring
1-10 on Navigation, Participation, Clarity, Feedback and Fun. Overall is the
mean. The good bar is overall 8.0 or more with no criterion under 7.

Rounds were played on rainbow's GPU through `tools/critic/session.mjs --gpu`
(about 60 fps), driven from Desktop-48 with `tools/critic/run.mjs`. Each round
used fresh critics that had not seen earlier rounds' reports.

## Summary

| Game | Link | Baseline | Round 2 |
| --- | --- | --- | --- |
| Hippodrome chariot race | `?hippodrome` | 4.4 | 3.2 |
| Hagia Sophia homily | `?sophia` | 4.2 | 5.6 |
| Harbour grain cart | `?play=harbour` | 4.4 | 5.0 |
| Aqueduct water gates | `?play=aqueduct` | 4.0 | 5.6 |
| Forum witnesses | `?play=forumConstantine` | 5.0 | 5.4 |
| Pantokrator hospital | `?play=pantokrator` | 7.0 | 7.2 |
| Stoudios scriptorium | `?play=stoudios` | 5.4 | 5.8 |
| Hagia Eirene choir | `?play=hagiaEirene` | 5.2 | 6.0 |
| Basilica Cistern lamp | `?play=cistern` | 4.2 | 4.0 |
| Baths of Zeuxippus | `?play=zeuxippus` | 3.4 | 4.4 |
| Mosaic Peristyle | `?play=mosaicPeristyle` | 5.8 | 7.4 |
| Milion route board | `?play=milion` | 6.2 | 6.4 |
| Augustaion procession | `?play=augustaion` | 5.4 | 5.8 |
| Chalke petition | `?play=chalke` | 5.0 | 6.6 |
| **Mean** | | **5.0** | **5.6** |

The `?play=` links were added for this work (before the baseline) so every
landmark can be reached directly; only `?sophia` and `?hippodrome` existed.

## Round 1: baseline (2026-11-24)

Common findings: most landmark links started the player facing away from the
work; nothing marked where to go next; walking a step too far silently ended
the activity; E with nothing in reach did nothing at all.

### Hippodrome chariot race (`?hippodrome`) · baseline · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 6 | 4 | 5 | 4 |

- **Navigation (3):** Nothing shows where the track is or which way to run it. With plain W (then W+A) I drove out of the starting area and into the stands, with no wrong-way cue. The wrecked Blue chariot has no marker, and the lap counter stayed at "LAP 1 / 7" for about a minute.
- **Participation (6):** The control strip is on screen from the first frame and the countdown is short, so you are driving in about 5 seconds. Lash works and its bar drains.
- **Clarity (4):** The opening line never says to race laps or which way to turn. The help hint shows within 7 paces, but E only works within 4.5 paces and below speed 3; E presses outside that gave no message. It took 4 tries to help.
- **Feedback (5):** The crash line, the greyed Blue chip, the running-order chips and the humble result card are good. Hitting walls, leaving the track and E out of range are silent.
- **Fun (4):** The crowd, spina and quadriga look great, and the humble result is a strong payoff. The race itself read as a car stuck in a corridor.

**Top 3 fixes**
1. Turn the chariot back toward the course with a "Wrong way" message, and mark the course. Raises Navigation and Fun.
2. Mark the fallen Blue driver, show the help prompt only within real range, and answer E with "Closer" or "Rein in first". Raises Clarity and Feedback.
3. Say the goal in the intro ("7 laps; keep the spina on your left") and mark each lap. Raises Clarity and Fun.

### Hagia Sophia homily (`?sophia`) · baseline · overall 4.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 3 | 4 | 4 | 4 |

- **Navigation (6):** You land in the nave facing the ambo, and "Leave Hagia Sophia · E" shows at the door. The way back is not shown once you walk away.
- **Participation (3):** After arriving you do nothing: the homily plays for about 35 s with line highlighting; there is no interaction in the nave.
- **Clarity (4):** A stale quest line shows in the church ("Carry the bread to Theodora quietly, then reach Hagia Sophia"). When the homily ends, "Stay as long as you like" and nothing happens.
- **Feedback (4):** The highlighting and the dome light are lovely. Leaving early shows the morning's arrival card without acknowledging the homily.
- **Fun (4):** Beautiful and calm, but passive.

**Top 3 fixes**
1. Replace the stale quest line in the church with "Listen to the homily · E at the door to leave". Raises Clarity.
2. Add one participation beat (a candle to light, at a stand in the nave). Raises Participation and Fun.
3. Mark the door once the homily ends, and acknowledge whether you heard it. Raises Feedback and Navigation.

### Harbour grain cart (`?play=harbour`) · baseline · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 5 | 4 | 3 |

- **Navigation (4):** The gold dock ring is small and far down the quay, and I never saw the porter. I got wedged against a crate or bollard six times; S only brakes and cannot reverse.
- **Participation (6):** The control strip and hint show at once, and I was pushing within 3 seconds. Steering is slow.
- **Clarity (5):** The goal is clear. Grain dropped while "speed 0.0" showed, unexplained. The humble choice was never found.
- **Feedback (4):** The HUD shows grain, speed, dock distance and the bell. Wedging is silent; sacks leaving show only in the percentage.
- **Fun (3):** The wedge-and-drain loop is frustrating; no delivery finished in 3 tries.

**Top 3 fixes**
1. Let S back the cart up slowly so a jam can be cleared. Raises Navigation and Fun.
2. Add a bump cue ("Grain is spilling: back off") and a tall marker over the dock and the porter. Raises Feedback and Navigation.
3. Show the porter prompt from farther away. Raises Clarity.

### Aqueduct water gates (`?play=aqueduct`) · baseline · overall 4.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 4 | 4 | 4 |

- **Navigation (3):** You start facing a blank wall, with every gate and the keeper behind you. "Walk to the labeled gates or witnesses" shows with no gate in view. Walking forward left the zone and ended the game.
- **Participation (5):** The controls are minimal (WASD, hold Space). Gate selection depends on exact position, and the basin colliders pin you at the edge.
- **Clarity (4):** Pressure shows as a number, but the band matters and the needle is out of view. The 100 s limit is not shown; a run ended "UNFINISHED" from the timer without saying so.
- **Feedback (4):** The basin water fills at your feet, visible only when you look down. "Supplied 1/3" updates.
- **Fun (4):** The gate-and-pressure loop is promising; not knowing where anything is made it a chore.

**Top 3 fixes**
1. Start facing the gates and mark the keeper and the next gate. Raises Navigation and Clarity.
2. Show the pressure band as a gauge in the HUD and a countdown. Raises Clarity and Feedback.
3. Show when the gate is in band (green) vs. out of band. Raises Feedback.

### Forum witnesses (`?play=forumConstantine`) · baseline · overall 5.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 6 | 6 | 5 |

- **Navigation (3):** The player starts facing the far wall and the crowd; the stage (Leontios, Menas, Anna, the purse) is 20 units behind. The prompt says "Walk to the labeled gates or witnesses" but no label is in view. Walking forward for about 2.4 s leaves the activity and drops you on the Pilgrim Way (three times).
- **Participation (5):** Controls are on screen and E/1/2 work once within 1.8 units, with a clear "E hear merchant / 1 Explain / 2 Accuse" prompt. The interaction radius is tight.
- **Clarity (6):** Intro line, the 4-accounts counter, and the merchant's "I do not yet know" refusal teach the loop well, and humble (1) versus accuse (2) reads as a real choice.
- **Feedback (6):** Each witness gives a quoted line and the counter ticks 1/4 to 4/4; the humble end shows "+3 grace" and a keepsake; proud ends with applause. No visible reaction on the figures.
- **Fun (5):** Gathering four testimonies is a nice small mystery, but the first 2 minutes are lost finding the stage and the payoff is only text.

**Top 3 fixes**
1. Start facing the stage. Raises Navigation.
2. Mark the next unheard witness and the purse in gold. Raises Navigation and Clarity.
3. Warn before walking out ends the activity. Raises Participation and Feedback.

### Pantokrator hospital (`?play=pantokrator`) · baseline · overall 7.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 6 | 8 | 8 | 7 |

- **Navigation (6):** The first view shows the beds, the patients and Theophano at once, the best start of the four. The table with the four items is out of view, the bed colliders trapped me on the east side of the beds until I found a gap, and the physician at the end has no pointer.
- **Participation (6):** E picks up, returns, serves and asks; the prompt names the nearest item or patient. Items are only 1.2 units apart with overlapping labels, so I took Bread instead of Cool water.
- **Clarity (8):** Theophano gives each patient's need and the order; the status line lists needs and tray; the two-item limit and spill messages are plain. The final 1 versus 2 is easy to read.
- **Feedback (8):** The tray rides in front of the camera, steadiness moves, running spilled the wine with a puddle, and patient replies and "+2 grace" close it well.
- **Fun (7):** Fetch-and-carry with a wobbling tray is a pleasant loop and the credit question is a good last beat; the fiddly pickup and the unmarked physician slow it.

**Top 3 fixes**
1. Make the targeted item clear (spread or highlight the four items). Raises Participation.
2. Mark the next patient, and Nikolaos once all three are served, in gold. Raises Navigation.
3. Show steadiness only while the tray holds something. Raises Clarity.

### Stoudios scriptorium (`?play=stoudios`) · baseline · overall 5.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 5 | 6 | 6 | 5 |

- **Navigation (5):** At spawn the desk and Ioannikios are at the left edge and nothing marks where to stand. From 2.2 units away, Space did nothing and gave no message.
- **Participation (5):** The ring is drawn on the page, so you must turn and tilt to see it; at the default view the HUD hides the page. The good window is about 0.26 s of a 1.2 s beat.
- **Clarity (6):** Prompts say what to do, and the blot choice is understandable. The ring is faint, and the 10 s blot timer starts with the elder about 6 units away.
- **Feedback (6):** Strokes n/8 and the wavering count update; the spoiled page and the proud end are clear. No distinct hit versus miss on the page beyond the counter.
- **Fun (5):** The blot moment is a good dilemma, but the ring is hard to read. The humble ending was reached up to "revealed" but ran out of time through tool latency, so it is unconfirmed.

**Top 3 fixes**
1. Show the timing ring where the player can see it, flashing gold in the window. Raises Participation and Feedback.
2. Mark the desk and Ioannikios in gold, and answer Space out of range. Raises Navigation and Feedback.
3. Give the blot more time (or pause it while the elder speaks). Raises Clarity and Fun.

### Hagia Eirene choir (`?play=hagiaEirene`) · baseline · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 5 | 5 | 5 |

- **Navigation (5):** Spawn looks at a blank wall; the singers and "Your place" are 4 units to the left, out of view. The lamps are tiny and dim.
- **Participation (6):** One key to start (E), then Space on your beats and 2 for a louder voice, all printed in the controls line. Extra presses are silent strays.
- **Clarity (5):** The status says "Listening · Your beat" even during the listen phase, and the key rule (stay silent on Kassia's beats) is only in the intro sentence. My timed run ended Proud; Humble unconfirmed through tool latency.
- **Feedback (5):** The in-time count updates and the end text is clear, but the beat lamps are barely visible. Misses and strays are not shown.
- **Fun (5):** A lovely cooperative-restraint idea, but with no visible beat cue and no "early / late" sense it feels like guessing.

**Top 3 fixes**
1. Start in the place facing the singers, with large lamps that show the beat. Raises Navigation and Feedback.
2. Say "Listen" during the first phrase and "Rest, Kassia sings" on her beats. Raises Clarity.
3. Show "early / late / over Kassia" when a press misses. Raises Feedback and Fun.

### Basilica Cistern lamp (`?play=cistern`) · baseline · overall 4.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 4 | 4 | 6 | 4 |

- **Navigation (3):** I never found the entrance on my own. After BEGIN you stand in a sunlit city street facing away from the cistern. Pressing W for about a second walks you out of the activity (to the road, then into the Forum game), with no warning. The way in is behind you: I only got in by walking backward (S) about 7 seconds to a "Carry the lamp below / approach E" sign between Ioannes and the lamp bearer. Past that sign it is nearly black, and I walked past Theodoros twice. I used 3 assists (position and yaw).
- **Participation (4):** The key line is complete (WASD, E, 2, Q, R) and E works. But the lamp clock runs in real time during the long first walk, and the entrance sign is not an obvious next step.
- **Clarity (4):** "Follow the echoes along the dark rim" is a nice premise. The readout "Echo from the far wall: louder / fainter" flipped between louder and fainter along a straight walk, and I could not turn it into a direction. Nothing says that walking out of bounds ends the game. The "Share the lamp, walk at his pace to the exit" step is clear once reached.
- **Feedback (6):** Good moments: the oil counter, Theodoros' line about his lamp going out, the share-lamp text, and a kind failure message ("The lamp gutters out... Meters unchanged"). The lit rim, columns and lamp glow look good once inside. Weak points: the plaza before it looks nothing like a cistern, and the interior is too dark to read.
- **Fun (4):** I failed twice (oil to 0, once with Theodoros found and following but too far from the exit). Success looks winnable only if you already know the layout. The lamp-sharing idea is good.

**Top 3 fixes**
1. Spawn the player facing the interior, add a beacon at the entrance, and warn before walking out of the site ends the game. Raises Navigation and Clarity.
2. Replace "louder / fainter" with a visible cue (an echo marker on the rim that brightens as you near Theodoros); start the oil clock at the first step inside. Raises Clarity and Fun.
3. Raise ambient light a little so walls and columns read, and add an oil gauge bar. Raises Feedback and Participation.

### Baths of Zeuxippus (`?play=zeuxippus`) · baseline · overall 3.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 2 | 4 | 4 | 4 | 3 |

- **Navigation (2):** The start is an open plaza with no bath, basin, tap, mats or tiles in view; the nearest labels belong to other sites (the Milion, the Chalke). Anastasia is 6 m behind the spawn point and I found her only by walking backward. I never found the tap or the wet-tile mats in about 20 calls. Walking forward 1 to 2 seconds exits the site into the next one. I used 2 assists.
- **Participation (4):** The controls line is complete (hold Space at a tap, E mats / tiles / Anastasia, 2 take the basin). Pressing E or 2 away from any prop does nothing and says nothing.
- **Clarity (4):** The goal line is clear: "Warm the basin, cover the wet tiles, and see to Anastasia". How to do it is not: "Hold Space at a tap" needs a tap you cannot see, and "E mats / tiles" does not say where the mats are.
- **Feedback (4):** The only strong feedback is the failure branch: Anastasia "sways, and sits back down. 'One fall at my age ends my bathing.'" Nothing I did raised the basin temperature.
- **Fun (3):** I never reached the warming or the tile-covering, so I could not judge the core loop. The only play I got was fumbling for the props.

**Top 3 fixes**
1. Spawn the player facing the basin and tap, and mark each target (tap, mats, each wet tile, Anastasia) with a gold ring. Raises Navigation and Clarity.
2. Contain the area: a "leaving the baths" warning before the player crosses into the next site. Raises Navigation.
3. Answer every key: if E or 2 is pressed with nothing in reach, show a one-line hint, and show the basin temperature as a moving bar. Raises Participation and Feedback.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · baseline · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 6 | 6 | 5 | 5 |

- **Navigation (7):** A good first screen: you land at the head of a colonnaded court with a visible tile grid and Kosmas and Melania on it. "Walk onto a tile to turn it" works. I overshot the medallion ring and could not tell which tiles were mine; the tiles under my feet are hidden by the HUD panel. No assists.
- **Participation (6):** Playing within 10 seconds is possible. E turns the tile you stand on, and the status line reads "Your tiles aligned 1/8". The controls row has 7 items, which is long.
- **Clarity (6):** Kosmas' instruction is clear. I could not tell which of the 8 tiles I had done (no marker for an aligned tile).
- **Feedback (5):** The counter increments and Melania announces her border is done, but there is no sound or visual pop when a tile aligns.
- **Fun (5):** I aligned 2 of 8 tiles in about 75s of searching, and the mortar timer ran out. The turning loop is satisfying; I could not reach the choice at the master.

**Top 3 fixes**
1. Ring the tile you are standing on and mark aligned tiles; keep the bottom HUD from covering the floor ahead. Raises Feedback, Clarity and Navigation.
2. Make the 8 target tiles clearly distinct (lit unaligned, settled aligned) and shorten the controls row until the master step. Raises Participation and Clarity.
3. Add a short sound and a flash when a tile aligns. Raises Feedback and Fun.

### Milion route board (`?play=milion`) · baseline · overall 6.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 7 | 6 | 5 | 7 |

- **Navigation (6):** The board is a few steps ahead of the start, so the first W press reached it. Zosimos, who gives the only clue for the hard traveler, is 5 units east and is not marked on screen. I found him only with an assist (teleport) after R threw me out to the road.
- **Participation (7):** E turns the pointer and Space sends the traveler, and both are listed in the HUD. I was playing within about 10 seconds. The "ask" half of "E turn the board / ask" is not explained.
- **Clarity (6):** The goal line is clear. It never says which carving means what: the carved horses, dome, gate and "worn smooth" arms have to be matched to "the races", "the Great Church" and "the grain ships" by guessing. Nothing says that asking Zosimos is the humble path until after you guess wrong.
- **Feedback (5):** A wrong answer for the first traveler gives a soft "comes back, unsure" line. A confident guess for the third traveler ends the run as PROUD with no warning. Travelers walk off with no visible arrival. The humble ending (Zosimos's chalk, +2 grace) reads well.
- **Fun (7):** The riddle-matching is a good little puzzle and the humble payoff is satisfying. A newcomer who never finds Zosimos hits the proud ending on the third traveler and may not see why.

**Top 3 fixes**
1. Mark Zosimos with a gold ring and point to him from the board when the current traveler's arm is the worn one. Raises Navigation and Clarity.
2. Name the arms on the pointer, and warn before a guess on the worn arm ("you are unsure; ask Zosimos?"). Raises Clarity and Feedback.
3. Announce each traveler's arrival ("finds the Great Church" or "turned back"). Raises Feedback.

### Augustaion procession (`?play=augustaion`) · baseline · overall 5.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 5 | 6 | 6 |

- **Navigation (4):** The only direction is "Walk ahead of the cross to the people blocking the lane". It does not say where the lane is. My first honest tries walked past the crowd along the wrong line and took about 12 calls; one assist (teleport) to reach the bystanders. Nearby landmark signs also cover the screen.
- **Participation (6):** Once at the lane, "E ask to make room · [2] Push through" shows up and works. The controls line only says "WASD walk · E interact"; 2 (shove) and E on Sergios (pace) appear only as contextual prompts.
- **Clarity (5):** "Keep the group together" is only hinted at. Nothing says the procession will leave the slow walkers behind unless you ask Sergios to slow it, and he is easy to miss.
- **Feedback (6):** Each E gives a line and the HUD shows "together 6/6" and "lane open". After "lane open" the footer still says "Walk ahead of the cross to the people blocking the lane". The shove run gave a clear "together 1/6" and an arrival line.
- **Fun (6):** Shoving is quick and funny, and the humble ending is warm (+2 grace). The humble run is mostly a long wait.

**Top 3 fixes**
1. Mark the next bystander (then Sergios) with a gold marker, and update the footer once the lane is open to "ask Sergios to set the pace". Raises Navigation, Clarity and Feedback.
2. Start facing the lane and Sergios. Raises Navigation.
3. Give the humble path something to do while the procession walks (a visible "together n/6" over the group). Raises Feedback and Fun.

### Chalke petition (`?play=chalke`) · baseline · overall 5.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 5 | 6 | 5 |

- **Navigation (4):** W walks away from the front of the line while the clerk and gold ring are behind. I walked the wrong way twice, each losing about 10 seconds of a line that moves on a timer, and needed an assist to reach Photeine in time.
- **Participation (5):** The helper key for Photeine ([1]) and the proud shortcut ([2]) show only when you stand right next to the person. E does nothing at all if nobody is within 1.8 units, so "Your turn" followed by E gives silence. Presenting needs a spot about 0.3 units wide.
- **Clarity (5):** The goal "take your place and wait your turn" is clear. Photeine's role is not: nothing says she will be passed over, or that the humble choice is to help her before your turn.
- **Feedback (6):** The messages are good: the clerk skipping Photeine, the joint petition with +2 grace, "Wait your turn". "Your turn" appears but nothing says where to stand.
- **Fun (5):** The Photeine moment is the best beat, and the proud shortcut is instant. The rest is shuffling along a line, easy to miss the window.

**Top 3 fixes**
1. Let "Present your petition" work from anywhere near the clerk, and answer E with nobody close. Raises Participation and Feedback.
2. Mark Photeine from the start and spawn facing the line. Raises Navigation and Clarity.
3. Slow the clerk's calls so the humble window lasts long enough to find her. Raises Fun and Navigation.


## Round 2: after the first fixes (2026-11-24)

Fixes between rounds: `?play=` links; each activity faces its court on entry, warns at the edge, and answers E with nothing in reach; a gold marker over the next step in every landmark, the harbour porter and dock, the fallen Blue driver and Hagia Sophia's doors; gauges, tempo rows and early/late calls; the race's goal line, lap calls and off-course hints; the harbour cart backs off a jam; a candle stand in Hagia Sophia.

The Hippodrome fell (4.4 to 3.2): the new off-course hint flipped between left and right, and holding W still ran the straight into the end wall. Fixed for round 3 (the horses follow the course).

### Hippodrome chariot race (`?hippodrome`) · round 2 · overall 3.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 3 | 4 | 1 |

- **Navigation (3):** Holding W from the start drives off the end of the straight into a wall ("Off the course! Steer left (A)"). Several tries reached the track facing the wrong way and I never ran a lap.
- **Participation (5):** The key strip is on screen and the race starts about 5 s after the intro. Steering is touchy: 300-1200 ms holds swing the chariot out of the arena or into walls.
- **Clarity (3):** The intro (keep the spina on your left, seven laps) is good, but the recovery hint flip-flopped between "Steer left" and "Steer right" each time I corrected.
- **Feedback (4):** Lap counter, position chips and warnings update. Nothing visibly reacts to Shift. Once wedged against a wall there is no reset.
- **Fun (1):** In about 15 calls I never raced a rival or finished a lap.

**Top 3 fixes**
1. Keep the chariot on the course, or bring it back after a short time off course. Raises Navigation, Clarity and Fun.
2. Aim the hint at a point ahead on the course so it stops flipping. Raises Clarity.
3. Show the lash taking effect. Raises Feedback.

### Hagia Sophia homily (`?sophia`) · round 2 · overall 5.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 7 | 7 | 5 | 5 |

- **Navigation (4):** The intro line states the goals (listen, candle on your left at the gold marker, leave by the doors with E). The candle stand was fenced by standing worshippers, and the door marker is a small faint diamond; I never reached the exit in about 25 calls.
- **Participation (7):** Only WASD, look and E; "Light a candle · E" shows at the stand and "Leave Hagia Sophia · E" at the door.
- **Clarity (7):** The goals are plain and the homily text highlights word by word. It does not say whether lighting candles matters.
- **Feedback (5):** Lighting a candle gives a message and a visible candle in the sand. Grace and pride stay at 0.
- **Fun (5):** The atmosphere is the best of the four; the activity itself is a short walk and one button.

**Top 3 fixes**
1. Clear a lane to the candle stand. Raises Navigation.
2. Make the door marker larger. Raises Navigation and Feedback.
3. Show something for a candle lit or a homily heard. Raises Feedback and Fun.

### Harbour grain cart (`?play=harbour`) · round 2 · overall 5.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 5 | 6 | 4 |

- **Navigation (5):** A gold marker over Gregorios and a "dock N paces" counter point the way. The cart wedges easily between crates.
- **Participation (6):** Controls are listed and I was moving within 5 s. The opening text talks about Theodora and Hagia Sophia instead of the grain cart.
- **Clarity (5):** "Gregorios needs a hand · S to stop, then E to help" is a clear choice and helping works. Afterward the cart would not advance past 11 paces from the dock while grain bled away, unexplained.
- **Feedback (6):** Bump text, grain percent, bell timer and a clear end card all work.
- **Fun (4):** The first clean run down the quay is pleasing, but the crate maze makes most of the time hold-S and retry. I never delivered.

**Top 3 fixes**
1. Clear the choke point near the dock. Raises Fun and Clarity.
2. Make the first line match the activity. Raises Clarity.
3. Slow the grain loss while scraping. Raises Feedback.

### Aqueduct water gates (`?play=aqueduct`) · round 2 · overall 5.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 5 | 7 | 5 |

- **Navigation (5):** The gold marker over Eudokia is visible at the start; the labels overlap and look like clutter. I found the Mill lane gate only by strafing.
- **Participation (6):** WASD and hold Space at a gate; the gate prompt appears right at the gate. E near Eudokia once answered "Nobody close enough" because a gate was nearer.
- **Clarity (5):** The goal is set by the intro, but the pressure gauge is cryptic at first.
- **Feedback (7):** The gate lever moves, the reservoir falls, the count rises and the gauge turns green "in the band". The fail card is clear and kind.
- **Fun (5):** Holding Space while watching the band is a decent small loop; walking and searching dominate.

**Top 3 fixes**
1. Mark all three gates clearly. Raises Navigation.
2. Let E reach Eudokia even with a gate nearby. Raises Participation.
3. Mark gate completion with a chime. Raises Feedback.

### Forum witnesses (`?play=forumConstantine`) · round 2 · overall 5.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 5 | 6 | 6 |

- **Navigation (4):** "Walk to the gold marker" is good, but I ran past the first witness; the purse "behind the stall" is a spot on the ground with a tiny label, and I used an assist to finish. Labels swell to fill the screen at close range.
- **Participation (6):** WASD plus E, with 1/2 choices; playing within 10 seconds. E works only at about 1.8 units.
- **Clarity (5):** The hint said "Everyone is heard: go back to Leontios" at 3/4 while the marker still pointed at the stall.
- **Feedback (6):** Each testimony pops a line and the counter ticks; both endings change the meters. The ending is text only.
- **Fun (6):** The humble path (listen, find the purse, return it) is a small satisfying beat.

**Top 3 fixes**
1. Point the hint at the missing account. Raises Clarity and Navigation.
2. Keep near labels from filling the view. Raises Navigation.
3. Show the verdict in the scene. Raises Feedback and Fun.

### Pantokrator hospital (`?play=pantokrator`) · round 2 · overall 7.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 7 | 7 |

- **Navigation (7):** The scene reads at once, and the gold diamond and floor ring led me to Theophano. The "Edge of the Pantokrator Monastery" warning helped when I walked the wrong way.
- **Participation (7):** WASD plus E for everything is consistent. Table items about 1.2 units apart: I picked up bread by mistake.
- **Clarity (8):** Theophano names the order; the goal line tracks the next step ("Fetch Theophano's poultice from the table").
- **Feedback (7):** Strong text feedback and a clear spill message; the tray is barely visible at the bottom of the screen.
- **Fun (7):** Carry-with-care plus triage is a real small puzzle, and the physician question is a good humility beat.

**Top 3 fixes**
1. Space the table items farther apart. Raises Participation.
2. Hold the tray where it can be seen. Raises Feedback.
3. Make the proud branch visible in the ward. Raises Fun.

### Stoudios scriptorium (`?play=stoudios`) · round 2 · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 5 | 6 | 7 | 5 |

- **Navigation (6):** The desk and the elder are in view from the start. Reaching the elder during the 18 s wet-blot timer needed an assist once.
- **Participation (5):** The ring on the page is small; the HUD "Quill ●●●○ NOW" meter is the real cue. Six tempo-tap calls logged "Too early" or "Too late" (tunnel jitter may add to this).
- **Clarity (6):** The goal and the blot choice are clear; the wavering counter never says whether it matters.
- **Feedback (7):** "Clean stroke", "Too early: it wavers" and "Too late" are specific; the finished page shows the pale repair. Ioannikios's closing line is the best moment.
- **Fun (5):** The blot choice is good; the timing around it is mostly frustrating.

**Top 3 fixes**
1. A larger ring and a wider window. Raises Participation and Fun.
2. Make wavering count, or stop counting it. Raises Clarity.
3. Mark the elder when the blot is wet. Raises Navigation.

### Hagia Eirene choir (`?play=hagiaEirene`) · round 2 · overall 6.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 6 | 6 | 6 | 5 |

- **Navigation (7):** The view shows Romanos, Kassia and a ring for your place; about 700 ms of walking reached it.
- **Participation (6):** E begins, Space sings, 2 sings out. While singing, a huge "Your place" label and a lamp fill the view.
- **Clarity (6):** The beat row marks your beats and Kassia's rest. "2 sing out" is unexplained.
- **Feedback (6):** "In time", "Early" and "Late" calls appear and the counts update; the singers and lamps are hidden behind the label.
- **Fun (5):** The beat grid is easy on steady tempo (18/18 first try with taps), but it feels like a text exercise without the singers in view.

**Top 3 fixes**
1. Keep near labels from covering the view while singing. Raises Participation, Feedback and Fun.
2. Make the lamps the cue. Raises Feedback.
3. Explain "2 sing out" in the intro. Raises Clarity.

### Basilica Cistern lamp (`?play=cistern`) · round 2 · overall 4.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 4 | 5 | 3 |

- **Navigation (3):** The cistern is nearly black. The only cue to Theodoros is the "Echo ahead / to your left / behind you" text; the ripple on the water is a tiny speck. Four searches overshot him. Once lamp sharing started, nothing said where the exit was.
- **Participation (5):** The controls line is clear and I was walking at once. The echo reads relative to heading, so I had to turn and re-walk after every reading.
- **Clarity (4):** The intro says "ninety seconds of oil" but the HUD starts at 108 s. "2 claim at the exit" does nothing away from the exit. After finding Theodoros, the hint reverted to "Follow the echo… to the missing worker".
- **Feedback (5):** Finding him gave a clear line and a warm lamp-lit view. Both honest attempts ended "The lamp gutters out… Unfinished".
- **Fun (3):** Searching a pitch-black room by text hints and racing the oil to an unmarked exit felt like a chore.

**Top 3 fixes**
1. A visible ripple at the worker and a lit exit once he is found. Raises Navigation and Fun.
2. Keep the hint on "bring Theodoros out" after he is found. Raises Clarity.
3. Make the oil text honest. Raises Clarity and Feedback.

### Baths of Zeuxippus (`?play=zeuxippus`) · round 2 · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 4 | 5 | 5 | 4 |

- **Navigation (4):** The marker on the mat stack showed in the first screenshot; after a few turns I lost the stack, tiles and taps. The taps need you within about 1 m, with no cue when you are at the wrong spot.
- **Participation (4):** Hold-Space-at-a-tap fails silently out of range. The choice card offered only option 2; offering Anastasia the basin was E, not 1.
- **Clarity (5):** The goal line and hints step well (mat, wet tile, warm the basin, offer). It is not obvious the water cools while you walk to Anastasia, or that there is a time limit.
- **Feedback (5):** The tile counter, the temperature bar and Anastasia's lines react. "The attendant drains the basin" came twice with no warning.
- **Fun (4):** A good idea; the water cooled below the band on the walk to her and time ran out.

**Top 3 fixes**
1. Show the countdown. Raises Clarity and Feedback.
2. Widen the tap range. Raises Participation.
3. Slow the cooling and offer Anastasia the basin as choice 1. Raises Fun and Clarity.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · round 2 · overall 7.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 8 | 7 |

- **Navigation (7):** The floor, medallion, Kosmas and Melania are in view from the start, and the gold marker leads to the first tile. Tiles are 1.3 m apart with a 0.8 m reach, so standing between two gave "Nothing to use here".
- **Participation (7):** Turning a tile within about 10 s. Pressing E again on a set tile turns it past.
- **Clarity (8):** The goal is in the first banner; the HUD shows aligned n/8, Melania's border and a mortar countdown. The humble and proud options are clear.
- **Feedback (8):** "Gold meets the red line. 4 of 8 set." and "The tile settles flush" react to presses; Melania's border climbs live; the humble ending reveals the floor and gives +2 grace.
- **Fun (7):** A little puzzle with a moral twist; I would replay it for the other ending.

**Top 3 fixes**
1. Mark set tiles and warn before turning one past. Raises Feedback.
2. Mark the rocking tile. Raises Clarity.
3. Widen the tile reach a little. Raises Navigation.

### Milion route board (`?play=milion`) · round 2 · overall 6.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 7 | 7 | 5 | 7 |

- **Navigation (6):** The board and the gold marker are visible from the first frame. Zosimos is easy to overshoot, and pressing R to retry leaves you where you stood, not at the board.
- **Participation (7):** Controls are on screen and I was playing within about 10 seconds. E has two jobs (turn the board, ask Zosimos).
- **Clarity (7):** The pointer reads "north (carved horses)" and the traveler reads "seeks the races". I had to guess that carvings map to destinations. Running out of time ends with "UNFINISHED" and no summary.
- **Feedback (5):** A wrong point sent the groom astray and back with little to read. Pressing E to turn the board also flashed "Nothing to use here. Walk to the gold marker." even though the pointer turned. Labels overlap at the screen edges.
- **Fun (7):** Matching a pointer to a traveler and watching them walk off is a satisfying little loop, over in about 40 s if you play well.

**Top 3 fixes**
1. Say plainly when a traveler went the wrong way, and show Zosimos's answer. Raises Feedback and Clarity.
2. Remove the false "Nothing to use here" when E turns the pointer. Raises Feedback.
3. Make R put the player back at the start. Raises Navigation.

### Augustaion procession (`?play=augustaion`) · round 2 · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 6 | 7 | 6 |

- **Navigation (4):** The lane is a narrow colonnade, and I ended up facing or stuck against a wall in 4 of 6 attempts. After R the camera kept its stale facing toward a blank wall. The gold diamond is a small glint among the crowd.
- **Participation (6):** The prompts appear at the right moment ("E ask to make room · 2 Push through", "E Ask Sergios to keep the pace"). Many E presses answered "Nobody close enough to speak with".
- **Clarity (6):** The humble and proud choices are easy to read. The proud ending says Gerontios and Sophronia are "still far behind", yet the HUD said "together 6/6", which contradicts it.
- **Feedback (7):** The ask lines are warm and specific and the crowd visibly moves. The lane-open change and the "walking at the slowest pace" tag are easy to miss.
- **Fun (6):** Pushing through is mostly holding W; the humble path is nicer in spirit but slowed by steering in the colonnade.

**Top 3 fixes**
1. Make R reset the player's position and facing. Raises Navigation and Fun.
2. Make the marker over the next person easier to see, and name the next person in the prompt. Raises Navigation and Participation.
3. Make "together" agree with the ending text. Raises Clarity.

### Chalke petition (`?play=chalke`) · round 2 · overall 6.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 8 | 7 | 5 | 7 | 6 |

- **Navigation (8):** The queue, the clerk, the ring and the five petitioners are in front of you at the start, and the prompt switches as you step up to each one. I never had to hunt for anything.
- **Participation (7):** The controls are only E, 1 and 2 (plus WASD), and each prompt names the key.
- **Clarity (5):** The goal of hearing the others is not stated: the opening says "take your place and wait your turn". I waited, presented, and got "UNFINISHED: Photeine's request is still unheard" with no earlier hint. The second run's prompts did say "go back to her and help", but Photeine was called past first and nothing warned me.
- **Feedback (7):** The petitioners' voices carry the game. The proud option gives a clear ending. Both honest runs ended UNFINISHED with "Meters unchanged", which feels flat.
- **Fun (6):** Helping a woman who cannot write, or cutting the line, is moving. In practice the humble run is mostly waiting.

**Top 3 fixes**
1. Say the goal up front: hear the people ahead and help whoever cannot write. Raises Clarity.
2. Show when Photeine will be called. Raises Clarity and Fun.
3. Give a real line when you finish without helping. Raises Feedback.

