# Non-gamer critic A

Model-simulated Orthodox non-gamer judgments, not a human usability test. Assigned replays are not evidence of voluntary replay. RTX 4080 session on port 5321. No game source, README, test results, previous scorecards or history read. Harness command documentation was read to operate controls. Evidence: `tools/critic/runs/non-gamer-a/transcript.jsonl` and numbered screenshots, each inspected with view_image.

### Normal opening and bread vendor (`/`) · non-gamer baseline · overall 7.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 8 | 7 | 7 | 7 |

- **Navigation (6):** Reached Anna, bread delivery, prayer and Martha's stall honestly. The gold prayer circle was right of the actual candle table; standing at the candles still said five paces right. No debug assists.
- **Participation (8):** Short, timely W and mouse instructions made participation approachable. Bread delivery and prayer triggered by arrival. Anna's automatic pause briefly prompted an unnecessary E and extra walking.
- **Clarity (7):** The opening purpose was concrete and kind. After Explore the city, many meters, map symbols, fellowship, clock and historical signs appeared together, competing with the next destination.
- **Feedback (7):** Bread visibly left the hand, people gathered, and the prayer led to a clear ending. Martha's humble choice gave half a loaf and grace. The optional feedback form was readable and clearly local; no simulated answers were submitted.
- **Fun (7):** Helping a hungry household and praying together gave the sequence a coherent Orthodox purpose. The repetitive street and misaligned candle cue reduced ease and interest.

**Top 3 fixes**
1. Place the prayer arrival ring beside the candle table and use the same point for distance and completion. Raises Navigation.
2. Add a small visible continuation cue during Anna's automatic pause. Raises Feedback and Clarity.
3. Reveal the exploration HUD in stages after the first vendor, retaining the current simple objective strip first. Raises Participation.

Paths: bread and prayer ending, Explore city, optional feedback form inspected, natural discovery of Martha, humble porter outcome. Opening has no visible proud/failure branch. Vendor proud branch not reached on this visit. Screenshots 001-041. One automation selector timeout matched a hidden duplicate feedback button; visible button worked immediately, not counted as a player defect. No page errors returned.

### Mosaic Peristyle (`?play=mosaicPeristyle`) · non-gamer baseline · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 6 | 7 | 7 |

- **Navigation (7):** Both moral endings and the unfinished timeout were reached without debug assists. Face the marker made small floor targets approachable. The marker often said behind at zero paces while I was standing on a tile.
- **Participation (7):** E and Space were few and learnable. Many individual turns and tiny steps made this feel more like repeated confirmation than solving a floor pattern.
- **Clarity (6):** The start goal was clear. After repair, the only instruction was This tile is set, although I needed to find Kosmas. The turn countdown also appeared to advance faster than its promised remaining presses.
- **Feedback (7):** Tiles visibly changed, counters advanced and the rocking tile settled. The humble ending named shared work and gave a tessera; the proud ending acknowledged Melania's silence. Timeout clearly said unfinished and preserved meters.
- **Fun (7):** Shared craft and honest credit connect well to the theme. Repeating the marker, step and turn loop eight times reduced curiosity on the assigned replay.

**Top 3 fixes**
1. After repair, replace This tile is set with Speak to Kosmas and place a visible speech bubble on him. Raises Clarity.
2. Make the displayed remaining-turn count exactly match actual input, with a short rotation sound or flash per turn. Raises Feedback.
3. Add a small overhead tile inset or a click-to-turn tile option so fine first-person positioning does not dominate the puzzle. Raises Participation.

Paths: humble, proud practice, unfinished timeout. No assists. Screenshots 042-088; all viewed. Timer failure completed while the session was left running during interrupted work, then read on resumption. No page errors returned.

### Milion (`?play=milion`) · non-gamer baseline · overall 6.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 7 | 6 | 6 | 7 |

- **Navigation (5):** The opening asked me to find Zosimos but marked the route board. Six movement and interaction attempts around pillars consumed about 53 seconds before I asked him. Both moral endings were then reached without assists.
- **Participation (7):** E turned or spoke, Space sent travelers, and mouse choices supported the same actions. The Space button misleadingly said Act on the beat in a directions task.
- **Clarity (6):** Advice gave explicit compass directions. The worn arm was a useful reason to ask someone. After sending all three, a delay with no further action cue left me uncertain whether the task had ended.
- **Feedback (6):** People visibly walked away and the directions produced distinct outcomes. At the humble ending the count fell from 3/3 to 2/3 while the pilgrim returned to give thanks, contradicting the successful result.
- **Fun (7):** Learning from a porter and letting him receive thanks is a strong concrete humility story. The obstacle course around columns distracted from that idea.

**Top 3 fixes**
1. Put the opening marker on Zosimos, then move it to the board after his advice. Raises Navigation.
2. Rename the Space button Point the way and show Waiting for travelers while they walk. Raises Clarity.
3. Count travelers who reached their destination cumulatively, including the returning pilgrim. Raises Feedback.

Paths so far: humble and proud practice, no debug assists. Screenshots 089-111. A timeout attempt and separate updated-build retest follow below.

Timeout UNFINISHED reached at screenshot 114. The square emptied, meters remained unchanged, and the failure reason was explicit.

### Hippodrome (`?hippodrome`) · non-gamer baseline · overall 5.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 6 | 5 | 6 | 5 |

- **Navigation (4):** Steering sent me into the center and outer walls repeatedly. The track had no clear racing line. Grooms recovered the team from an off-course trap. I reached the help ending but abandoned the second race on lap three.
- **Participation (6):** Drive, steering and brake were visible buttons with keyboard equivalents. Coordinating drive and steering while interpreting rapid viewpoint swings was difficult for the simulated non-gamer.
- **Clarity (5):** Keep the spina on the left was understandable only after seeing it. Wrong-way and off-course messages gave corrections, but I overshot those corrections too. Seven laps felt daunting before I could control one turn.
- **Feedback (6):** The help prompt enabled a clear S then E outcome and a named ribbon. Collisions and course recovery were less legible than the changing place indicator. Q twice gave an explicit, reversible way to abandon.
- **Fun (5):** Helping an opposing driver supplied a meaningful short route through the activity. The attempted rushing path became steering frustration, not an enjoyable contest.

**Top 3 fixes**
1. Offer Steering help beside Drive before the countdown, guiding the curve while retaining braking and speed decisions. Raises Navigation.
2. Paint a visible lane or arrows around the center and warn before the turn. Raises Clarity.
3. Offer a one-lap novice race with the same help choice. Raises Participation and Fun.

Paths: A Green stopped for a Blue ending (+5 grace), deliberate rush/lash attempt, off-course recoveries, Q/Q abandonment on lap 3/7. Proud finish and full racing finish not reached. No debug assists. Screenshots 115-137, all viewed. No page errors returned.

### Hagia Sophia (`?sophia`) · non-gamer baseline · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 6 | 7 | 7 |

- **Navigation (7):** Reached both candle choices and the exit without assists, using Face marker and the visible Walk to marker button. After a candle, the marker pointed to the doorway while the action button still said Light a small candle.
- **Participation (7):** One candle choice and listening were easy to perform. The long highlighted homily paragraph covered much of the church scene, and no text-hide control was visible on this visit.
- **Clarity (6):** The candle choices were concrete. At the doorway E offered to leave, although the main action still advertised candle lighting. After the homily ended the opening Listen instruction remained.
- **Feedback (7):** Small and tall candles visibly appeared, meters changed, and both endings described the choice. Early departure also received a clear ending. The welcoming architecture was more effective than the dense overlay for this simulated paragraph-skipping visitor.
- **Fun (7):** The church atmosphere and small act beside the widow fit the Orthodox setting. The large candle moving hers to the rim makes pride visible. Waiting without a concise duration or optional subtitle display reduced engagement.

**Top 3 fixes**
1. Make the primary action match the nearby object, especially Use doorway after walking to the exit. Raises Clarity.
2. Add Show/hide homily text while retaining audio and a compact current line. Raises Participation.
3. Replace Listen with a short Homily ended cue and Keep praying / Return to city buttons at completion. Raises Feedback.

Paths: Two Small Flames after homily completion; The Tallest Flame after a proud candle and early departure; Stepped Out Early without a candle. No assists. Screenshots 138-151, all viewed. No page errors returned.
