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

| Game | Link | Baseline | Round 2 | Round 3 |
| --- | --- | --- | --- | --- |
| Hippodrome chariot race | `?hippodrome` | 7.2 | 6.4 | 7.2 |
| Hagia Sophia homily | `?sophia` | 6.2 | 5.2 | 7.0 |
| Harbour grain cart | `?play=harbour` | 6.4 | 6.6 | 4.8 |
| Aqueduct water gates | `?play=aqueduct` | 5.0 | 5.0 | 5.6 |
| Forum witnesses | `?play=forumConstantine` | 6.0 | 6.0 | 6.8 |
| Pantokrator hospital | `?play=pantokrator` | 7.4 | 7.2 | 7.4 |
| Stoudios scriptorium | `?play=stoudios` | 6.6 | 7.2 | 7.2 |
| Hagia Eirene choir | `?play=hagiaEirene` | 7.0 | 7.2 | 7.6 |
| Basilica Cistern lamp | `?play=cistern` | 6.0 | 6.2 | 5.8 |
| Baths of Zeuxippus | `?play=zeuxippus` | 6.4 | 6.6 | 6.6 |
| Mosaic Peristyle | `?play=mosaicPeristyle` | 6.8 | 7.6 | 6.8 |
| Milion route board | `?play=milion` | 6.4 | 7.6 | 7.2 |
| Augustaion procession | `?play=augustaion` | 6.0 | 6.2 | 7.0 |
| Chalke petition | `?play=chalke` | 7.0 | 6.4 | 6.8 |
| **Mean** | | **6.5** | **6.5** | **6.7** |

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

## Round 3 (2026-11-26)

Fixes before this round: clocks wait for the first action (cistern oil, bath drain, aqueduct day, Milion); a card for a direct Hagia Sophia visit; the race's humble card renamed; the Mosaic marker moves to Kosmas and a timeout counts the tiles; Augustaion ends at the palace gate; Chalke offers 2 only after a hearing; a 15-second warning. Since this round (unscored): only 2 (sing out) counts as pride at Hagia Eirene; E and 1/2 on the Forum controls line; Pantokrator points to Nikolaos beside a served patient; "step back to your page" at Stoudios; Sergios named in the Augustaion opening and a falling-apart warning; a bell at your Chalke turn.

### Hippodrome chariot race (`?hippodrome`) · flow round 3 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 6 | 8 |

**Beat sheet**
- **Beginning:** Place, goal ("seven laps, spina on your left") and stakes in one card; "THE MAPPA FALLS IN 2" is a clear start moment. The key line is cramped, and "SHIFT · lash Q Q · step down" reads as if Q were the lash.
- **Middle:** Lap n/7, position and the faction order; the lash bar and "NAUFRAGIUM!" carry the drama. "Rein in now (S) to stop for him, or race on" names the choice but is easy to miss. The wrong-way hint flipped between left and right; the grooms put you back.
- **End:** Humble: "A GREEN STOPPED FOR A BLUE" (+5 grace, ribbon, Mark 9:35). Proud: "THE DUST OF THE TRACK" (+3 pride, 20 gold, Ecclesiastes 1:2). Both clear. Q twice stepped down with only "You hand back the reins".

- **Friendliness (6):** Q next to the lash hint; contradictory steering hints.
- **Feedback (8):** Wrong-way text, the wreck line, lap banners and position all answer at once.

**Top 3 fixes**
1. Split the key hint into "Shift: lash" and "Q twice: leave". Raises Friendliness.
2. A centered banner when the fallen driver is ahead. Raises Middle.
3. A short card when you hand back the reins. Raises End.

### Hagia Sophia homily (`?sophia`) · flow round 3 · overall 7.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 6 | 7 | 6 | 6 |

**Beat sheet**
- **Beginning:** Who is preaching, what to do (listen, light a candle on your left, leave by the doors behind you with E); the homily starts by itself. The markers were not in the first view.
- **Middle:** The homily highlights as it is spoken, about 40 s. The candle answers with a line. No choice moment and no meter change.
- **End:** Heard to the end: "THE WORD RECEIVED" (Luke 11:28) with working buttons. Early: "STEPPED OUT EARLY… He will preach again on your next visit." A slow second E repeated the confirm instead of leaving. Neither card shows a cost or gain; the old "homily has ended" line stayed up in the city.

- **Friendliness (6):** The congregation blocks the view; the leave confirm window is short.
- **Feedback (6):** Candle and exit answer in text; listening seems to count for nothing.

**Top 3 fixes**
1. Markers on the candles and doors in the first view. Raises Beginning.
2. Clear the stale "homily has ended" line in the city. Raises End.
3. A longer leave-confirm window. Raises Friendliness.

### Harbour grain cart (`?play=harbour`) · flow round 3 · overall 4.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 4 | 5 | 3 | 5 |

**Beat sheet**
- **Beginning:** The goal, keys and first action are clear. The bell runs while you read; the title banner is cropped.
- **Middle:** Grain, speed, ship distance with a direction word, and the bell. Gregorios's prompt appears when you are already on top of him. The cart jammed 15-18 paces from the ship against the quay edge, bollards and barrels in all four tries.
- **End:** Never delivered. Timeout: "The bell rings before your delivery. Try again; the meters are unchanged." as one line, with no reason.

- **Friendliness (3):** The cart wedges with no hint where the open lane is.
- **Feedback (5):** The numbers update; stuck versus free shows only in speed.

**Top 3 fixes**
1. Fix the quay collisions near the ship and prompt "Hold S to back out" when stuck. Raises Friendliness and Middle.
2. A guide line from the cart to the ship. Raises Middle.
3. A timeout that says what happened. Raises End.

### Aqueduct water gates (`?play=aqueduct`) · flow round 3 · overall 5.6

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 6 | 6 | 4 | 6 |

**Beat sheet**
- **Beginning:** The goal card is clear, with the gauge, reservoir, supplied n/3 and the clock. E at Eudokia answered "Nobody close enough"; the title banner is cropped.
- **Middle:** Holding Space fills a gate and the counts move. It is not clear the needle matters. Lane positions did not match guesses; the fountain filled with no count of its own.
- **End:** Proud: "The patron praises his fountain. Households still wait. (+4 pride)". Failure: "The reservoir ran short. Ask the keeper and try again." Humble not reached. Both one-line.

- **Friendliness (4):** Hard to find gates and the keeper.
- **Feedback (6):** Fills show in the numbers; the band text is readable.

**Top 3 fixes**
1. A ring and label on each gate and on Eudokia. Raises Beginning and Friendliness.
2. Name the patron's fountain as a choice when it is opened. Raises Middle.
3. Endings as cards. Raises End.

### Forum witnesses (`?play=forumConstantine`) · flow round 3 · overall 6.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 6 | 7 | 5 | 7 |

**Beat sheet**
- **Beginning:** The square and the people in view with a marker over Menas; the opening gives the goal and the choice; "Next: hear Menas". The controls line lists WASD but not E.
- **Middle:** "n/4 accounts inspected" and a new "Next:" line after each account. 1 and 2 pressed away from Leontios say nothing. Four assists to reach Anna, the stall and Leontios.
- **End:** Humble: "You return the purse… +3 grace" as text. Proud: "The crowd applauds your certainty… the purse still lies behind the stall", fair and clear.

- **Friendliness (5):** E not on the controls line; easy to lose the marker.
- **Feedback (7):** Every E answered with text and a new hint.

**Top 3 fixes**
1. Put E on the controls line, and answer 1/2 away from Leontios. Raises Beginning and Friendliness.
2. Help find Anna and the stall. Raises Middle.
3. Show the people reacting at the end. Raises End.

### Pantokrator hospital (`?play=pantokrator`) · flow round 3 · overall 7.4

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 8 | 7 | 8 | 6 | 8 |

**Beat sheet**
- **Beginning:** The patients and the table in view; "Ask Theophano"; E on the controls line. A good start.
- **Middle:** Needs fill in, steadiness shows, each patient answers. The credit choice shows both options. Standing by a served patient, the prompt said "E · Ask Lord Andronikos" instead of pointing to Nikolaos.
- **End:** Humble: "Gennadios and Maria were cared for first… +2 grace". Proud: "Nikolaos praises you. Theophano says nothing and gathers her bowls. +3 pride". Text only; the people were out of view.

- **Friendliness (6):** The stale patient prompt and an easy walk-out.
- **Feedback (8):** Pickup, serve and wrong-need cases answered at once.

**Top 3 fixes**
1. Point to Nikolaos once all three are cared for, even beside a patient. Raises Middle.
2. Larger item labels on the table. Raises Friendliness.
3. Show the reaction at the end. Raises End.

### Stoudios scriptorium (`?play=stoudios`) · flow round 3 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 6 | 8 |

**Beat sheet**
- **Beginning:** The exemplar and desk in view; "Walk to your page at the gold marker"; the quill meter reads clearly at the desk; no clock until the first action.
- **Middle:** "Strokes n/8" and a call per stroke; misses add "wavering" but do not stop progress. The blot brings both named choices and a countdown; 1 brings Ioannikios. A step off the desk hides the meter.
- **End:** Humble: "This is the honest part of the page… 39 strokes wavered… +2 grace". Proud: "Under the gold, the blot remains, and only you know it." Both clear and fair.

- **Friendliness (6):** A tight window and a small desk zone.
- **Feedback (8):** Every Space gets a call; the wet-ink timer and tags.

**Top 3 fixes**
1. A larger ring readable from any angle. Raises Friendliness.
2. Say "step back to your page" when off it. Raises Friendliness.
3. A closing line pointing to Ioannikios after the last stroke. Raises End.

### Hagia Eirene choir (`?play=hagiaEirene`) · flow round 3 · overall 7.6

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 9 | 7 | 8 | 7 | 7 |

**Beat sheet**
- **Beginning:** The best start of the four: both singers, your place, "Listen once. Then sing with Romanos, and rest while Kassia answers", and what 2 does and costs. The clock waits for E.
- **Middle:** The beat cursor, "Phrase n/3", "REST: Kassia sings", "in time n/18". Mistimed Space taps on Kassia's beats counted as singing over her, so a timing slip ended proud.
- **End:** Humble: "The three voices resolve together…". Proud: "Heads turn toward your voice. Kassia falls silent… +3 pride". Unfinished: "The phrase fell apart: 0 of 18 entries in time…". After R the view faced a wall.

- **Friendliness (7):** Friendly listen cycle; a tight window, and slips read as pride.
- **Feedback (7):** Each tap gets "In time", "Late" or "Over Kassia!"; lamps gutter.

**Top 3 fixes**
1. Count only 2 (sing out) as pride; a plain Space on her rest gets a gentle cue. Raises Middle and Friendliness.
2. Face the singers again after R. Raises End.
3. A slightly wider window. Raises Friendliness.

### Basilica Cistern lamp (`?play=cistern`) · flow round 3 · overall 5.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 6 | 6 | 6 | 4 | 7 |

**Beat sheet**
- **Beginning:** The goal, the oil and the keys are named; a dark hall with nothing marked, so the first move is a guess. The nearness bar stayed at 1 of 10 for about 15 s of walking.
- **Middle:** Nearness and the echo side worked once found; E called Theodoros and a second E shared the lamp. "Theodoros has lost your light. Go back to him", with a marker over him, explains the mistake. At the exit the choice is a real moment. The humble path ran out of oil 20 to 40 s short in five tries; pillars stopped me dead.
- **End:** Failure: "The lamp gutters out. Ioannes brings a torch…", with R and Q. Proud (by assist): +3 pride, with the "lost your light" line still showing. Humble not reached.

- **Friendliness (4):** Glare at walls, no sliding along pillars, a tight oil budget.
- **Feedback (7):** The nearness bar, echo text and "lost your light" are good; 2 before finding him is silent.

**Top 3 fixes**
1. More oil, or a slower burn while sharing. Raises Friendliness and End.
2. Cap the glare near walls. Raises Friendliness.
3. Clear the status line at the end. Raises End.

### Baths of Zeuxippus (`?play=zeuxippus`) · flow round 3 · overall 6.6

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 7 | 5 | 7 |

**Beat sheet**
- **Beginning:** Anastasia on her bench, a marker on the mat stack, "Cover the wet tiles first"; the clock waits for the first move.
- **Middle:** "wet tiles covered n/3", the basin bar with its band, "drains in N s"; the marker moves to the next target; mistakes are explained. Space at the cool tap while cold did nothing and said nothing.
- **End:** Humble: Anastasia crosses on the mats and lowers herself into the water, "+2 grace", a flask of oil. Failure: "The attendant drains the basin…". Proud not reached (2 away from the basin is silent).

- **Friendliness (5):** The taps sit close together and look alike; tight reach.
- **Feedback (7):** Strong prompts and counters; 2 away from the basin is silent.

**Top 3 fixes**
1. Label and separate the taps. Raises Friendliness.
2. Answer 2 away from the basin. Raises Feedback.
3. Make the next wet tile glow. Raises Friendliness.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · flow round 3 · overall 6.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 5 | 7 |

**Beat sheet**
- **Beginning:** Kosmas's line says what to do; a marker over the first tile and E named. The mortar clock and Melania's border start while you read.
- **Middle:** The counters show progress; "The tile turns. 3 more turns to meet the red line" and "Gold meets the red line. 1 of 8 set." are great feedback. The rocking tile is a good twist, and both final options are named. Stuck at 7/8 once when the marker seemed to vanish.
- **End:** Failure: "The mortar sets with 7 of 8 of your tiles meeting the red line." Humble: "One floor, two hands", +2 grace. Proud not reached.

- **Friendliness (5):** Hard to tell which tile is left; standing between tiles gives the neighbor's message.
- **Feedback (7):** Good, except the vanishing marker.

**Top 3 fixes**
1. Mark set tiles and keep the marker on the last one. Raises Middle and Friendliness.
2. Say where the next tile is when E hits a set one. Raises Friendliness.
3. Show Melania reacting at the end. Raises End.

### Milion route board (`?play=milion`) · flow round 3 · overall 7.2

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 6 | 8 |

**Beat sheet**
- **Beginning:** The goal at once, the first traveler's wish and a gold marker; the clock waited for the first input. The board and pointer are barely in view, and labels crop at the screen edges.
- **Middle:** "n/3 on their way", a line per arrival, and the action named in the HUD. The widow's uncarved request becomes a noticed choice ("Ask Zosimos, or press Space again to point anyway"). E beside Zosimos still turned the board.
- **End:** Humble: "All three found their way… (+2 grace)", Zosimos's chalk, the pilgrim's thanks. Proud: "Widow sets off north on your word. Zosimos watches, unsure", with a clear replay note. Timeout: "The square empties…". All three clear.

- **Friendliness (6):** An awkward first view; E near Zosimos turns the board instead.
- **Feedback (8):** Each E and Space answered within 0.4 s.

**Top 3 fixes**
1. Let E ask Zosimos whenever he is the nearer of the two. Raises Friendliness and Middle.
2. Keep the board and its labels in view. Raises Beginning.
3. Pause the clock outside the square. Raises Friendliness.

### Augustaion procession (`?play=augustaion`) · flow round 3 · overall 7.0

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 7 | 8 | 5 | 8 |

**Beat sheet**
- **Beginning:** "A small procession crosses the square to the palace. Open a way through the crowd and keep the group together" with distance, together, lane cleared and the next blocker. The procession moves while you read.
- **Middle:** Both options named at each blocker ("E ask to make room" / "2 Push through to the front (the slow walkers fall behind)"); the Sergios ask appears after the first blocker. Falling apart shows only in "together n/6".
- **End:** Proud: "You arrive first, at the front… (+3 pride)". Failure: "The cross arrives, but some of the group were left behind." Humble: "reaches the palace together. Gerontios takes your arm for the last step", with a clear replay note. About 35 s of waiting before the end.

- **Friendliness (5):** A short window to reach Sergios in a moving group.
- **Feedback (8):** Every E and 2 answered with a line and a state change.

**Top 3 fixes**
1. Hold the procession until the first action, and name Sergios in the opening. Raises Beginning and Friendliness.
2. A warning when the group falls behind. Raises Feedback and Middle.
3. Something to do during the walk. Raises Middle.

### Chalke petition (`?play=chalke`) · flow round 3 · overall 6.8

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| 7 | 6 | 8 | 5 | 8 |

**Beat sheet**
- **Beginning:** The queue and gate in view; the opening names the widow who cannot write, and "E ask the clerk, first hear the people ahead of you". The queue advances on its own.
- **Middle:** "n ahead · n/5 heard"; each E hears the next person. At Photeine, "1 Help her state her request", then the clerk's "2 Claim a connection", both named plainly. Easy to walk past the queue or miss the clerk.
- **End:** Humble: "The clerk breaks your seal and reads both requests. He calls Photeine back to the gate (+2 grace)". Proud: "Your petition is taken first. Behind you, Photeine folds her request away." Unhelped: "Photeine walks away… no one spoke for her." No nudge when you idle at "Your turn".

- **Friendliness (5):** Tight reach both ways along the queue.
- **Feedback (8):** Each press answered within 0.5 s; 2 with no choice offered is silent.

**Top 3 fixes**
1. Mark Photeine from the start. Raises Friendliness and Middle.
2. Widen the reach along the queue. Raises Friendliness.
3. A bell and a nudge at "Your turn". Raises End.

