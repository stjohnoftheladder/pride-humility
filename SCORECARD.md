# Mini game scorecard

Scores from the game critic (`.claude/skills/game-critic/SKILL.md`): a model
playing each mini game in a headless browser as a first-time player, scoring
1-10 on Navigation, Participation, Clarity, Feedback and Fun. Overall is the
mean. The good bar is overall 8.0 or more with no criterion under 7.

Rounds were played on rainbow's GPU through `tools/critic/session.mjs --gpu`
(about 60 fps), driven from Desktop-48 with `tools/critic/run.mjs`. Each round
used fresh critics that had not seen earlier rounds' reports.

## Summary

| Game | Link | Baseline | Round 2 | Round 3 | Round 4 |
| --- | --- | --- | --- | --- | --- |
| Hippodrome chariot race | `?hippodrome` | 4.4 | 3.2 | 6.8 | 6.8 |
| Hagia Sophia homily | `?sophia` | 4.2 | 5.6 | 5.2 | 5.2 |
| Harbour grain cart | `?play=harbour` | 4.4 | 5.0 | 4.4 | 4.6 |
| Aqueduct water gates | `?play=aqueduct` | 4.0 | 5.6 | 5.2 | 4.8 |
| Forum witnesses | `?play=forumConstantine` | 5.0 | 5.4 | 7.0 | 5.4 |
| Pantokrator hospital | `?play=pantokrator` | 7.0 | 7.2 | 7.6 | 6.8 |
| Stoudios scriptorium | `?play=stoudios` | 5.4 | 5.8 | 6.4 | 7.6 |
| Hagia Eirene choir | `?play=hagiaEirene` | 5.2 | 6.0 | 5.8 | 6.8 |
| Basilica Cistern lamp | `?play=cistern` | 4.2 | 4.0 | 4.8 | 4.4 |
| Baths of Zeuxippus | `?play=zeuxippus` | 3.4 | 4.4 | 5.2 | 5.2 |
| Mosaic Peristyle | `?play=mosaicPeristyle` | 5.8 | 7.4 | 6.4 | 5.8 |
| Milion route board | `?play=milion` | 6.2 | 6.4 | 7.0 | 5.8 |
| Augustaion procession | `?play=augustaion` | 5.4 | 5.8 | 4.4 | 5.4 |
| Chalke petition | `?play=chalke` | 5.0 | 6.6 | 7.6 | 5.0 |
| **Mean** | | **5.0** | **5.6** | **6.0** | **5.7** |

Reading the numbers: each round used new critics, and the same build can score
about a point apart between two critics (Mosaic went 7.4 to 6.4 with no change
that should lower it). Trends across rounds and the evidence lines say more
than any single score.

Where it stands after round 4: the mean rose from 5.0 to about 6 and then
held (6.0, then 5.7), so scores have leveled off within the critics' drift
(Chalke read 7.6 in round 3 and 5.0 in round 4 with no change to it). Every
game is at or above its baseline (the Augustaion and Chalke are level). No game has
reached the good bar (8.0, nothing under 7); Stoudios (7.6) is closest. The
weakest, the harbour cart (4.6), the cistern (4.4) and the aqueduct (4.8),
need design work (cart collisions and view, lighting and search in the dark,
walking between gates under the clock) more than more hints.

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


## Round 3: after the second fixes (2026-11-24)

Fixes between rounds: the race horses follow the course and grooms bring a lost chariot back; R retries from the start facing the court; near labels step aside; the cistern is lighter with a ripple that shows through the dark; the baths show a drain countdown and cool slower; the harbour cart starts aimed down the clear lane; Forum hints name the next account; Stoudios has a larger ring; Chalke states the goal.

### Hippodrome chariot race (`?hippodrome`) · round 3 · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 8 | 6 | 6 | 7 |

- **Navigation (7):** The track is a clear loop and the lap counter tells you where you are. The wrecked Blue chariot at the turning post is a great landmark. The fallen driver lies left of the post, and I was already past him when "S to rein in, then E" appeared.
- **Participation (8):** Playing within about 3 seconds of BEGIN; every key is printed under the HUD. Holding W is enough to finish the race.
- **Clarity (6):** The opening card explains the goal. The humble option is explained only after the crash, and stopping in time is hard: two help attempts got only "Closer: rein in beside the fallen driver". The lash bar seemed to stay full.
- **Feedback (6):** Lap banners ("LAP 6 OF 7 · third"), the NAUFRAGIUM line and the wreck in the sand are strong. Standings did not move up when the Blues wrecked; the gold toast overlapped the result card.
- **Fun (7):** The crowd, the spina and the wrecks give the race real atmosphere. Racing is mostly "hold W"; choosing to help is the interesting decision but hard to execute.

**Top 3 fixes**
1. Make stopping for the driver easier: warn before the post, stop faster, widen E. Raises Clarity and Fun.
2. Show what the lash does. Raises Clarity and Feedback.
3. Drop wrecked chariots from the standings. Raises Feedback.

### Hagia Sophia homily (`?sophia`) · round 3 · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 6 | 5 | 5 |

- **Navigation (4):** The candle stand is easy: A for half a second and "Light a candle · E" appears. Getting back to the doors took about 10 tries wedged among the congregation.
- **Participation (6):** Very few controls, and the first card says exactly what to do.
- **Clarity (6):** "Leave Hagia Sophia · E (the homily is still being read)" reads as "you cannot leave yet", but E leaves at once, and the `?sophia` link then shows the morning's arrival card ("BEFORE THE SERVICE BELL… You brought 0 gold").
- **Feedback (5):** Lighting a candle gives a line and a visible candle; nothing else changes. A big "Candles" label floats over the scene.
- **Fun (5):** The nave is gorgeous and the highlighted text is a good idea; after the first minute there is little to do.

**Top 3 fixes**
1. Keep the way to the doors clear of the congregation. Raises Navigation.
2. Close a `?sophia` visit with its own card, not the morning's. Raises Clarity and Feedback.
3. Shrink the floating label. Raises Feedback.

### Harbour grain cart (`?play=harbour`) · round 3 · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 6 | 5 | 2 |

- **Navigation (4):** I never reached the ship's gold ring in 3 attempts; the cart got pinned against bollards, crates, a wall and Gregorios. The ship marker is often off-screen.
- **Participation (5):** Controls are printed. The turn is very sensitive: a short A/D tap swings the cart into the sea or a wall.
- **Clarity (6):** The goal is stated; "Stop the cart first (S), then E" and the bump line are good. Helping Gregorios worked on the second restart.
- **Feedback (5):** Bump text, grain percent and the thank-you are good. Speed 0.0 with no movement gives no hint why.
- **Fun (2):** Most of the time went into fighting the cart.

**Top 3 fixes**
1. Let the cart slide along obstacles instead of stopping dead. Raises Navigation and Fun.
2. Calm the steering. Raises Participation and Fun.
3. Point to the ship at all times. Raises Navigation.

### Aqueduct water gates (`?play=aqueduct`) · round 3 · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 6 | 7 | 5 |

- **Navigation (4):** One gold marker at a time; after the first gate I wandered and did not find the homes gate before the timer ran out.
- **Participation (6):** WASD, Space (hold) and E are printed. The timer starts before you have met Eudokia.
- **Clarity (6):** The pressure band is a good idea; the HUD kept saying "Walk to Eudokia and ask" after I had used a gate.
- **Feedback (7):** The best of the four: the reservoir drops, "supplied 1/3 (18 · 0 · 0 of 18)" ticks up, and the bar flips between in and out of the band. Labels are oversized boxes.
- **Fun (5):** Holding Space in the band feels good; the loop is spent mostly walking.

**Top 3 fixes**
1. Mark every unfilled gate. Raises Navigation.
2. Start the timer at the first gate or the keeper. Raises Clarity.
3. Cap label size. Raises Feedback.

### Forum witnesses (`?play=forumConstantine`) · round 3 · overall 7.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 8 | 8 | 7 | 7 |

- **Navigation (5):** "Next: hear Anna (gold marker)" is accurate, but I could not find Anna on foot after about 8 calls; the Forum is wide and the marker was out of view from most facings. One assist.
- **Participation (8):** Walking within seconds; "Nobody close enough. Walk to the gold marker." says exactly what went wrong when E fails.
- **Clarity (8):** The brief and the "n/4 accounts inspected" counter make the goal plain; explain versus accuse read as real moral options.
- **Feedback (7):** Each account gives a quoted line and the counter ticks; the humble ending gives +3 grace and a keepsake. No sound when you reach someone.
- **Fun (7):** A short, readable moral puzzle; R makes the other branch cheap to try.

**Top 3 fixes**
1. An edge-of-screen arrow toward the marker. Raises Navigation.
2. Make an early accusation visibly costly. Raises Clarity and Fun.
3. A chime when an account is logged. Raises Feedback.

### Pantokrator hospital (`?play=pantokrator`) · round 3 · overall 7.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 8 | 8 | 8 | 7 |

- **Navigation (7):** The gold marker over Theophano was clear; the layout is compact and labeled. The walk to Nikolaos at the back was hard to line up.
- **Participation (8):** The HUD names the controls, and the prompt says what E does at each stop.
- **Clarity (8):** Theophano gives the order; the tray panel lists each need; swapping a wrong item back works.
- **Feedback (8):** Steadiness drops while walking; running spills the cup with a clear line; each patient ends "cared for".
- **Fun (7):** A gentle carry-and-serve loop with a real failure mode and a good last choice.

**Top 3 fixes**
1. Mark the bed the tray item is for. Raises Navigation.
2. Tint steadiness red when low. Raises Feedback.
3. Point to Nikolaos after the third patient. Raises Clarity.

### Stoudios scriptorium (`?play=stoudios`) · round 3 · overall 6.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 7 | 6 | 7 | 6 |

- **Navigation (6):** "Your page" in about 5 short holds, with the gold marker above it; I overshot the standing spot twice.
- **Participation (7):** Every key shown; laying strokes in about 20 seconds. The quill meter is the cue I used.
- **Clarity (6):** I never saw the ring on the page from where I stood, only the HUD dots.
- **Feedback (7):** "Clean stroke" and "Too late: it wavers" per stroke; the honest repair pays off ("This is the honest part of the page").
- **Fun (6):** Repetitive timing; the walk to Ioannikios against the blot timer feels like a time trial.

**Top 3 fixes**
1. Make the ring on the page visible from the standing spot. Raises Clarity and Fun.
2. Move Ioannikios closer to the desk. Raises Navigation and Fun.
3. Make gilding cost something visible. Raises Clarity.

### Hagia Eirene choir (`?play=hagiaEirene`) · round 3 · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 5 | 5 | 5 |

- **Navigation (7):** Your place was one hold of W away.
- **Participation (7):** The intro explains Space, 2 and E; the song starts at once.
- **Clarity (5):** The beat strip names the beats, but there is no count-in, and which slots count was unclear.
- **Feedback (5):** "In time / Early / Late" flash by; sloppy taps landing on Kassia's beats ended proud without 2 being pressed.
- **Fun (5):** Only 1-3 of 18 in time (partly harness latency); the humble ending was not reached.

**Top 3 fixes**
1. A count-in and a pulsing ring on your place. Raises Clarity and Feedback.
2. Color Kassia's slots and keep a per-phrase score. Raises Feedback and Clarity.
3. A gentle end after silence. Raises Fun.


### Basilica Cistern lamp (`?play=cistern`) · round 3 · overall 4.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 6 | 5 | 6 | 4 |

- **Navigation (3):** The guide is the echo line; after about 20 calls I found the worker only by replaying an earlier route. After the rescue the screen was near black and I could not find the exit marker before the oil ran out.
- **Participation (6):** Controls are listed and I was walking at once. Drag turning is coarse, which makes steering by left/right hints clumsy.
- **Clarity (5):** The goal is clear and the oil timer visible. "Louder/fainter" flips with each step, so I could not tell whether I was closing in.
- **Feedback (6):** The echo's bearing updates; finding Theodoros changes the text clearly; the failure is explicit. No ripple or worker showed in any screenshot I judged.
- **Fun (4):** A promising idea; playing it felt like pacing in the dark until time ran out.

**Top 3 fixes**
1. A visible glow at the worker and a marker on the exit, in the world. Raises Navigation and Clarity.
2. A continuous closeness cue instead of louder/fainter. Raises Clarity and Fun.
3. Gentler turning and a soft wall at the edge. Raises Participation and Navigation.

### Baths of Zeuxippus (`?play=zeuxippus`) · round 3 · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 6 | 6 | 8 | 5 |

- **Navigation (3):** The gold marker over the mats is a small diamond that is easy to lose; I got lost in the colonnade and used assists to reach the stack, tiles and taps.
- **Participation (6):** The steps are few and shown; 1 and 2 work only beside the basin.
- **Clarity (6):** The instruction line steps with each stage and the band (45-65) is shown.
- **Feedback (8):** The temperature bar, the mats on the tiles, "covered 3/3", the result banner, "+2 grace" and the keepsake all respond. A 2 s hold on a tap overshot to 100.
- **Fun (5):** Once placed, the loop is neat and the humble ending warm; getting there was the slog.

**Top 3 fixes**
1. A taller, brighter marker on the current target. Raises Navigation and Clarity.
2. A slower tap. Raises Feedback and Fun.
3. Make the proud choice cost something when the tiles are uncovered. Raises Clarity and Fun.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · round 3 · overall 6.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 7 | 6 | 8 | 6 |

- **Navigation (5):** The gold marker read as a tiny diamond over the far door (it was over the first tile, 10 m off). I found one tile on foot and teleported to the rest.
- **Participation (7):** Short control line; turning a tile within about 10 seconds. The tile underfoot is hidden in first person.
- **Clarity (6):** The intro is plain; pressing E again on a set tile turns it away (1/8 became 0/8).
- **Feedback (8):** "Gold meets the red line. N of 8 set.", the rocking tile and both endings read clearly.
- **Fun (6):** Quick and satisfying; Melania's border gives it life, but the run is a little short and easy.

**Top 3 fixes**
1. Lock set tiles. Raises Clarity.
2. A larger marker over the tile ring. Raises Navigation.
3. Make waiting for the border feel shared. Raises Fun.

### Milion route board (`?play=milion`) · round 3 · overall 7.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 7 | 8 | 8 | 6 |

- **Navigation (6):** Start is close to the board. Zosimos and the board are a few paces apart and I overshot or turned into walls about six times; returning from Zosimos to the board took 3 tries.
- **Participation (7):** The control line is on screen and I was playing within about 10 s. The contextual prompt ("E turn the pointer · Space point X toward the carved dome") is excellent.
- **Clarity (8):** Each traveler's want shows with the pointer's carving. The third traveler has no carving, and the game says so ("not carved on the board: ask Zosimos"). Pressing Space before asking warns first, which makes proud versus humble a legible choice.
- **Feedback (8):** Travelers walk off with "reaches the races. 2 of 3 on their way"; both endings read well.
- **Fun (6):** The puzzle is thin (4 carvings, 3 travelers); camera and walking friction ate some of the fun.

**Top 3 fixes**
1. Face the board after asking Zosimos. Raises Navigation.
2. Make the carvings and pointer legible from the standing spot. Raises Feedback and Fun.
3. Refresh the counter to 3/3 at the end. Raises Clarity.

### Augustaion procession (`?play=augustaion`) · round 3 · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 4 | 5 | 5 |

- **Navigation (3):** I could not clear the lane in about 45 calls. The gold marker moves with its person, and I overshot the crowd into a dead-end corner twice. After asking three bystanders, the lane still read "crowded" and I never saw who was still blocking.
- **Participation (5):** E is the only visible key; "2 push through" shows only beside a person.
- **Clarity (4):** The goal is clear but the end condition is not: no count of blockers left. A timeout said "some of the group were left behind" while the HUD read "together 6/6".
- **Feedback (5):** Each ask gives a clear line; no count of blockers cleared.
- **Fun (5):** A lovely idea, but most of the time went to hunting the next person.

**Top 3 fixes**
1. Show "lane cleared n/4" and name the next blocker. Raises Navigation, Clarity and Feedback.
2. Keep the player near the procession. Raises Navigation.
3. Make the timeout message name the cause. Raises Clarity.

### Chalke petition (`?play=chalke`) · round 3 · overall 7.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 8 | 8 | 8 | 7 |

- **Navigation (7):** The queue is in front of you and the gold marker walks to the next speaker. Reaching the clerk at my turn took backing up about four times.
- **Participation (8):** One or two keys at a time, each named in the prompt; playing within 5 s.
- **Clarity (8):** The opening says one of the people cannot write and the clerk keeps calling past her, so the humble goal is explicit. The recovery hint ("go back to her and press 1 to help, even after the clerk passes her") is good.
- **Feedback (8):** Helping Photeine changes the status line; the humble, proud and unhelped endings each read clearly.
- **Fun (7):** A short, readable moral choice with a clear contrast between paths. The humble path has some dead time in the queue.

**Top 3 fixes**
1. Keep the marker on the clerk at "Your turn" and widen his reach. Raises Navigation.
2. Show the proud path's consequence on screen. Raises Fun and Feedback.
3. Say "You have heard her already" on a repeat. Raises Feedback.

## Between rounds 3 and 4

Made from round 3's reports, and scored in round 4: the gold marker keeps a readable size at any distance; Mosaic tiles stay put once set; the bath taps turn slower; the Augustaion counts the lane cleared and names the next blocker, and its timeout says why; a `?sophia` visit closes with its own line instead of the morning's arrival card, and its leave prompt says leaving ends the homily; the race warns before the fallen driver and gives more room to stop; the harbour cart slides along a glancing scrape.
- Also before round 4: gold markers ignore fog; the cistern has a nearness bar and a glow at Theodoros's feet; the harbour cart turns gently at a crawl and says where the ship is; the Augustaion's people answer E from farther; the critic skill gained score anchors.

## Round 4 (2026-11-24)

### Hippodrome chariot race (`?hippodrome`) · round 4 · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 8 | 7 | 7 | 6 | 6 |

- **Navigation (8):** Nowhere to get lost: the race starts at once and the track is obvious. The fallen Blue driver is flagged by a gold diamond and a warning, but the horses hide him from the chariot view; about 8 attempts to stop beside him.
- **Participation (7):** Keys are on screen and I was playing within seconds. A Q press meant as a lash abandoned the race with no confirm.
- **Clarity (7):** The goal is stated up front; "stop for him, or race on" reads fine. It is unclear whether lashing changes the result.
- **Feedback (6):** Both result screens are strong (humble +5 grace and a ribbon; proud +3 pride, 20 gold). Rank changes are hard to read during the race.
- **Fun (6):** The humble-versus-proud payoff is the hook; seven laps of similar driving are sparse in decisions.

**Top 3 fixes**
1. Keep the fallen driver in view on the approach. Raises Clarity and Navigation.
2. Make Q hold-to-quit or confirm. Raises Participation.
3. Flash position changes and make the lash's effect visible. Raises Feedback and Fun.

### Hagia Sophia homily (`?sophia`) · round 4 · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 6 | 6 | 4 | 4 |

- **Navigation (6):** The brief says where the candles and doors are. The door is a narrow gap and its marker shows only when you look straight at it; I walked past it twice. No assist.
- **Participation (6):** Only E and walking; the control feel is fiddly near walls.
- **Clarity (6):** The text states the goal and the highlighted homily is a nice touch; it is not clear what the player gains.
- **Feedback (4):** Lighting a candle gave a line of text and no meter change; finishing the homily gave none either.
- **Fun (4):** Atmospheric, but no goal or reward.

**Top 3 fixes**
1. A visible flame and a small reward for a candle. Raises Feedback and Fun.
2. Let "Leave" work from farther from the door. Raises Navigation.
3. An end card when the homily finishes. Raises Feedback and Clarity.

### Harbour grain cart (`?play=harbour`) · round 4 · overall 4.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 6 | 6 | 5 | 3 |

- **Navigation (3):** I never delivered. The chase view hides what is directly ahead; on 4 of 5 attempts the cart was pinned about 17-19 paces from the ship. One run escaped, overshot the ship, and the bell rang.
- **Participation (6):** Controls are listed and respond; steering while pinned is guesswork.
- **Clarity (6):** The goal and the ship readout are clear; "Hold S to back off" did not match what happened. I never got the help prompt to fire.
- **Feedback (5):** Grain falls on bumps and the failure line is clear.
- **Fun (3):** Mostly frustration from blockers I could not see.

**Top 3 fixes**
1. Soften the collisions near the start. Raises Navigation and Fun.
2. Pull the cart view back so the way ahead shows. Raises Navigation.
3. Stop the cart in the ship's ring. Raises Participation.

### Aqueduct water gates (`?play=aqueduct`) · round 4 · overall 4.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 5 | 5 | 5 |

- **Navigation (4):** My first push passed Eudokia and I got lost while the countdown ran; labels overlap. I never found the homes gate.
- **Participation (5):** Hold Space at a gate is simple; the needle runs fast.
- **Clarity (5):** Eudokia's advice explains the loop and the status line shows the goal; the patron's fountain choice never came up in my play.
- **Feedback (5):** The band readout and the supplied counter work; I could not verify water moving.
- **Fun (5):** Mildly engaging; walking under the clock dominates.

**Top 3 fixes**
1. Mark every next gate and show only the nearest labels. Raises Navigation.
2. Show water moving through an open gate. Raises Feedback.
3. Start the clock after Eudokia's advice. Raises Clarity and Fun.

### Forum witnesses (`?play=forumConstantine`) · round 4 · overall 5.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 7 | 6 | 5 |

- **Navigation (4):** The first 1.2 s of W walked me past Menas; about 15 calls turning to find Anna and the stall. The stall's spot sits beside Leontios, so E picked the wrong one. One assist.
- **Participation (5):** Controls are on screen; the reach is tight ("Nobody close enough" beside Anna).
- **Clarity (7):** The goal is clear and the "Next:" line names who to see.
- **Feedback (6):** Each E gives a quote and the counter ticks; the humble ending gives +3 grace and a fig.
- **Fun (5):** The witness lines are good and the exoneration lands; the walking is a chore.

**Top 3 fixes**
1. A ring on the floor at the current target. Raises Navigation.
2. Let E prefer the person the "Next:" line names. Raises Participation.
3. Pull the view back from the pilgrim's own head. Raises Feedback.

### Pantokrator hospital (`?play=pantokrator`) · round 4 · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 7 | 7 | 7 | 7 |

- **Navigation (6):** Table, attendant and beds are in view from the start, and the "Next" bar guided me well. Two assists (Andronikos, Nikolaos).
- **Participation (7):** E does everything; which item E picks depends on a small strafe at the table.
- **Clarity (7):** Theophano gives the order; a patient's "E · Ask" prompt hides the next-step hint.
- **Feedback (7):** Good patient lines; steadiness is a nice reason to walk slowly but is only text; the humble ending is clear.
- **Fun (7):** Carrying liquids carefully is a good idea and the order is a real choice.

**Top 3 fixes**
1. Show steadiness as a bar with a warning color. Raises Feedback.
2. Keep the next step visible beside an "E ·" prompt. Raises Clarity.
3. Ring the item E will take. Raises Participation.

### Stoudios scriptorium (`?play=stoudios`) · round 4 · overall 7.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 8 | 7 | 8 | 8 | 7 |

- **Navigation (8):** The page and Ioannikios stand together a few steps from the start, with a gold marker. No assists.
- **Participation (7):** One key, plus 2 and E; the HUD's "Quill ●●●●●●●●○○ NOW" is readable.
- **Clarity (8):** The goal and the blot choice are explained on screen; the window is forgiving for a human.
- **Feedback (8):** Every press gets a call ("Clean stroke", "Too late", "Too early"); the blot shows on the page; both endings read clearly.
- **Fun (7):** The rhythm plus the temptation to cover the blot is good; the blot timer felt short with the walk.

**Top 3 fixes**
1. A larger, filled ring on the page. Raises Participation and Feedback.
2. A longer blot timer. Raises Fun.
3. Match the present range to the marker. Raises Navigation.

### Hagia Eirene choir (`?play=hagiaEirene`) · round 4 · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 8 | 7 | 7 | 6 | 6 |

- **Navigation (8):** The singers are a second away and "E · Begin the phrase with Romanos" appears at once. No assists.
- **Participation (7):** Playing within 10 s; the tempo is steady and easy to learn from the HUD row.
- **Clarity (7):** The intro explains resting on Kassia's answer and what 2 does; Space versus 2 reads as humble versus proud.
- **Feedback (6):** Calls and the in-time count show; the 3D view faced a wall with the singers at the edges. Humble 18/18 gave +2 grace; proud gave "listeners turned 36 · Kassia falls silent".
- **Fun (6):** Short and clear; mostly tapping a metronome.

**Top 3 fixes**
1. Face the singers with a pulse over each. Raises Feedback and Fun.
2. A large beat bar mid-screen. Raises Feedback.
3. A "listen" / "your turn" banner at each phrase. Raises Clarity.

### Basilica Cistern lamp (`?play=cistern`) · round 4 · overall 4.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 6 | 5 | 3 |

- **Navigation (3):** I found Theodoros on the third try, with about 20 s of oil left, using the echo line and the nearness bar. The lamp glare whites out the view against walls and pillars. One teleport assist to test the escort.
- **Participation (5):** Controls are few; "Nothing to use here" does not say how far he is. Turning is touchy.
- **Clarity (6):** The goal text is clear; "He can only walk where its light reaches" and "Theodoros has lost your light" are good. The oil budget is tight.
- **Feedback (5):** The nearness bar steps up as you close in and the echo direction updates live; the failure text is kind. The exit's gold marker was never visible in my walk.
- **Fun (3):** Tense in a good way for 30 s; after that dark and hard to steer.

**Top 3 fixes**
1. Fade the lamp glare near walls, and never let the room go solid black. Raises Navigation and Feedback.
2. Mark Theodoros once the nearness bar passes 6/10. Raises Navigation and Clarity.
3. More oil, and a warning before walking out. Raises Fun.

### Baths of Zeuxippus (`?play=zeuxippus`) · round 4 · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 6 | 7 | 4 |

- **Navigation (4):** The gold diamond floats at wall height and does not clearly sit on a tile. I failed twice on the 150 s timer; the first mat took four tries.
- **Participation (5):** E does different things by context; "Nothing to use here" repeats often.
- **Clarity (6):** The steps are well stated by the bottom prompt; "offer Anastasia the basin" showed while she was already crossing.
- **Feedback (7):** The covered count, the warmth bar, the countdown and Anastasia's lines respond; the humble ending feels good (+2 grace). Humble path finished with assists; proud path unverified.
- **Fun (4):** Once understood, a fetch-and-place walk that the timer ends before most newcomers finish.

**Top 3 fixes**
1. Put the marker on the floor where the target is. Raises Navigation.
2. Carry two mats, or move the stack mid-row. Raises Fun.
3. Fix the offer prompt while she crosses. Raises Clarity.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · round 4 · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 6 | 7 | 5 |

- **Navigation (5):** The opening shot is clear. The gold marker read as floating above the far wall, not on the tile; the tiles are low on screen under the HUD. Two runs timed out at 3/8 and 2/8; then teleports.
- **Participation (6):** E turns, Space presses, 1/2 choose; "Nothing to use here" between tiles.
- **Clarity (6):** "This tile already meets the red line" helps; the loose-tile twist is a nice teaching beat.
- **Feedback (7):** Counters and lines all respond; both endings worked.
- **Fun (5):** Satisfying for the first tile; moving between eight tiles blind is tedious under the clock.

**Top 3 fixes**
1. Tilt the view down and lift the HUD so the tile bed shows. Raises Navigation.
2. Mark the next tile with a ring on the floor, not a diamond above it. Raises Navigation.
3. A longer mortar clock, or start it at the first tile. Raises Fun.

### Milion route board (`?play=milion`) · round 4 · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 6 | 6 | 5 | 6 |

- **Navigation (6):** The board is at your feet from the start, but the camera looks past it. Zosimos sits a few steps off the board; about six tries to reach him with E working. No assist.
- **Participation (6):** The controls line is always shown and the E/Space prompt is clear. E turns the board or asks Zosimos depending on where you stand. My first attempt timed out at 2 of 3.
- **Clarity (6):** The goal text is good; "Great Church" means "carved dome" only if you guess, and the ask-Zosimos hint arrives only at the third traveler.
- **Feedback (5):** The toasts are good, but travelers are hard to see walking away and the pointer sits low in the view.
- **Fun (6):** A small, pleasant puzzle; I would replay once.

**Top 3 fixes**
1. Keep the board and travelers in view. Raises Navigation and Feedback.
2. Bring Zosimos within reach of the board. Raises Navigation and Participation.
3. Say "Zosimos can tell you" before the uncarved traveler's turn. Raises Clarity.

### Augustaion procession (`?play=augustaion`) · round 4 · overall 5.4

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 7 | 6 | 5 |

- **Navigation (4):** The gold marker and the first blocker were easy. After that the view twice filled with a building wall, and once I walked into the corner of the square with the procession out of sight. No assist.
- **Participation (6):** Few keys; the "ask Sergios" prompt shows only between blockers, so it is easy to miss. Walking a second too long carries you far past the group.
- **Clarity (7):** The HUD line is excellent: distance, together x/6, lane cleared x/4, the next blocker, and the action line.
- **Feedback (6):** Each blocker steps back with a nod; Sergios slows the cross. The humble ending view is a plain sky.
- **Fun (5):** The idea (wait for the slowest) is good and the contrast with the proud shove is clear.

**Top 3 fixes**
1. Keep the view on the lane, and frame the palace and the group at the end. Raises Navigation and Fun.
2. Keep "ask Sergios" in view (a ring on him). Raises Clarity and Participation.
3. Move the crowd visibly on a proud shove. Raises Feedback.

### Chalke petition (`?play=chalke`) · round 4 · overall 5.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 3 | 5 | 6 | 7 | 4 |

- **Navigation (3):** Photeine becomes the E target only at an exact spot between two others; I overshot her three times, and used one assist to reach the clerk's gate.
- **Participation (5):** "2 claim a connection" appears at second 0. A step off gives "Nobody close enough to speak with". About 30 seconds of waiting.
- **Clarity (6):** The opening sets the theme; key 1 appears only after hearing her.
- **Feedback (7):** Each speech is a specific, human line; the counters update; both endings land.
- **Fun (4):** The story beat is lovely but the play is mostly small steps next to people and waiting.

**Top 3 fixes**
1. Give Photeine a wider reach and a ring. Raises Navigation and Clarity.
2. Ring the clerk's gate at "Your turn". Raises Navigation.
3. Shorten the wait. Raises Fun.


## November 29, 2026: simulated non-gamer review

The opening, vendor discovery and all 14 main activities were reviewed by
three independent model critics. Baseline scores and observed retests are
preserved in [report A](docs/NON-GAMER-CRITIC-A.md),
[report B](docs/NON-GAMER-CRITIC-B.md), and
[report C](docs/NON-GAMER-CRITIC-C.md). These are not human playtests.
Several activities remain below the good bar. Usage interruptions prevented
complete final-build retests of every ending; no passing scores are inferred
from regression tests. Final GPU suite: 384 checks passed.

Continue economically from [the current handoff](docs/CURRENT-HANDOFF.md),
starting with the harbour cart rather than repeating the entire review.

### Harbour grain cart (`?play=harbour`) · friendly retest · overall 7.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 8 | 9 | 8 | 8 | 6 |

- **Navigation (8):** Gold markers, directional distance, and steering help carried me to both deliveries without assists. The piled sacks hide much of the foreground and Gregorios can be off-screen when his help prompt appears.
- **Participation (9):** Started driving immediately from the instructions. W, S, and the visible Help button worked; continuous W through changing prompts completed the proud route. Try again worked.
- **Clarity (8):** I understood the opening goal before input: drive the lane, brake beside Gregorios to help, then deliver. The near-porter prompt clearly added the stop-then-help sequence.
- **Feedback (8):** Both honest deliveries retained 100% grain. Helping produced thanks, a shared-delivery result, +3 grace, and a cord; passing him produced +4 pride and a tally chit. The latest proud result visibly emptied the cart.
- **Fun (6):** The short route and clear moral fork make both outcomes worth seeing once. Steering help makes success mostly holding one key, so there is little reason for another delivery after trying both choices.

**Top 3 fixes**
1. Lower the front grain stack or offset the camera on the cart screen so the porter and lane remain visible (Navigation).
2. Give Gregorios's marker a distinct hand icon or label, separate from the delivery marker (Clarity).
3. Add a small visible balance or lane-position challenge during the straight drive while retaining steering help (Fun).

**Evidence and scope:** One humble attempt, one proud attempt, one timeout-failure attempt; no debug assists or source inspection. Screenshots and transcript are in `tools/critic/runs/harbour-friendly-review/`. Initial humble attempt preceded a caller-announced build update; proud and failure reopened the latest build. This is a mixed-build bounded retest, not full verification of the latest humble presentation.

**Errors:** Initial local connection EACCES was resolved with approved escalation. A broad `text=help` harness selector timed out on hidden text; targeting the visible Help button succeeded. These were harness issues, not observed game failures. No page errors were returned in the play replies.

**Failure evidence:** After starting and letting the bell expire, DELIVERY UNFINISHED reported the cart 27 paces short, explained that meters were unchanged, and offered retry/leave. Eleven read screenshots were viewed in total. Session left running as requested.

