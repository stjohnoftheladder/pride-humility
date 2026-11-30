# Non-gamer critic C

Model simulation of an Orthodox first-time non-gamer who skims text and follows visible markers and buttons. This is not a human playtest and makes no voluntary-return claim. Played GPU session 5323. No game source, tests, README, scorecards or prior reports were read. Only the critic instructions and harness usage were read. Evidence and exact action logs: `tools/critic/runs/non-gamer-c/transcript.jsonl`; screenshot numbers below refer to that directory. All cited images were inspected. Baseline and fixed-build retests are separated below. New builds and repeat attempts benefit from learned controls, so retests are not fresh human observations.

### Basilica Cistern (`?play=cistern`) · non-gamer C baseline · overall 3.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 2 | 5 | 4 | 5 | 3 |

- **Navigation (2):** Intended goal: follow the gold marker to the worker. First W reduced 37 to 32 paces, then repeated W, D/W and Face the marker/W did not approach. A/W finally reached 26, but after more than six movement attempts I used one debug teleport to the worker. Return remained around 33 paces through another six movement attempts. Neither branch finished.
- **Participation (5):** E and the visible buttons were easy to try. Sharing required another E and worked. Walking consumed most effort.
- **Clarity (4):** The worker and sharing goal were understandable; a marker through columns/water did not explain the traversable route. Proud 2 correctly said reach the exit first.
- **Feedback (5):** Nearness bars and distance gave useful feedback, but persistent movement without distance change lacked a blocked-route cue. Oil stayed at130 before finding the task.
- **Fun (3):** The dark chamber had atmosphere; this simulated player gave up on the return. No terminal failure was reached on baseline.

**Top 3 fixes**
1. Place intermediate markers on the dry route around the water and columns to raise Navigation.
2. Highlight a blocked kerb and point to its nearby opening to raise Feedback.
3. Show the companion and exit direction in one compact strip during escort to raise Clarity.

Evidence: 001 first look, 002-009 movement, 010 assisted worker, 011 sharing, 015 return stalled, 016 proud attempt. **Assists: one, `g.teleport(7.5,288)`.** Last natural attempt had started making progress, so this is navigation friction, not proof of an immobility bug.

### Baths of Zeuxippus (`?play=zeuxippus`) · non-gamer C baseline · overall 5.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 5 | 6 | 6 |

- **Navigation (5):** Intended goal: prepare a safe warm bath starting at the wet tiles. Walked past the first marker, spoke with Anastasia, retrieved three mats, heated and cooled the bath, returned to her and finished humble without debug assistance. Many short corrections were needed.
- **Participation (6):** Face the marker made movement possible. Mat prompts advertised E before it could work; actual covering needed a much closer approach. Space at the taps was straightforward once found.
- **Clarity (5):** Initial wet-tile marker gave no usable action without a mat. Feeling the water revealed temperature. A third heating hold overshot comfortable; cooling recovered it.
- **Feedback (6):** Visible mats and 0/3 to3/3 progress helped. 'Nothing to use here' conflicted with a visible Use/E button and mat-laying instruction, including at3 paces. Completion clearly showed humble, +2 grace and flask of oil.
- **Fun (6):** Preparing a tangible route and watching Anastasia cross provided a satisfying payoff after excessive precision work.

**Top 3 fixes**
1. Send the initial marker to the mat pickup to raise Navigation.
2. Show E only within actual mat-placement range, with a generous radius, to raise Feedback.
3. Make the comfortable temperature band prominent and play a short arrival cue to raise Clarity.

Evidence:017 start,020 unusable first marker,024 mat,027 false E cue,034 two patches,041 three patches,050 comfortable,051 overshoot,052 cooling,056 crossing,057 humble result. Proud attempted037 before heating and rejected with instructions; not completed. No terminal failure tested yet. No assists. Harness click timeout after056 came from a queued Face the marker click after that button disappeared while she crossed, not a runtime page error.

### Augustaion procession (`?play=augustaion`) · non-gamer C baseline · overall 6.2

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 6 | 6 | 6 | 7 | 6 |

- **Navigation (6):** Intended goal: follow markers to ask bystanders to move. Cleared four people, accidentally spoke with nearby Sergios instead of the marked guard, then corrected and reached a humble ending without assistance.
- **Participation (6):** E and short walks worked. E at3 paces failed, then a short correction succeeded. Button text was partially clipped on the baseline at the viewport bottom.
- **Clarity (6):** Lane count and next person were useful. After clearing the lane it said walk with them, but waiting stationary still produced the humble finish.
- **Feedback (7):** Bystanders visibly stepped aside; lane progress and together6/6 remained clear. Humble ending explicitly gave +2 grace and candle.
- **Fun (6):** Crowd movement gave a sense of helping, but repeated approach corrections and waiting diluted it.

**Top 3 fixes**
1. Prioritize the currently marked person when E has multiple nearby candidates to raise Navigation.
2. Keep choice buttons above the viewport edge to raise Participation.
3. Show the procession's remaining route and a visible escort position after lane clearing to raise Clarity.

Evidence:058 start,060 range failure,063-066 cleared1-3,067 Sergios instead of guard,071 lane open,072 humble. Proud retry075 shove occurred but waiting076 left time0 and distance26; proud delivery not yet completed. No assists or terminal failure.

### Chalke petition (`?play=chalke`) · non-gamer C current build · overall 5.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 5 | 6 | 5 | 7 | 6 |

- **Navigation (5):** Intended goal: bring the petition to the clerk and speak with waiting people. Heard several people but frequently hit someone already heard. Gold marker pulled me to submission just after hearing the widow, causing an unfinished ending before I used her help choice. On retry found her and completed humble without assists.
- **Participation (6):** E and1/2 choices were easy, but repeated NPC selection and movement took effort. Proud2 finished immediately on retry.
- **Clarity (5):** The help button was clear when noticed. The gate marker and 'your turn' competed with helping the widow, and following the marker ended the first attempt before help.
- **Feedback (7):** Heard count and queue progression were readable. Unfinished, proud and humble endings explained the widow's fate. Humble after proud explicitly said practice and correctly kept meters unchanged.
- **Fun (6):** Helping her put a concrete request in my petition had a meaningful consequence. Navigation made the discovery cumbersome for a text-skipping player.

**Top 3 fixes**
1. Keep the next unheard person's marker active until that conversation finishes to raise Navigation.
2. Keep a prominent Help her button near the widow when the clerk calls, before sending the player to submission, to raise Clarity.
3. Show a visible seal/petition change when her request is added to raise Feedback.

Evidence:077 start,080-085 repeated/partial conversations,086 widow,087 accidental unfinished,090 proud +3 pride/seal,101 widow found again,102 helped,103 humble practice. No assists. All three endings observed.

### Harbour grain cart (`?play=harbour`) · non-gamer C current build · overall 4.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 5 | 6 | 4 |

- **Navigation (4):** Intended goal: push to the ship, brake and help the marked porter. Repeated bumps along the sea edge and crates made progress difficult. Eventually reached and helped Gregorios naturally, but got stuck by another obstacle and the bell rang12 paces short.
- **Participation (5):** Drive/steer/brake buttons and keyboard equivalents were visible. Steering while reversing and recovering from a bump were hard to learn from this view.
- **Clarity (5):** Porter and ship markers competed; initial direction said ship to your right despite a route along the quay. The actual help prompt correctly appeared close to the porter.
- **Feedback (6):** Bump message told me to reverse and steer. Grain/speed/bell were clear; E when far from porter had no response. Unfinished ending explained distance and unchanged meters.
- **Fun (4):** Helping the porter felt concrete, but repeated collision recovery dominated the delivery.

**Top 3 fixes**
1. Give the cart an initial heading down a clear lane to raise Navigation.
2. Show the wheel angle and an obstacle-edge indicator above the grain sacks to raise Participation.
3. Add a clear recovery arrow after repeated bumps at the same obstacle to raise Feedback.

Evidence:104 start,107 first bump,109-116 recovery failures,117 help cue,120 helped,121-124 blocked after help,125 delivery unfinished with92%grain. No debug assistance. Proud retry began126-128 and remains incomplete at this checkpoint.

Page errors returned by session: none observed. One harness click timeout described in Baths; initial sandbox localhost EACCES was resolved with escalation. A later approval review could not run due to usage limit; action27 was not executed then and was resumed after user continuation.

### Basilica Cistern (`?play=cistern`) · non-gamer C dry-route retest · overall 4.6

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 4 | 5 | 5 | 5 | 4 |

- **Navigation (4):**132-152 show the new lit dry-rim route. It advanced much farther without teleporting, but I overshot intermediate turns and stuck at a column for multiple forward/sideways attempts. D toward the wall finally advanced13 to6 paces. Gave up before worker, with no debug assist.
- **Participation (5):** Face the marker plus walking remained demanding near sharp turns.
- **Clarity (5):** Lit floor dashes explained the dry route, but near-marker camera pitch pointed steeply down and sometimes walls obscured the next target.
- **Feedback (5):** Distance changed per waypoint without an obvious waypoint-arrival announcement.
- **Fun (4):** Improved route comprehension, still excessive steering friction.

**Top 3 fixes**
1. Add a visible walking helper that follows the dry path to raise Navigation.
2. Keep marker-facing camera pitch near eye level to raise Participation.
3. Pulse the next floor segment on waypoint arrival to raise Feedback.

### Basilica Cistern (`?play=cistern`) · non-gamer C Walk-button retest · overall 7.0

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 8 | 7 | 7 | 6 |

- **Navigation (7):** The new visible Walk to marker button physically traversed the route. Eleven clicks outbound, E found the worker, another E shared, eleven clicks back reached HUMBLE185 with +2 grace and lamp wick. Zero debug assists in this retest.
- **Participation (8):** Click/wait/E was accessible and avoided manual overshoot. Needed repeated clicks at each waypoint.
- **Clarity (7):** Sharing and return goal were clear, but intermediate distance and compass descriptions switched at corners without explaining why.
- **Feedback (7):** Companion stayed about1 pace away. Success explicitly acknowledged both people climbing out. Camera could face a wall while the helper turned and moved elsewhere.
- **Fun (6):** A complete rescue felt better than the baseline. Twenty-two navigation clicks and waits made it repetitive.

**Top 3 fixes**
1. Let one Walk click continue until the next real interaction to raise Participation.
2. Turn the camera with the walking direction to raise Navigation.
3. Show a small route-progress icon and a companion portrait during return to raise Feedback.

Evidence162-185, including173 found,174 sharing,185 humble. This is an ordinary product control, not a debug assist. Proud and oil-exhaustion endings were not reached in this retest; earlier proud attempt is documented above.

### Baths of Zeuxippus (`?play=zeuxippus`) · non-gamer C corrected-prompts and Walk-button retest · overall 6.8

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| 7 | 7 | 6 | 7 | 7 |

- **Navigation (7):**153-161 verify wet tiles now have an Examine action, then marker leads to mats.194-203 used Walk button to examine, collect and place all three mats, feel water and reach the warm tap without positional corrections or debug assists.
- **Participation (7):** Concrete action labels and Walk button reduced trial and error. Multiple mat-return trips remain repetitive.
- **Clarity (6):** Mat carrying now says carry to the patch at range, rather than advertising E prematurely. Warm tap shows Hold Space; comfortable band is still easy to overshoot if the player keeps holding.
- **Feedback (7):** Each successful cover changed count and floor mat. Old 'Nothing to use' toast sometimes remained visible after a successful pickup160.
- **Fun (7):** The preparation loop became manageable and visibly changed the route. Baseline humble finish supplies the complete outcome evidence; this retest reached comfortable water203 and then tried the proud option.

**Top 3 fixes**
1. Clear a previous error toast immediately on successful mat pickup to raise Feedback.
2. Make the comfortable temperature band larger and audible on entry to raise Clarity.
3. Replace one repeated mat round trip with a visible stack the player can carry to raise Fun.

No assists. No terminal bath failure was reached. Proud outcome status is appended in final checks below.

Further coverage: Harbour proud attempt129-131 stayed stuck23 paces and was abandoned. The long wall-clock interval while saving this report consumed most of that retry's bell, so its duration is not evidence for ordinary player completion time. First failure125 was genuine and is the useful failure evidence. Procession fresh proud attempt190-192 set pushed=true, but time remained0 and palace distance26 after movement and18s waiting. Walking off193 correctly returned to exploration with unfinished work and unchanged meters. Parent confirmed a fix for the frozen proud branch; final verification follows.
