# Mini game flow scorecard

Scores from the flow critic (`.claude/skills/flow-critic/SKILL.md`): a model
playing each mini game as a first-time player to every ending it can reach,
and scoring 1-10 whether the game has a clear **Beginning** (place, goal,
why, first action, a start moment), **Middle** (visible progress, the choice
as a noticed moment, mistakes explained and recoverable), and **End** (an
unmistakable ending that says what happened, why, and what it cost), plus
**Friendliness** and **Feedback**. Overall is the mean. The good bar is 8.0
or more with nothing under 7. Each round uses new critics; one critic's
score can drift about a point from another's, so read trends.

Played on rainbow's GPU through `tools/critic/session.mjs --gpu`.

## Summary

| Game | Link | Baseline |
| --- | --- | --- |
| Hippodrome chariot race | `?hippodrome` | 7.2 |
| Hagia Sophia homily | `?sophia` | 6.2 |
| Harbour grain cart | `?play=harbour` | 6.4 |
| Aqueduct water gates | `?play=aqueduct` | 5.0 |
| Forum witnesses | `?play=forumConstantine` | 6.0 |
| Pantokrator hospital | `?play=pantokrator` | 7.4 |
| Stoudios scriptorium | `?play=stoudios` | 6.6 |
| Hagia Eirene choir | `?play=hagiaEirene` | 7.0 |
| Basilica Cistern lamp | `?play=cistern` | 6.0 |
| Baths of Zeuxippus | `?play=zeuxippus` | 6.4 |
| Mosaic Peristyle | `?play=mosaicPeristyle` | 6.8 |
| Milion route board | `?play=milion` | 6.4 |
| Augustaion procession | `?play=augustaion` | 6.0 |
| Chalke petition | `?play=chalke` | 7.0 |
| **Mean** | | **6.5** |

## Round 1: flow baseline (2026-11-26)

Common findings: clocks start while the opening line is still being read;
walking out of a court ended it in silence; several presses went unanswered;
a replay said "meters unchanged" without saying what the first finish gave;
in some games the proud choice was a button while the humble one was not.

### Hippodrome chariot race (`?hippodrome`) · flow baseline · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 8 | 8 | 5 | 8 |

**Beat sheet**
- **Beginning:** The opening names the drunk Greens' driver, "the whole city is watching", seven laps and "keep the spina on your left"; "THE MAPPA FALLS IN 2" means the clock waits for you. No cue for where to steer.
- **Middle:** LAP n / 7, your place, the faction order and a draining lash bar; "LAP 2 OF 7 · fourth" banners; "NAUFRAGIUM!" for the wreck, a gold diamond on the driver, and "S to rein in, then E to help him" naming both options. "Wrong way! Steer right (D)" is clear and recoverable.
- **End:** Humble: "THE RACE NOT FINISHED", the stands howl because a Green stopped for a Blue, +5 grace, the driver's ribbon, Mark 9:35. Proud: "THE DUST OF THE TRACK", +3 pride, 20 gold. Q, read as part of the lash key line, quit the race at once with no confirm.

- **Friendliness (5):** "SHIFT · lash Q · step down" reads as if Q lashes; steering over-steers easily.
- **Feedback (8):** Lash, lap and position banners, the wrong-way line and two very different endings.

**Top 3 fixes**
1. Ask before Q quits the race. Raises Friendliness and End.
2. Keep the wreck prompt up until you pass the post. Raises Middle.
3. Hide the gold toast behind the end card. Raises End.

### Hagia Sophia homily (`?sophia`) · flow baseline · overall 6.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 6 | 5 | 5 | 8 |

**Beat sheet**
- **Beginning:** The nave, Chrysostom at the ambo and the crowd; "Listen; light a candle at the stand just to your left (gold marker); leave by the doors behind you with E." The "Candles" label shows as a large grey bar at the edge.
- **Middle:** The homily highlights word by word for about 35-40 s; the candle gives a line. No choice or stakes. E means both "light" and "leave" by distance; one E too far from the stand walked me out mid-homily.
- **End:** Staying, then leaving: "The homily has ended…", then "You step out of Hagia Sophia with the homily still in your ears." No card or keepsake. Leaving early once showed the morning's "BEFORE THE SERVICE BELL" card.

- **Friendliness (5):** E leaves by accident near the door; the label is a grey slab.
- **Feedback (8):** Word-by-word highlighting, the candle line and the "homily has ended" line are good.

**Top 3 fixes**
1. A small, legible candle label. Raises Beginning and Friendliness.
2. Ask before leaving while the homily is still being read. Raises Friendliness and End.
3. A closing line that says what you heard and did. Raises End.

### Harbour grain cart (`?play=harbour`) · flow baseline · overall 6.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 7 | 4 | 6 |

**Beat sheet**
- **Beginning:** The last grain cart, the bell, and Gregorios struggling on the way; grain, speed, "ship 28 paces to your right" and the bell; markers over the porter and the ship. The bell runs while you read.
- **Middle:** "Gregorios needs a hand · S to stop, then E to help" names a real choice. "Hold S to back off" did not back the cart off. The cart overshoots the ring.
- **End:** Proud: "DELIVERY COMPLETE… You take the foreman's praise. Gregorios is still struggling back on the quay. (+4 pride)". Humble: "…bringing the grain aboard together. The foreman thanks you both." Failure: "The bell rings before your delivery." Clear text, over the live scene.

- **Friendliness (4):** S only brakes; the cart is fast to stop precisely; it can wedge on the porter or a crate.
- **Feedback (6):** Grain, speed, paces and bell are live; stuck states are silent.

**Top 3 fixes**
1. Let S back the cart up. Raises Friendliness and Middle.
2. Slow the cart near the ship. Raises Friendliness.
3. A thud and shake on a scrape. Raises Feedback.

### Aqueduct water gates (`?play=aqueduct`) · flow baseline · overall 5.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 5 | 4 | 4 | 6 |

**Beat sheet**
- **Beginning:** "Fill the mill, hospital and homes. A patron wants his fountain filled first." with the pressure gauge, reservoir, supplied 0/3 and a timer that runs while you read; "Walk to Eudokia the water keeper (gold marker)". The labels are large grey bars.
- **Middle:** Holding Space at the Mill gate filled it 18 of 18. After the mill, the hint went back to "Walk to Eudokia" and did not advance. Space off a gate was silent. The patron's fountain is never offered as a choice.
- **End:** Timeout: a one-line "UNFINISHED", with no reason or tally. No humble or proud ending reached.

- **Friendliness (4):** Easy to end up facing away from everything; small gate zones.
- **Feedback (6):** The counts and gauge respond; Space off a gate is silent; the ending is one line.

**Top 3 fixes**
1. Keep the hint advancing to the next gate. Raises Middle.
2. Answer Space off a gate. Raises Feedback.
3. A timeout ending that says what was supplied and what was missed. Raises End.

### Forum witnesses (`?play=forumConstantine`) · flow baseline · overall 6.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 5 | 6 | 5 | 7 |

**Beat sheet**
- **Beginning:** The square, the merchant, Menas and Anna are in view; "The merchant accuses Menas. Hear the witnesses and inspect behind the stall." and a "Next: hear Menas (gold marker)" line give the first target; no clock. The goal never says why it matters or that you will judge at the end.
- **Middle:** "n/4 accounts inspected" and the "Next:" line track progress. The verdict buttons (1 explain / 2 accuse) show at the merchant from 0/4, so I accused with no evidence and got the proud ending at once. The stall was hard to find; walking off the edge silently dropped me on the Pilgrim Way. Assists to reach the stall and Anna.
- **End:** Proud: "The crowd applauds your certainty. Menas protests… (+4 pride)". Humble: "You return the purse and explain the accident. Leontios apologizes; Menas is cleared… (+3 grace)". The figures do not react; the ending is text. Walking off ends it silently.

- **Friendliness (5):** Tight reach, easy to walk out of the square.
- **Feedback (7):** Every E answers with a quote and the counter ticks; wrong-spot presses explain themselves.

**Top 3 fixes**
1. Hold the verdict until all four accounts are in (or say "Hear everyone first"). Raises Middle and End.
2. Make the stall easy to find. Raises Beginning, Middle and Friendliness.
3. An ending line when you walk off, and people who react at the end. Raises End and Feedback.

### Pantokrator hospital (`?play=pantokrator`) · flow baseline · overall 7.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 8 | 6 | 8 |

**Beat sheet**
- **Beginning:** "Three patients wait. Learn what each needs, set the tray at the table, and carry it to the beds."; a status line of needs; "Ask Theophano what each patient needs (gold marker)". The clearest opening of the four. It does not say why the order matters.
- **Middle:** Needs fill in after Theophano, "cared for" per patient, steadiness while carrying. Theophano says the patron can wait; Andronikos asks for wine "quickly": a noticed choice. Spilling is clear and recoverable. Item reach is narrow; teleport assists for items and beds.
- **End:** Humble: "Gennadios and Maria were cared for first. Nikolaos thanks Theophano too… (+2 grace)". Proud: "Nikolaos praises you. Theophano says nothing and gathers her bowls." The credit choice shows as 1/2 buttons beside Nikolaos.

- **Friendliness (6):** Few keys, but item reach is tight.
- **Feedback (8):** Pickup, return, serve, spill and the end all answer at once.

**Top 3 fixes**
1. Widen the reach at the table. Raises Friendliness.
2. Say the order is yours to decide once the needs are known. Raises Middle.
3. A visible reaction at the end. Raises End.

### Stoudios scriptorium (`?play=stoudios`) · flow baseline · overall 6.6

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 7 | 5 | 7 |

**Beat sheet**
- **Beginning:** The page and exemplar are in view; "Copy the exemplar onto the page. Lay each stroke as the ring closes on its start." The quill meter runs and flashes NOW while you are still walking, so it reads as a clock.
- **Middle:** "Strokes n/8" and the quill bar; "Too early / Too late: it wavers". At stroke 5 the blot arrives with an 18 s countdown and a "2 Gild over the blot" button; the humble option is only a marker line, so the proud path is more visible. Reaching the elder took an assist.
- **End:** Humble: "This is the honest part of the page… (+2 grace)". Proud: "Under the gold, the blot remains, and only you know it." Failure: "The ink dried over the blot. The page is spoiled…". All three are clear cards; the repair or gilding shows on the page.

- **Friendliness (5):** Tight beat window, the meter runs before you are in place, tight reach at the elder.
- **Feedback (7):** Each Space answers with a call and a tone; the blot is loud.

**Top 3 fixes**
1. Show the humble choice as a button beside "2 Gild over the blot". Raises Middle.
2. Hide the quill meter until you stand at the page. Raises Beginning and Friendliness.
3. Widen the elder's reach. Raises Friendliness.

### Hagia Eirene choir (`?play=hagiaEirene`) · flow baseline · overall 7.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 7 | 7 | 7 | 8 |

**Beat sheet**
- **Beginning:** Romanos and Kassia are in view with lamps; the opening banner is long and gives away the whole choice. The clock waits for E.
- **Middle:** A listening phrase, then "Phrase 1/3" with a row marking your beats and Kassia's rest; "Listen first" if you sing early. 18/18 with steady taps. The choice is explained up front as text, with a "2 sing out" button.
- **End:** Humble: "The three voices resolve together… (+2 grace)". Proud: "Heads turn toward your voice. Kassia falls silent…" ("in time 18/18" beside it reads oddly). Failure: "The phrase fell apart. Listen again and enter with Romanos."

- **Friendliness (7):** Few keys and a forgiving start; a lot to read first.
- **Feedback (8):** Lamps answer every voice; calls and tones; the best feedback of the four.

**Top 3 fixes**
1. Cut the opening to two short lines. Raises Beginning.
2. Face the singers at the start. Raises Beginning.
3. Hide "in time" on the proud ending. Raises End.

### Basilica Cistern lamp (`?play=cistern`) · flow baseline · overall 6.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 5 | 6 | 5 | 6 |

**Beat sheet**
- **Beginning:** A worker is missing and the lamp lasts under two minutes: goal and stakes are clear. The oil drains from BEGIN while you read, the first target is only an echo direction, and the screen is nearly black.
- **Middle:** A 10-segment nearness bar and "Echo ahead / to your left / behind you" work once understood, but the bar can stay flat for 10 s while walking. The lamp whites out the view at walls. Finding Theodoros is a good moment with a clear line; after sharing, a marker leads to the exit. "Theodoros has lost your light. Go back to him" had no marker back to him. The proud option shows only at the exit.
- **End:** Failure: "The lamp gutters out. Ioannes brings a torch and leads everyone out", a clear card, with the stale "go back to him" line still up. Proud: "Ioannes writes in the survey that you explored the cistern alone. Theodoros is still in the dark. (+3 pride)". Humble not reached. Walking out of the cistern once ended it silently.

- **Friendliness (5):** Dark, pillars block the view, glare at walls.
- **Feedback (6):** His spoken line, the ripple and the nearness bar are good cues; E too early says only "Nothing to use here".

**Top 3 fixes**
1. Hold the oil until the first move, and show his glow from about 10 paces. Raises Beginning and Middle.
2. Mark Theodoros when he loses the light. Raises Feedback.
3. Clear stale lines at the end. Raises End.

### Baths of Zeuxippus (`?play=zeuxippus`) · flow baseline · overall 6.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 6 | 7 | 5 | 7 |

**Beat sheet**
- **Beginning:** Strong: "The basin is cold and the walk from the bench is wet. Anastasia waits on the bench with her cane", the basin readout with its comfortable band and the drain countdown, and "Cover the wet tiles first: take a mat from the stack at the gold marker". The clock starts at once.
- **Middle:** The tile counter and the degree readout move; the step prompts update in order. The marker was lost when I turned; the taps sit close enough that Space ran the wrong one; a 2 s hold overshoots to steaming. The 1/2 choice shows at the basin or near Anastasia, not together.
- **End:** Proud: "You settle into the warm basin and tell the attendant it is taken. Anastasia waits on the bench. (+3 pride)". Humble: "Anastasia lowers herself into the warm water and closes her eyes. Your own bath can wait." with her crossing visibly. Failure: "The attendant drains the basin before the bathers come in." Replays say "meters unchanged" without saying what the first finish gave.

- **Friendliness (5):** Easy to lose the marker; labels float in front of the taps.
- **Feedback (7):** Counters and step text change on every success; the mats and Anastasia's crossing show.

**Top 3 fixes**
1. Hold the drain clock until the first action. Raises Beginning.
2. Show both choices together at the basin. Raises Middle.
3. On a replay, say what the first finish gave. Raises End.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · flow baseline · overall 6.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 7 | 6 | 7 |

**Beat sheet**
- **Beginning:** Very clear: Kosmas and Melania in view, "Set the eight tiles around the medallion. Melania sets the border. Match each gold quarter to the red line on the bed", the counters, and "Walk onto the tile at the gold marker and press E to turn it". The mortar clock and Melania's border start before you act.
- **Middle:** A chime and "Gold meets the red line. n of 8 set" confirm each tile; a turn that is not yet aligned shows no new text. The rocking tile is a good mistake-and-recover beat; at the master both options show named.
- **End:** Humble: "You name Melania's border and point to the tile you reset. Kosmas: One floor, two hands… (+2 grace)" with the finished floor in view. Proud: "Kosmas praises the whole floor as your work. Melania stands back in silence. Your loose tile still rocks underfoot." Failure: "The mortar sets before the floor is finished."

- **Friendliness (6):** Big readable HUD; tight tile reach.
- **Feedback (7):** Chime and message per aligned tile, visible turning, the rocking tile and the finished floor.

**Top 3 fixes**
1. Answer every turn ("2 more turns" or a tick). Raises Feedback.
2. Start the mortar clock and the border at the first turn. Raises Beginning.
3. On a replay, say what the first finish gave. Raises End.

### Milion route board (`?play=milion`) · flow baseline · overall 6.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 7 | 8 | 4 | 7 |

**Beat sheet**
- **Beginning:** "Three travelers ask the way at mile zero. Turn the board until its pointer matches what they seek, then point the way." The first action and keys are named. The 120 s clock starts at BEGIN while you read, and the first view aims past the board.
- **Middle:** "Travelers on their way n/3", the traveler's wish and the pointer show progress; the arrival line comes 4 to 6 s after pointing, so Space feels unanswered at first. The uncarved third traveler, the "ask Zosimos" hint and the "press Space again to point anyway" warning make a well-made moral moment. Walking between board and porter cost about 25 s. Space away from the board is silent.
- **End:** Humble: "Pilgrim from Nicaea returns to thank Zosimos… (+2 grace)", with the pilgrim walking back; the HUD still read 2/3. Proud: "Widow sets off north on your word. Zosimos watches, unsure…". Timeout: "The square empties before every traveler finds the way." All three have a banner, a reason and a next step.

- **Friendliness (4):** The starting view hides the board; tight reach; Space away from the board says nothing.
- **Feedback (7):** E and Space change the pointer text; every ending is clearly worded; the arrival line is late.

**Top 3 fixes**
1. Start the clock at the first E, and face the board at the start. Raises Beginning and Friendliness.
2. Answer Space away from the board. Raises Feedback.
3. Say "pointed" the moment Space is pressed, and show 3/3 at the end. Raises Middle and End.

### Augustaion procession (`?play=augustaion`) · flow baseline · overall 6.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 5 | 7 | 5 | 6 |

**Beat sheet**
- **Beginning:** "A small procession crosses the square to the palace. Open a way through the crowd and keep the group together." Distance, together 6/6, lane cleared 0/4 and the next blocker show at once, with no clock; the first view shows the procession, the cross and the marker.
- **Middle:** Progress is clear. Each blocker steps aside with a line; Sergios sets the pace. "2 Push through to the front" sits beside "E ask to make room" but does not say what it costs. The procession finishes on its own even when you wander; idling at the start stalls forever with no ending.
- **End:** Humble: "The procession reaches the palace together. Gerontios takes your arm… (+2 grace)". Proud: "You arrive first, at the front. Gerontios and Sophronia are still far behind." No failure ending.

- **Friendliness (5):** No clock and a long hint make it relaxed; the view clipped into a wall; "Two gossiping clerks steps back".
- **Feedback (6):** Each E answers within 0.5 s; pushing shows in "together" falling but no visible stumble.

**Top 3 fixes**
1. A failure ending if the procession stalls too long. Raises Middle and End.
2. Name what pushing costs on its button. Raises Feedback and the moral moment.
3. Fix "steps" for plural blockers. Raises Friendliness.

### Chalke petition (`?play=chalke`) · flow baseline · overall 7.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 8 | 5 | 7 |

**Beat sheet**
- **Beginning:** "You carry a sealed petition. While you wait, hear the people ahead of you: one of them cannot write, and the clerk keeps calling past her." The queue, names, marker and keys are in the first frame; no clock.
- **Middle:** "n ahead of you" and "n/5 heard"; Photeine offers the choice as a visible pair (1 help / 2 claim a connection). Pressing 1 after she moved did nothing, silently.
- **End:** Humble: "The clerk breaks your seal and reads both requests… (+2 grace)". Unhelped: "Photeine walks away from the gate with her request still folded; no one spoke for her." Proud: "Your petition is taken first. Behind you, Photeine folds her request away." All endings say what happened and why.

- **Friendliness (5):** The queue moves every 8 to 10 s; the clerk is behind the starting view at your turn.
- **Feedback (7):** Hearing, helping, the counts and every ending answer within half a second; key 1 out of reach is silent.

**Top 3 fixes**
1. Answer 1 out of reach ("Photeine has stepped aside: walk to her"). Raises Feedback.
2. Keep Photeine marked until she is helped. Raises Middle.
3. Point to the clerk at "Your turn". Raises Friendliness.


## Round 2 (partial, 2026-11-26)

Round 2 means 6.5 (same as the baseline). Groups A and C scored: Hippodrome 6.4, Hagia Sophia 5.2, Harbour 6.6, Aqueduct 5.0, Cistern 6.2, Zeuxippus 6.6, Mosaic 7.6 (full blocks not recorded). Main asks from them: start the cistern oil, bath drain and aqueduct clocks at the first action; an ending card for Hagia Sophia; rename the race's humble card; keep the Mosaic marker on the next unset tile; a timeout reason on Mosaic. Groups B and D in full below; their fixes are in 01ba569.

### Forum witnesses (`?play=forumConstantine`) · flow round 2 · overall 6.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 6 | 6 | 4 | 7 |

**Beat sheet**
- **Beginning:** The intro names the place, the accusation and the plan ("hear the witnesses, look behind the stall, decide at Leontios: explain, or accuse"); "Next: hear Menas (gold marker)"; no clock. No cue for which way to walk.
- **Middle:** "n/4 accounts inspected" ticks; the 1/2 buttons at Leontios make the choice a visible moment ("I do not yet know…" for an early 1). The footer kept "E · Hear Menas" after he was heard. I lost the stall's marker behind pillars and used one assist.
- **End:** Humble: "(+3 grace)" and a fig, as text; the camera faced a pillar. Proud: "The crowd applauds your certainty. Menas protests the accusation." Replay: "Practice: meters unchanged (your first finish here was humble)", which is clear.

- **Friendliness (4):** No direction cue among walls and pillars.
- **Feedback (7):** Counter, hint and buttons are clear; E answers at once.

**Top 3 fixes**
1. An arrow toward the next target. Raises Beginning and Friendliness.
2. Change the prompt once a witness is heard. Raises Middle and Feedback.
3. A line on what accusing cost Menas. Raises End.

### Pantokrator hospital (`?play=pantokrator`) · flow round 2 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 7 | 6 | 8 |

**Beat sheet**
- **Beginning:** Very clear: the intro, the table, the beds and Theophano with a marker in the first view; "Ask Theophano what each patient needs (gold marker)"; no clock.
- **Middle:** The tray line is the progress bar; the cup rides on the tray; a spill is a clear failure and recovery; the wrong item gets the patient's need line. The credit choice shows as two buttons.
- **End:** Humble: "Gennadios and Maria were cared for first. Nikolaos thanks Theophano too… (+2 grace)". Proud: "Nikolaos praises you. Theophano says nothing and gathers her bowls." Walking out gave "You walk out of The Pantokrator Monastery with the work unfinished" after a small edge warning.

- **Friendliness (6):** The court edge is close to the table; turning overshoots.
- **Feedback (8):** Tones, the visible tray, status updates and per-patient lines.

**Top 3 fixes**
1. Ask before walking out of the court. Raises End and Friendliness.
2. Face Nikolaos and Theophano at the end. Raises End.
3. Make serving the patron first visible. Raises Middle.

### Stoudios scriptorium (`?play=stoudios`) · flow round 2 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 8 | 6 | 7 |

**Beat sheet**
- **Beginning:** "Copy the exemplar onto the page. Lay each stroke as the ring closes on its start." and "Walk to your page at the gold marker"; the clock waits for the strokes. The page sits low, partly behind the HUD.
- **Middle:** "Strokes n/8 · wavering n", the quill row with NOW, "Too late / Too early" calls. The blot arrives with a sound and two buttons: "Call Brother Ioannikios to see the blot" / "Gild over the blot", with a countdown. Choosing 1 brings his line, then Space lifts the ink.
- **End:** Humble: "This is the honest part of the page… 16 strokes wavered… (+2 grace)". Proud: "Under the gold, the blot remains, and only you know it." Failure: "The ink dried over the blot. The page is spoiled…".

- **Friendliness (6):** The page is hard to see; presenting needs several short walks.
- **Feedback (7):** Every Space gets a call and a tone; the blot has its own sound.

**Top 3 fixes**
1. Show the page larger. Raises Middle and Feedback.
2. Pause the blot countdown while the choice is open. Raises Friendliness.
3. Make wavering visible at the end. Raises End.

### Hagia Eirene choir (`?play=hagiaEirene`) · flow round 2 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 8 | 7 | 6 | 8 |

**Beat sheet**
- **Beginning:** "Listen once. Then sing with Romanos, and rest while Kassia answers." and "Stand in your place and press E to begin · 2 sings out louder, and turns heads"; the clock waits for E. "Turns heads" sounds like a reward.
- **Middle:** "Listening", then "Phrase 1/3", the row with the current beat, "REST: Kassia sings" or "sing with Romanos", and calls ("In time", "Early", "Late", "Over Kassia! Her lamp gutters").
- **End:** Humble: "The three voices resolve together… (+2 grace)". Proud: "Heads turn toward your voice. Kassia falls silent…". Failure: "The phrase fell apart…", without saying what went wrong.

- **Friendliness (6):** The singers sit at the screen edges and the lamp swell covers the view.
- **Feedback (8):** Sound per tap, lamp swell and color, calls and the row answer at once.

**Top 3 fixes**
1. Center the singers and shrink the lamp swell. Raises Friendliness and End.
2. Say what "sing out" costs. Raises Beginning and Middle.
3. Say on the failure what went wrong. Raises End.
### Milion route board (`?play=milion`) · flow round 2 · overall 7.6

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 8 | 7 | 7 | 8 |

**Beat sheet**
- **Beginning:** The banner, 0/3, the pointer, the first traveler's wish and a 120 s clock that waits until the first E or Space; the gold marker is visible.
- **Middle:** "n/3 on their way" and the live pointer readout; "E turn the pointer, Space point X toward Y". The widow's uncarved request asks you to consult Zosimos or point anyway; his answer fixes it. A wrong point says "Watch: he will come back to ask again" and he does. Right versus wrong is not clear until the traveler arrives.
- **End:** Humble: "(+2 grace)", Zosimos's chalk and the pilgrim's thanks. Proud: "sets off north on your word. Zosimos watches, unsure". Timeout: "The square empties…" with no warning before it.

- **Friendliness (7):** Four keys on screen; walking between board and porter; labels cut off at the edges.
- **Feedback (8):** Every E and Space answered within half a second; no silent press.

**Top 3 fixes**
1. Show right or wrong as soon as Space is pressed. Raises Middle and Feedback.
2. Face the board after Space and after retry. Raises Friendliness.
3. Warn 15 s before the clock runs out. Raises End.

### Augustaion procession (`?play=augustaion`) · flow round 2 · overall 6.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 7 | 6 | 5 | 7 |

**Beat sheet**
- **Beginning:** Sergios, the crowd and "open a way through the crowd and keep the group together"; distance, together, lane cleared and the next blocker with a marker. "2 Push through" shows from the first moment at the same weight as the humble action.
- **Middle:** Each asked blocker "steps back with a nod" and the lane count rises; the push pill states its cost ("the slow walkers fall behind"), and "together" falls on the proud path. The view often wedged against the colonnade.
- **End:** Humble: "reaches the palace together. Gerontios takes your arm… (+2 grace)". Proud: "You arrive first… Gerontios and Sophronia are still far behind (+3 pride)". Walking on past the palace left the court with "You walk out of The Augustaion with the work unfinished" and no ending (twice).

- **Friendliness (5):** Wall-blocked views; walking past the palace exits.
- **Feedback (7):** Every E answers with a line and a counter.

**Top 3 fixes**
1. End the game at the palace gate when you arrive first. Raises End.
2. Keep the view on the lane. Raises Friendliness.
3. A failure when the group falls apart. Raises Middle.

### Chalke petition (`?play=chalke`) · flow round 2 · overall 6.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 7 | 7 | 5 | 7 |

**Beat sheet**
- **Beginning:** The queue and "You carry a sealed petition. While you wait, hear the people ahead of you: one of them cannot write…". The first actions shown were "E ask the clerk" (which only says "Wait your turn") and "2 Claim a connection".
- **Middle:** Each person's story plays on E; "1 Help her state her request" is a clear moment; ignoring her gives "The clerk calls past Photeine. She steps out of line, still holding her request." The queue moves on its own, so I heard 3 of 5.
- **End:** Humble: "The clerk breaks your seal and reads both requests. He calls Photeine back to the gate." Proud: 2 ended it in 0.6 s, naming Photeine to a player who had not met her. Unhelped: "Photeine walks away… no one spoke for her."

- **Friendliness (5):** The clerk's position was unclear at your turn.
- **Feedback (7):** Each E and 1 gave a clear line and a HUD change; the queue moved visibly.

**Top 3 fixes**
1. Mark the clerk at your turn. Raises Friendliness and End.
2. Offer "2 Claim a connection" only once you have heard someone. Raises Beginning and Middle.
3. Slow the queue while you listen. Raises Middle.
