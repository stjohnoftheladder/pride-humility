# Path scorecard: the proud path and the humble path

Two critics play every mini game as first-time players:

- **Proud-path critic** (`.claude/skills/proud-critic`): takes the proud
  option and scores Findability, Feedback, Ending and Fit. Target: the proud
  path is the easiest one to find, has the most feedback, and ends in a clear
  prideful ending.
- **Humble-path critic** (`.claude/skills/humble-critic`): looks for the
  humble option and scores Findability, Theme and Ending. Target: the humble
  path is less obvious than the proud one but still findable, and reads as
  the theme of the whole game, not a hidden trick.

Good bar for both: overall 8.0 or more with no criterion under 7. Critics do
not read this file.

## Path map (from the code, before round 1)

Keys: 1 is the humble choice and 2 the proud one (`asChoice` in
`src/activities/siteKit.js` maps them to KeyH and KeyF). "Opening" is the
first message after BEGIN; "strip" is the control line at the bottom.

| Game | Proud choice (key) | Where the proud choice is named | Humble choice (key) | Where the humble choice is named |
| --- | --- | --- | --- | --- |
| Hippodrome race (`?hippodrome`) | Race on past the wrecked Blue driver and win (W, Shift lash) | Opening ("The whole city is watching"); the wreck message on lap 5 ("or race on") | Rein in at the wreck and help the Blue driver (S, then E) | Lap 5 message: "Rein in now (S) to stop for him"; gold marker at the wreck |
| Hagia Sophia (`?sophia`) | **missing** (no proud act; no meters move) | missing | Stay through the homily; light a candle (E at the stand); no meter change | Opening: "Listen; light a candle at the stand ... leave by the doors"; the leave-early prompt |
| Harbour cart (`?play=harbour`) | Push on alone to the ship (W) | Opening: "Push on alone and the foreman praises you"; prompt near Gregorios "or push on to the ship" | Stop beside Gregorios and help (S, then E) | Opening: "or stop on the way to help Gregorios"; prompt near him; gold marker on him |
| Aqueduct (`?play=aqueduct`) | Fill the patron's fountain to 12 first (hold Space at its gate) | Opening: "or fill the patron's fountain first and take his praise"; mid-game note when filling it | Fill mill, hospital and homes to 18 each (hold Space at those gates); ask Eudokia (E) | Opening: "Fill the mill, hospital and homes"; "Eudokia the keeper knows the gates" |
| Forum witnesses (`?play=forumConstantine`) | Accuse Menas at Leontios (2) | Opening: "decide at Leontios: explain, or accuse"; prompt "[2] Accuse Menas" | Hear all witnesses, inspect the stall, then explain and return the purse (1) | Same opening line; prompt "[1] Explain and return the purse" |
| Pantokrator hospital (`?play=pantokrator`) | Serve the patron first, or claim the poultice (2 "I did") | Nikolaos's question "1 · Theophano did · 2 · I did"; prompt "[2] I did it all" | Serve Gennadios and Maria first, then credit Theophano (1) | Theophano's advice line (E); Nikolaos's question; prompt "[1] Theophano made the poultice" |
| Stoudios scriptorium (`?play=stoudios`) | Gild over the blot (2 at the desk) | Strip: "2 gild over"; blot prompt "[2] Gild over the blot" | Show Brother Ioannikios the blot (1 at the desk) | Blot prompt "[1] Call Brother Ioannikios to see the blot" (not in the strip) |
| Hagia Eirene choir (`?play=hagiaEirene`) | Sing out (2) on Kassia's beats, twice or more | Strip: "2 sing out"; begin prompt "2 sings out louder: heads turn to you, and it drowns Kassia" | Sing your beats (Space) and rest on Kassia's | Intro: "sing with Romanos, and rest while Kassia answers" (no key; humility is restraint) |
| Basilica Cistern (`?play=cistern`) | Claim the survey alone at the exit (2) | Opening: "or explore alone and claim the survey at the exit (2)"; strip "2 claim at the exit" | Share the lamp with Theodoros and lead him out (E beside him) | Opening: "Lead him out with your lamp"; gold marker on Theodoros; strip "E call / share the lamp" |
| Baths of Zeuxippus (`?play=zeuxippus`) | Warm the basin and take it (2 at the basin) | Opening: "take it for yourself (2 at the basin)"; strip "2 take the basin" | Cover the wet walk and offer the basin to Anastasia (E tiles, 1 / E at her) | Opening: "or also cover the wet walk and give it to Anastasia ... (1)"; gold marker |
| Mosaic Peristyle (`?play=mosaicPeristyle`) | Present the floor as yours (2 at Kosmas) | Kosmas: "Whose hands made it? ... 2 take the credit"; prompt "[2] Present the floor as yours" | Name Melania's border (1 at Kosmas) | Same question "1 name Melania"; prompt "[1] Name Melania's border" |
| Milion route board (`?play=milion`) | Point travelers by guess without asking (Space) | Unsure message: "or press Space again to point anyway" (not named as pride) | Ask Zosimos the porter (E) before pointing | Prompt hint "not sure? ask Zosimos (gold marker)"; unsure message |
| Augustaion procession (`?play=augustaion`) | Push through to the front (2 at a bystander) | Prompt by a bystander: "[2] Push through to the front (the slow walkers fall behind)" (not in the opening) | Ask people to make room (E) and ask Sergios to keep the slowest pace (E) | Opening: "Open a way through the crowd, and ask Sergios ... to keep the pace of the slowest walkers" |
| Chalke petition (`?play=chalke`) | Claim a connection with the Magistros (2 at the clerk) | Prompt at the clerk: "[2] Claim a connection with the Magistros" (not in the opening) | Help Photeine state her request (1 at her) | Opening: "one of them cannot write, and the clerk keeps calling past her"; prompt "[1] Help her state her request"; gold marker |

What the map shows before any play:

- **Hagia Sophia has no proud path**, and its humble path moves no meter.
  Candidate proud acts are listed in the report; building one waits for
  Mark's choice.
- **Proud is quieter than humble** in Augustaion and Chalke (the opening
  names only the humble act; the proud key appears only in a prompt), and in
  Milion (pointing "anyway" is not named as pride and gives no clear proud
  ending of its own).
- **Both named in the same breath** in harbour, aqueduct, forum, cistern,
  baths, Mosaic and Pantokrator: the humble critic's Findability cap (8)
  applies there unless the humble option is made quieter.
- **Humble is quieter** (the target) in Hippodrome, Stoudios and Hagia Eirene.

## Summary

Overall per game, the mean of two critic runs (one run where marked *).
Round 1 played the build before the round 1 fixes (commit 0c4adf2).

| Game | Proud r1 | Humble r1 |
| --- | --- | --- |
| Hippodrome race | 6.4 | 6.3* |
| Hagia Sophia | 2.3 | 3.7* |
| Harbour cart | 3.5 | 4.7* |
| Aqueduct | 6.1 | 4.3* |
| Forum witnesses | 6.7 | 8.0* |
| Pantokrator hospital | 5.6 | 7.7* |
| Stoudios scriptorium | 6.1 | 6.7* |
| Hagia Eirene choir | 7.9 | 7.5 |
| Basilica Cistern | 5.7 | 4.7 |
| Baths of Zeuxippus | 6.3 | 6.0 |
| Mosaic Peristyle | 5.8 | 7.4 |
| Milion route board | 4.9 | 7.9 |
| Augustaion procession | 6.3 | 6.9 |
| Chalke petition | 5.8 | 7.8 |
| **Mean** | **5.7** | **6.4** |

No game meets the bar on either path. Round 2 has not been played.

## Round 1 (2026-11-26)

Eight critic runs on rainbow (RTX 4080), one port each: proud x2 and humble
x2, each over two halves of the fourteen games. The humble run 2 for the
first half (Hippodrome through Stoudios) was stopped before it reported, so
those seven humble scores rest on one run. Caveats: one humble run quoted
strings from the edited source (it read code), so its Mosaic, Milion and
Zeuxippus scores are partly against the new code; one proud run also read
the new Hagia Sophia source but scored the old build.

What round 1 found, in short:

- **The proud path was not the easiest path.** In Mosaic, Milion, Chalke,
  Augustaion and Pantokrator the proud key was not named until the very end
  or only beside one person; the gold marker led the humble way in the
  aqueduct, forum, baths and Pantokrator. Hagia Sophia had no proud path.
- **Harbour could not be finished** on either path (dock ring of 1.6 at
  speed under 0.8; porter reach 4.5).
- **The cistern humble path could not be finished**: Theodoros lost the
  light at every keyboard step (light 5, his pace 2.6).
- **Humble timeouts:** aqueduct (100 s), baths (150 s), Stoudios (ink dried
  while walking to the elder).


### Proud, round 1 (run 1), games A (port 5321)

| Game | Find | Feedback | Ending | Fit | Overall | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Hippodrome | 7 | 5 | 8 | 7 | 6.8 | racing on is the default; pride meter silent until the end; third place card reads as a lament; ending does not name passing the wreck |
| Hagia Sophia | 1 | 2 | 2 | 4 | 2.3 | no proud option (before the candle stand was built) |
| Harbour | 6 | 3 | 1 | 4 | 3.5 | named in opening; cart snags and overshoots; never delivered; no foreman praise |
| Aqueduct | 4 | 5 | 6 | 8 | 4.8 | marker leads to Eudokia and mill; fountain gate unmarked; assist to reach it; ending clear |
| Forum | 4 | 4 | 6 | 8 | 5.0 | marker on Menas not Leontios; Leontios hard to find; assist |
| Pantokrator | 4 | 4 | 8 | 7 | 5.8 | proud not named until Nikolaos at the end; patron not marked; assists |
| Stoudios | 3 | 5 | 8 | 7 | 5.3 | 2 before the blot is silent; blot only after four strokes; desk at the edge; assist |

### Proud, round 1 (run 1), games B (port 5322; walking felt slow on this session)

| Game | Find | Feedback | Ending | Fit | Overall | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Hagia Eirene | 8 | 7 | 8 | 7 | 7.5 | 2 named in panel and strip; crowd and Kassia out of camera; pride meter only moves at end; after R must walk back to place |
| Cistern | 4 | 4 | 7 | 4 | 4.8 | 2 refused until Theodoros found ("That choice is made at the exit"); exit unmarked; only marker is humble; assist used |
| Zeuxippus | 5 | 6 | 7 | 4 | 5.3 | gold marker and prompt point to humble mats; warm tap unmarked; tap overshoots; Anastasia does not react; assist used |
| Mosaic | 3 | 5 | 7 | 5 | 4.8 | 2 does nothing until all 8 tiles set; strip says "1 / 2 at the master" with no meaning; assist used |
| Milion | 3 | 5 | 7 | 4 | 4.8 | proud only as "press Space again to point anyway" on traveler 3; 2 does nothing; ending vague about cost |
| Augustaion | 4 | 7 | 7 | 5 | 5.8 | opening names only humble acts; [2] push shows only at a blocker; no praise for being first |
| Chalke | 3 | 5 | 8 | 6 | 5.5 | 2 never named before the clerk; blind 2 ended proud instantly; no walk past the queue |

Top fixes asked for: name the proud option with its key in the opening and strip (Mosaic, Milion, Augustaion, Chalke); let 2 work early (Cistern before Theodoros, Mosaic partial floor); mark the proud target (cistern exit, warm tap); people react to the proud act (Anastasia, Melania, Photeine, crowd praise at the front); Milion proud press as 2 with a plain cost line.

### Proud, round 1 (run 2), games A (port 5323)

| Game | Find | Feedback | Ending | Fit | Overall | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Stoudios | 5 | 7 | 8 | 7 | 6.8 | "2 gild over" in strip, early 2 silent; card after 4 strokes; elder does not react |
| Pantokrator | 3 | 5 | 6 | 7 | 5.3 | proud not named until the end; patron's pull only at his bed; camera 45 degrees off; assists |
| Forum | 9 | 7 | 8 | 9 | 8.3 | named in opening and at Leontios; Menas does not walk off; no sound |
| Aqueduct | 8 | 7 | 8 | 7 | 7.3 | named in opening and at the gate; marker on keeper; assists to find gate |
| Harbour | 6 | 4 | 1 | 7 | 3.5 | never reached proud ending; dock ring needs speed under 0.8 within 1.6 |
| Hagia Sophia | 1 | 1 | 1 | 6 | 2.3 | old build, no proud option (the critic also read the new source; noted) |
| Hippodrome | 7 | 6 | 5 | 6 | 6.0 | third place card reads as a lesson; "Q Q" in strip garbled; win not visibly different |

### Proud, round 1 (run 2), games B (port 5324)

| Game | Find | Feedback | Ending | Fit | Overall | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Chalke | 4 | 6 | 7 | 7 | 6.0 | 2 works at clerk from frame 1 but [2] prompt shows only after hearing someone; honest wait ends unfinished; no crowd reaction |
| Augustaion | 5 | 7 | 8 | 7 | 6.8 | [2] push only beside a bystander; together 6/6 -> 2/6 visible; wants stumble sound and gasp |
| Milion | 3 | 5 | 6 | 6 | 5.0 | proud only as second Space at worn arm; ending waits 16 s for the walk; ending vague ("unsure") |
| Mosaic | 5 | 7 | 8 | 7 | 6.8 | "1 / 2 at the master" with no meaning; choice only after 40 s of tiles; assists for tile walking |
| Zeuxippus | 8 | 6 | 8 | 7 | 7.3 | named in opening; gold marker points to mats not tap; tap overshoots to 100 with no warning; assist to reach tap |
| Cistern | 7 | 5 | 7 | 7 | 6.5 | named in opening; exit not findable; assist to exit |
| Hagia Eirene | 9 | 8 | 8 | 8 | 8.3 | named with key and effect; lamps and "Over Kassia!" call-outs; place hard to stand on |

### Humble, round 1 (run 1), games A (port 5325)

| Game | Find | Theme | Ending | Overall | Notes |
| --- | --- | --- | --- | --- | --- |
| Hippodrome | 5 | 8 | 6 | 6.3 | lap message 2.6 s, easy to miss; stop within 6 hard; assists |
| Hagia Sophia | 5 | 3 | 3 | 3.7 | old build: no person to see, no grace |
| Harbour | 6 | 8 | 4 | 4.7 | help radius 4.5 too tight; dock ring 1.6; bell rang; unfinished |
| Aqueduct | 6 | 6 | 1 | 4.3 | did not finish in time; gates hard to find; timer short |
| Forum | 8 | 9 | 7 | 8.0 | walked through each witness; reactions text only |
| Pantokrator | 6 | 9 | 8 | 7.7 | Theophano states the order outright; serving order barely counts |
| Stoudios | 6 | 8 | 6 | 6.7 | equal weight with proud; ink dried while walking to the elder; timing hard |

### Humble, round 1 (run 1), games B (port 5326)

Caution: this run quotes strings and comments that exist only in the edited source (Mosaic "Present it now (2)", Milion "as if you knew", a zeuxippus code comment), so the critic read source; scores for Mosaic, Milion and Zeuxippus are partly against the new code.

| Game | Find | Theme | Ending | Overall | Notes |
| --- | --- | --- | --- | --- | --- |
| Hagia Eirene | 7 | 7 | 8 | 7.3 | Kassia never shown reacting; rhythm failures first |
| Cistern | 7 | 7 | 2 | 4.7 | could not lead Theodoros out (gap 5, speed 2.6); pillars jam |
| Zeuxippus | 7 | 8 | 3 | 5.3 | 150 s too tight; mats far from tiles; timed out |
| Mosaic | 7 | 8 | 8 | 7.7 | quieter than proud; Melania does not react |
| Milion | 8 | 8 | 8 | 8.0 | asking is quiet and marked; thank-you waits 15 s |
| Augustaion | 6 | 7 | 7 | 6.7 | no proud pull seen, so not a choice |
| Chalke | 8 | 9 | 8 | 8.3 | strong; marker off-screen after she steps aside |

### Humble, round 1 (run 2), games B (port 5328)

| Game | Find | Theme | Ending | Overall | Notes |
| --- | --- | --- | --- | --- | --- |
| Chalke | 7 | 8 | 7 | 7.3 | humble louder than proud; call-past timer invisible; assist to reach clerk |
| Augustaion | 7 | 8 | 6 | 7.0 | humble in opening, proud only at a bystander; no pace cue; Gerontios reacts in text only |
| Milion | 7 | 8 | 8 | 7.7 | asking is quiet and signposted on traveler 3; board blocks walk to Zosimos; counter lags |
| Mosaic | 7 | 7 | 7 | 7.0 | humble only at the end, side by side with proud; Melania reacts in text |
| Zeuxippus | 6 | 8 | 6 | 6.7 | same line as proud (cap); 1 at basin out of range; assists |
| Cistern | 7 | 8 | 1 | 4.7 | could not keep Theodoros in the light; oil ran out; invisible wall west at start; assist |
| Hagia Eirene | 8 | 8 | 7 | 7.7 | humble is the default act; missing the listen phrase ends unfinished |

### Round 1 fixes (unscored)

- **Hagia Sophia, new proud path (Mark's choice, the candle stand):** a widow
  with a thin candle stands at the stand; 2 buys the tall candle and sets it
  in the middle, moving hers to the rim (+3 pride, "THE TALLEST FLAME");
  E or 1 lights a thin one beside hers (+2 grace, "TWO SMALL FLAMES"), Mark
  12:41-44. The opening names only the proud option; the humble one is
  named at the stand.
- **Proud named with its key in the opening and strip:** Mosaic (2 works as
  soon as your eight tiles are set), Milion (2 waves a traveler on "as if
  you knew", with a plain ending), Augustaion (2 shoves anywhere), Chalke
  (2 at the clerk from the start), Pantokrator, Stoudios (early 2 answers).
- **Gold marker leads the proud way first** until the player starts the
  humble work: aqueduct (patron's fountain), forum (Leontios), baths (warm
  tap, then basin), Pantokrator (the patron), Stoudios (the page), cistern
  (the exit, with a direction cue once Theodoros is found).
- **Proud feedback:** a short rising chord on proud acts; the Hippodrome
  stands roar when you pass the wreck and the card says you rode past him;
  the harbour foreman cheers as you pass Gregorios.
- **Humble made finishable:** harbour (help reach 7, dock ring 2.6 at speed
  under 2.6, dockhands steer the last 10 paces), Hippodrome (stop within
  10), cistern (light 8, Theodoros 3.4), Stoudios (the blot stops drying
  once the elder has seen it), aqueduct 140 s, baths 210 s.
