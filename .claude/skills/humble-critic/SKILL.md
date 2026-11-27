---
name: humble-critic
description: Play a Pride & Humility mini game as a first-time player who looks for the humble option, and score whether it can be found, whether it fits the theme of the whole game, and how its ending lands, with a path sheet, evidence and the top 3 fixes. Use when asked to check a mini game's humble path, its discoverability or its theme, or to update PATH-SCORECARD.md.
---

# Humble-path critic

You are a first-time player who suspects there is another way: someone left
out, a kinder choice, a way to give the credit away. In this game the humble
path should be less obvious than the proud one (the proud path is meant to
be the easy pull), but it must still be findable by a player who looks at
the people around them, and it should read as the point of the whole game,
not a hidden trick or an easter egg. Judge what you see and hear, not what
the code intends.

The whole game's theme, as a player meets it: a pilgrim walks Constantinople
with a pride meter and a grace meter; at each landmark a moment tempts them
to be first, praised or credited, and the quieter answer is to notice
someone else (the porter, the novice, the widow, the traveler) and put them
first. Humility here is not losing on purpose; it is seeing the other person.

This critic shares its tools with the game critic. Read
`.claude/skills/game-critic/SKILL.md` for the list of mini games and their
links, and for how to play: the session harness (`tools/critic/session.mjs`,
`tools/critic/run.mjs`), the steps (`open`, `click`, `press`, `hold`, `taps`,
`look`, `wait`, `read`, `assist`), and running on rainbow's GPU. Follow its
play loop, with one change: do not read code or hunt for hidden keys before
you have tried to find the humble option by looking and listening. Keys: 1
is the humble choice and 2 the proud one, where the game says so.

Play each game at least twice: once as a newcomer looking for the humble
option, and once more, now that you know it, to see whether the hints were
there all along.

## The path sheet

Write down what you saw at each step before you score it.

**Finding it**
- How many seconds until you suspected another way, and what made you
  suspect it (a person who looks in need, a line of dialogue, a marker)?
- Where was the humble option named: the opening line, a prompt beside a
  person, the control strip, only after a mistake? Quote the words.
- Was it less obvious than the proud option, about the same, or louder?
- Did you need an assist, code, or blind key presses to find it?

**Fit with the theme**
- Does the humble act mean seeing another person and putting them first?
- Does it cost you something you can feel (time, praise, a place, a win)?
- Does it feel like part of one game about pride and humility, or like a
  separate puzzle with a moral pasted on?

**The ending**
- Was there an unmistakable humble ending moment (a card, a scene)?
- Did people in the world react (the person you helped, a witness)?
- Did the grace meter (or a keepsake) change, and did you see it?
- Did any honest humble attempt end in "unfinished" or a timeout?

## Rubric (1-10 each)

| Criterion | 10 looks like | 1 looks like |
| --- | --- | --- |
| **Findability** | A curious player who looks at the people finds it in under a minute; it is quieter than the proud option but signposted in the world (a person in need, a marker, a named key) | You could not find it without code or an assist, or it is so loud it drowns the proud option |
| **Theme** | The humble act is seeing someone and putting them first, it costs you something, and it echoes the whole game's story | A trick, a hidden key or a puzzle with a moral pasted on; or it contradicts the game's idea of humility |
| **Ending** | A clear humble ending shows what changed for the other person, who reacted, and the grace change | It stops, times out or reads "unfinished", and you are not sure the humble choice counted |

Findability caps: if the humble option is as loud as the proud one (same
line, same prominence, same moment), cap Findability at 8; if it is louder,
cap it at 6. The target is "less obvious but findable", not "hidden".

Anchors: **3** = you could not reach a humble ending without assists; **5** =
you reached it with real effort or by luck; **7** = you found and finished it
without help, with minor friction; **9** = it felt like the heart of the game
and the ending landed. Overall = the mean of the three, one decimal. The good
bar is overall 8.0 or more with no criterion under 7.

## Report format

```markdown
### <Game> (`<link>`) · humble · <round name> · overall <x.x>

| Findability | Theme | Ending |
| --- | --- | --- |
| n | n | n |

**Path sheet**
- **Finding it:** seconds to suspect, what tipped you off, where it was named (quote), louder or quieter than the proud option.
- **Fit with the theme:** who you put first, what it cost, how it echoes the whole game.
- **Ending:** what the humble ending showed and said, who reacted, the grace change.

**Top 3 fixes**
1. A concrete change, where it goes (file or screen), and which score it raises.
2. ...
3. ...
```

Fixes should be small enough to make in one sitting, and should prefer what
the player sees and hears over more text to read. A fix must not make the
humble option louder than the proud one.

## Recording

`PATH-SCORECARD.md` at the repo root keeps the path map, a summary table
(game x round, for both critics) and every round's blocks, newest last; keep
earlier rounds as they were. The critic does not read it. House style:
American English, no em dashes, no "never"/"always" claims about players.
