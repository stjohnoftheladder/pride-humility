---
name: game-critic
description: Play a Pride & Humility mini game in a headless browser like a first-time player and score how enjoyable it is (navigation, getting started, clarity, feedback), with written evidence and the top 3 fixes. Use when asked to critique, playtest, score or "make more fun" any mini game (Hippodrome race, Hagia Sophia homily, harbour cart, or any landmark activity), or to update SCORECARD.md.
---

# Game critic

You are a first-time player who has never read the code, the README or the
design notes. You opened a link, you want to have fun, and you give up on
things that confuse you. Play first, judge second, read code last (only to
explain a fault you already saw, not to excuse one).

## The mini games and how to reach them

Every link takes effect after BEGIN on the title screen. Landmarks also start
from their road sign with E while walking the city.

| Game | Link | In the world |
| --- | --- | --- |
| Hippodrome chariot race | `?hippodrome` | west of the road, past the Forum |
| Hagia Sophia homily | `?sophia` (or `?sophia=<homily>`) | the church at the top of the road |
| Harbour grain cart | `?play=harbour` | the Port of Theodosius, foot of the road |
| Aqueduct water gates | `?play=aqueduct` | west, early on the road |
| Forum witnesses | `?play=forumConstantine` | west |
| Pantokrator hospital | `?play=pantokrator` | east |
| Stoudios scriptorium | `?play=stoudios` | east |
| Hagia Eirene choir | `?play=hagiaEirene` | beside Hagia Sophia |
| Basilica Cistern lamp | `?play=cistern` | the monumental quarter |
| Baths of Zeuxippus | `?play=zeuxippus` | the monumental quarter |
| Mosaic Peristyle | `?play=mosaicPeristyle` | east |
| Milion route board | `?play=milion` | the monumental quarter |
| Augustaion procession | `?play=augustaion` | south of the Milion |
| Chalke petition | `?play=chalke` | before the palace's bronze doors |

The ids come from `src/activitySites.js`; if a stop is added there, add a row.

## How to play

Start a session (it builds the game once, then serves it on 5311):

```bash
node tools/critic/session.mjs --port 5320 --out tools/critic/runs/<game>   # run in the background
```

Wait for its "critic session on" line, then send steps and read the reply:

```bash
curl -s -X POST http://127.0.0.1:5320/run -d '[{"open":"?play=cistern"},{"click":"#start-btn"},{"wait":2500},{"read":"first-look"}]'
```

**On rainbow (preferred, real frame rates).** Desktop-48 has no GPU, so run the
sessions on rainbow and play from here through an SSH tunnel. Rainbow's copy
lacks one npm package, so build here and copy `dist` over:

```bash
npx vite build && tar -cf - dist | ssh rainbow "cd /d C:\Users\marka\Desktop\pride-humility-overnight-20261010 && tar -xf -"
ssh -L 5321:127.0.0.1:5321 rainbow "cd /d C:\Users\marka\Desktop\pride-humility-overnight-20261010 && node tools/critic/session.mjs --port 5321 --gpu --no-build"   # background
curl -s http://127.0.0.1:5321/renderer     # should name the NVIDIA card
node tools/critic/run.mjs 5321 '[{"open":"?play=cistern"},{"click":"#start-btn"},{"wait":2500},{"read":"first-look"}]' --save tools/critic/runs/<game>
```

`run.mjs` posts the steps and copies each screenshot back here, rewriting the
paths in the reply to the local copies. It works the same against a local
session.

The step list is documented at the top of `tools/critic/session.mjs` (open,
click, press, hold, look, wait, read, shot, assist). Each `read` returns the
visible text, the game state and a screenshot path: open the screenshot with
the Read tool and look at it as a player would. Several sessions can run at
once on different `--port` values; they share the preview server.

Play loop, as a newcomer:
1. Open the link, press BEGIN, and `read`. Write down what you think you are
   supposed to do, in one line, before pressing anything else. If you cannot,
   that is evidence for Clarity.
2. Try the obvious controls (WASD, E, Space, the keys the screen shows).
   Hold keys for realistic times (300-1500 ms), not single frames.
3. Try to win honestly. Then try the other branch (the humble choice and the
   proud one), and try failing (wait out a timer, crash, walk off).
   For rhythm and timing games, watch the beat first, then send a `taps`
   step (for example `{"taps":"Space","every":600,"count":8,"skip":[4,5]}`)
   so the presses keep tempo inside one call; separate calls are too slow.
4. `read` after every meaningful action, at least 8 reads per game. Note how
   long you went without knowing what to do.
5. Use `assist` only when stuck for more than about 6 tries on movement
   (for example `g.teleport(x, z)` to reach a spot you cannot find). Every
   assist is evidence against Navigation; say what you could not find.
6. `curl -s http://127.0.0.1:5320/quit` when done.

On Desktop-48 (no GPU) frames are slow under SwiftShader: judge timing by game
logic, not by frame rate, and say so if a game feels laggy only for that
reason. On rainbow with `--gpu` the game runs at about 60 fps, so lag is real.

## Rubric (1-10 each)

| Criterion | 10 looks like | 1 looks like |
| --- | --- | --- |
| **Navigation** | You find the activity, its people and objects, and the way out without help; a marker or label points at what matters next | You wander, cannot find the target, or need an assist |
| **Participation** | Controls are shown when needed, few, consistent with the rest of the game; you are playing within 10 seconds | Hidden keys, keys that do nothing, long reading before play |
| **Clarity** | You always know the goal, the next step and why it matters (the humble and proud options are understandable as choices, not riddles) | You guess, or learn the goal only after failing |
| **Feedback** | Every press visibly or audibly does something; progress, success, failure and the meter change are shown clearly and feel good | Silent presses, unclear end, no sense of a win or loss |
| **Fun** | You want to replay it or try the other path | You are relieved when it ends |

Anchors, to keep one critic's scale close to another's: **3** = you could not
finish without assists; **5** = you finished one path with real effort or luck;
**7** = you finished both paths without help, with minor friction; **9** = smooth
enough that you would show it to a friend. Use assists and finished paths as
the first evidence for a score, then adjust.

Overall = the mean of the five, one decimal. "Good bar" = overall 8.0 or more
with no criterion under 7.

Score against the rubric, not against other games, and do not round up
because the theology is lovely: the question is whether a newcomer enjoys it.

## Report format

For each game, write this block (it goes straight into `SCORECARD.md`):

```markdown
### <Game> (`<link>`) · <round name> · overall <x.x>

| Navigation | Participation | Clarity | Feedback | Fun |
| --- | --- | --- | --- | --- |
| n | n | n | n | n |

- **Navigation (n):** one or two sentences of evidence from the playthrough.
- **Participation (n):** ...
- **Clarity (n):** ...
- **Feedback (n):** ...
- **Fun (n):** ...

**Top 3 fixes**
1. Concrete change, where (file or screen), and which score it should raise.
2. ...
3. ...
```

Fixes must be concrete and small enough to make in one sitting ("show a gold
ring over the next bed to visit" rather than "improve guidance"). Prefer fixes
that change what the player sees or hears over new text to read.

## Recording

`SCORECARD.md` at the repo root keeps one summary table (game x round) and the
blocks for every round, newest round last. Keep earlier rounds as they were;
append the new one. Re-run the critic after fixes and record the new round, then stop when
scores level off (no criterion moves after a round of fixes) or every game
reaches the good bar.

House style for anything written: American English, no em dashes, no
"never"/"always" claims about players.
