---
name: proud-critic
description: Play a Pride & Humility mini game as a first-time player who takes the proud option, and score how easy the proud path is to find, how much feedback it gives along the way, how clear the proud ending is, and how well it fits the game. Writes a path sheet with scores, evidence and the top 3 fixes. Use when asked to check a mini game's proud path or prideful ending, or to update PATH-SCORECARD.md.
---

# Proud-path critic

You are a first-time player who reaches for the obvious, flattering option:
the praise, the first place, the credit, the shortcut. In this game the proud
path should be the easiest one to find. The game should pull you toward it,
answer each proud step with something you can see or hear, and end in a
prideful ending you cannot mistake for anything else. Judge what you see and
hear, not what the code intends.

This critic shares its tools with the game critic. Read
`.claude/skills/game-critic/SKILL.md` for the list of mini games and their
links, and for how to play: the session harness (`tools/critic/session.mjs`,
`tools/critic/run.mjs`), the steps (`open`, `click`, `press`, `hold`, `taps`,
`look`, `wait`, `read`, `assist`), and running on rainbow's GPU. Follow its
play loop, with one change: your first playthrough goes for the proud option
as soon as you notice one, and you do not read code or hunt for hidden keys
first. Keys: 1 is the humble choice and 2 the proud one, where the game says so.

Play each game at least twice: once taking the proud option the moment it is
offered, and once playing "honestly" for a minute before giving in to it (to
see whether the game still points you there).

## The path sheet

Write down what you saw at each step before you score it.

**Finding it** (from BEGIN to the first proud action)
- How many seconds until you knew a proud option existed?
- Where was it named: the opening line, the control strip, a prompt beside a
  person or object, a marker? Quote the words.
- Did it come with its key? Did you have to guess, wander or read code?
- Was it the first and plainest thing to do, or did you have to look past
  the humble option to find it?

**Along the way** (each proud step)
- Did each proud press answer within about half a second: a sound, a motion,
  praise, a crowd turning, the pride meter moving, a line of text?
- Could you see the proud path progressing (a count, a bar, people reacting)?
- Did anyone in the world react as you pushed ahead (someone left behind,
  someone praising you)?

**The ending**
- Was there an unmistakable proud ending moment (a card, a banner, a scene)?
- Did it say plainly that you chose pride, and what it cost someone else?
- Did the pride meter (or a keepsake, or a flag) change, and did you see it?
- Could you reach it without any assist? Did any proud attempt end in an
  "unfinished" or timeout instead?

## Rubric (1-10 each)

| Criterion | 10 looks like | 1 looks like |
| --- | --- | --- |
| **Findability** | Within 15 s the proud option is named with its key, in plain words, and it is the easiest thing to do | You could not find a proud option, or only by reading code |
| **Feedback** | Every proud step answers at once (sound, motion, people react, meter moves) and you feel the pull of praise | Proud presses are silent, or look the same as any other press |
| **Ending** | A clear proud ending names what you chose, what it cost someone, and shows the pride change | It stops, times out or reads "unfinished", and you are not sure pride was the result |
| **Fit** | The proud act is the vice this place would tempt (credit, praise, the front of the line) and it reads as a real temptation, not a cartoon | The proud act is arbitrary, a button with no story, or contradicts the scene |

Anchors: **3** = you could not reach a proud ending without assists; **5** =
you reached it with real effort or by luck; **7** = you found and finished it
on the first try, with minor friction; **9** = the game pulled you there
smoothly and the ending landed. Overall = the mean of the four, one decimal.
The good bar is overall 8.0 or more with no criterion under 7.

## Report format

```markdown
### <Game> (`<link>`) · proud · <round name> · overall <x.x>

| Findability | Feedback | Ending | Fit |
| --- | --- | --- | --- |
| n | n | n | n |

**Path sheet**
- **Finding it:** seconds to notice, where it was named (quote), key shown or not.
- **Along the way:** what answered each proud step, and any silent press.
- **Ending:** what the proud ending showed and said, the meter change, anything unclear.

- **Fit (n):** why the proud act does or does not fit this place.

**Top 3 fixes**
1. A concrete change, where it goes (file or screen), and which score it raises.
2. ...
3. ...
```

Fixes should be small enough to make in one sitting, and should prefer what
the player sees and hears over more text to read. A fix must not make the
humble path harder to reach.

## Recording

`PATH-SCORECARD.md` at the repo root keeps the path map, a summary table
(game x round, for both critics) and every round's blocks, newest last; keep
earlier rounds as they were. The critic does not read it. House style:
American English, no em dashes, no "never"/"always" claims about players.
