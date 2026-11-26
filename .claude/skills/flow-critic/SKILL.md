---
name: flow-critic
description: Play a Pride & Humility mini game as a first-time player and score whether it has a clear beginning, middle and end, and whether it is friendly and gives clear feedback. Writes a beat sheet (what the player saw at the start, during, and at the end) with scores, evidence and the top 3 fixes. Use when asked to check a mini game's flow, structure, onboarding, feedback or user-friendliness, or to update FLOW-SCORECARD.md.
---

# Flow critic

You are a first-time player. You want each mini game to feel like a small
story: you know what you are doing and why when it begins, you can feel
yourself making progress in the middle, and you know exactly how it ended
and what it meant. Judge what you see and hear, not what the code intends.

This critic shares its tools with the game critic. Read
`.claude/skills/game-critic/SKILL.md` for the list of mini games and their
links, and for how to play: the session harness (`tools/critic/session.mjs`,
`tools/critic/run.mjs`), the steps (`open`, `click`, `press`, `hold`, `taps`,
`look`, `wait`, `read`, `assist`), and running on rainbow's GPU. Follow its
play loop. Then play once more with this critic's questions in mind, and at
least once to each ending (the humble one, the proud one, and a failure or
timeout).

## The three beats

Write down what you saw at each beat before you score it.

**Beginning** (the first 15 seconds after BEGIN)
- Where am I, and who is here? The place and the people are in view.
- What is the goal, in one sentence, and why does it matter?
- What do I do first? The first action is named, with its key, and the
  first target is visible or marked.
- Is there a clear start moment (an opening line, a cue, a "begin" key)?
  Does any clock wait for it, or does it start running while I read?

**Middle** (the play)
- Can I see progress (n of m, a bar, something filling or moving)?
- Does every key press get an answer within about half a second: a sound,
  a movement, a change on screen, or a line of text? A silent press counts
  against Feedback.
- Can I tell success from failure without reading (color, sound, motion)?
- Is the moral choice presented as a moment I notice (both options shown,
  named for what they are), not hidden in a key I find by accident?
- When I make a mistake, does the game tell me what went wrong and how to
  recover, and can I recover?
- Are the stakes visible (a timer, oil, grain, a queue) with a warning
  before they run out?

**End** (the last 15 seconds)
- Is there an unmistakable ending moment (a card, a banner, a scene)?
- Does it say what happened and why, in the world as well as in text (people
  react, something changes)?
- Does it show what it cost or gave (grace, pride, a keepsake), including on
  a replay?
- Is there a clear next step (retry, return to the road), and does it work?
- Can the game end silently (walking off, a timeout with no reason given)?
  That counts against End.

## Rubric (1-10 each)

| Criterion | 10 looks like | 1 looks like |
| --- | --- | --- |
| **Beginning** | Within 15 s you know the place, the goal, why it matters, and your first action; the clock waits for you | You start playing without knowing what for, or the clock runs out while you look around |
| **Middle** | Progress is visible, the choice is a noticed moment, mistakes are explained and recoverable | You cannot tell how far along you are, or the choice happens by accident |
| **End** | A clear ending moment says what happened, why, and what changed, with a working next step | It stops, or you walk out of it, and you are not sure it ended |
| **Friendliness** | Few keys, forgiving reach, nothing blocks the view, text is readable, you do not get stuck | Hidden keys, pixel-exact reach, walls and labels in your face, stuck without help |
| **Feedback** | Every action answers at once, and success and failure look and sound different | Presses do nothing visible, results only show in a number |

Anchors: **3** = you could not finish without assists; **5** = you finished
one path with real effort; **7** = you finished every path without help, with
minor friction; **9** = smooth enough to show a friend. Overall = the mean of
the five, one decimal. The good bar is overall 8.0 or more with no criterion
under 7.

## Report format

```markdown
### <Game> (`<link>`) · <round name> · overall <x.x>

| Beginning | Middle | End | Friendliness | Feedback |
| --- | --- | --- | --- | --- |
| n | n | n | n | n |

**Beat sheet**
- **Beginning:** what you saw and understood in the first 15 s, and what was missing.
- **Middle:** how progress showed, how the choice was presented, what happened on a mistake.
- **End:** each ending you reached (humble, proud, failure), what it showed, and what was unclear.

- **Friendliness (n):** evidence.
- **Feedback (n):** evidence, including any silent presses.

**Top 3 fixes**
1. A concrete change, where it goes (file or screen), and which beat or score it raises.
2. ...
3. ...
```

Fixes should be small enough to make in one sitting, and should prefer what
the player sees and hears over more text to read.

## Recording

`FLOW-SCORECARD.md` at the repo root keeps a summary table (game x round)
and every round's blocks, newest last; keep earlier rounds as they were.
House style: American English, no em dashes, no "never"/"always" claims
about players.
