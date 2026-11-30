# A welcoming first visit

The first observed non-gamer playtest ended before satisfying play began.
The player skipped the opening text, struggled to move, watched an empty
fountain, pressed F while trying to interact, and left after approaching a
vendor and the mosaic without either beginning. Treat these as problems for
the game to solve. Reading a controls page is not a prerequisite for playing.

## Phase 1: Walking up works

Implementation in this change:

- Walking up to a named vendor or worker opens their existing conversation.
- Walking up to an activity sign begins its existing activity, including the
  mosaic. Approaching the race chariot begins the race.
- A short approach delay filters incidental boundary crossings. Leaving a
  conversation or activity does not immediately reopen it. Walk clear and
  return to visit again; E remains an optional shortcut for repeat visits.
- Solid scenery blocks automatic greetings through walls. Ambient walkers
  do not open screens simply by passing the player.
- Signs say WALK UP TO BEGIN. F no longer opens Fellowship; it is an optional
  exploration interaction alias. Fellowship remains a labeled button.

Exit check: a fresh player can approach a vendor and the mosaic, enter both
without an interaction key, and leave both without being pulled back in.
Verify on Rainbow and with a human; automated checks cannot establish delight.

Validation: production build passed; the full Rainbow GPU suite passed all
318 checks, including walking into the vendor and mosaic without an action
key, departure, return visits and a blocked greeting through a wall. Human
validation is still pending. This change has not been published.

## Phase 2: Learn while walking

Implemented after Phase 1:

- The title has one short invitation and Begin. The second instruction screen
  is gone, including the long developer paragraph from the debug title.
- Anna waits a few steps ahead in the existing court and waves. Holding W
  brings the player to her; she greets them automatically and names Theodora.
- A gold marker moves to the archway. Looking toward it advances the next
  instruction; physically walking through the arch completes the welcome.
- Each step has one contextual cue. Hesitation repeats a more explicit walking
  cue. The map, clock, developer signs and other distractions wait until the
  player is on the street. The service clock pauses throughout the welcome.
- The mouse stays free in the welcome: hold and drag to look. Help and Skip
  remain clickable. Help (also H) explains ordinary mouse capture/release,
  pauses play and can replay Anna's welcome on a later visit.
- Help offers an optional desktop click-to-walk prototype. Click nearby open
  ground and drag to look. Keyboard movement cancels a click destination;
  walls block clicks and physical collision still applies. Automatic approach
  starts conversations and activities. This prototype follows straight paths
  on nearby ground; it is not city-wide route planning or a replacement for
  mini-game controls. Compare it with non-gamers before choosing a new default.
- Touch players get joystick and drag instructions instead of keyboard cues.
  Completed welcomes persist separately from story progress. Practicing does
  not reset the morning, change inventory or grant moral rewards.

Exit check: a fresh non-gamer moves, turns, meets the welcoming person and
knows the next destination without spoken coaching or reading a controls page.
Human validation is pending; the automated walkthrough cannot establish this.

Validation: production build passed. The full Rainbow GPU suite passed all
333 checks. After removing the debug title instructions, all 16 focused
welcome checks passed again on the final build. Desktop and phone screenshots
were inspected. Coverage includes actual walking and turning through the
court, paused clocks, returning visits, practice, click walking, blocked paths
and touch controls. This phase has not been published.

## Phase 3: One satisfying five-minute journey

Implemented after Phase 2:

- On a first visit, Theodora meets the player just outside the gate court.
  Walking up hands over the existing bread parcel automatically. The normal
  inventory transfer and quiet-delivery outcome are used exactly once.
- A visible basket moves from the player's hands to a nearby table. Eleni
  and Petros each receive a loaf while Theodora thanks the player in one line.
- Theodora and the workers walk to a small roadside prayer corner with a
  cross and candles. Walking over joins a brief prayer; it is not the later
  arrival at Hagia Sophia, and awards no additional moral points.
- A short ending offers Explore the city or Begin a new morning. Exploring
  resumes the service clock and opens the city activities. Beginning again
  starts a fresh morning with a fresh parcel. Future mornings can go straight
  into the full city after the player has chosen to explore it once.
- The courtyard fountain has flowing water, moving ripples and a quiet sound
  that fades with distance. Theodora remains nearby for this morning and
  remembers the shared bread. The later church arrival remembers that same
  real delivery rather than treating the opening as a separate reward system.
- Passing crowds, distant activity signs, maps, clocks and moral meters wait
  until the short favor is complete. Help remains available. Its clock stays
  paused throughout the introduction, including pauses to learn the controls.
- Saved visits resume the current scene beside the people involved. Reloading
  the handoff or ending cannot duplicate bread or rewards. The workers, table
  and prayer corner remain after choosing to explore.

Exit check: the player finishes within roughly five minutes, can describe
what happened and whom they helped, and identifies something they enjoyed.
Human validation of enjoyment and duration is still pending. The automated
route checks completion and recovery; it does not establish delight.

Validation: production build passed. The full Rainbow GPU suite passed all
355 checks. After the final meter, marker and return-message refinements,
all 22 focused first-journey checks passed on the final build. Desktop and
phone screenshots were reviewed. Checks cover physical walking, one-time
parcel transfer, visible sharing, prayer, paused time, save recovery, city
unlocking, crowd restoration, touch controls and starting another morning.
This phase has not been published.

## Phase 4: Make each activity welcoming

Implemented: contextual action buttons, one short task cue, Face the marker,
visible Retry and Return, and clocks that wait during initial navigation.
Controls can be opened without consuming task time. The mosaic has a longer
work window and marks its loose tile; the cistern has a physically tested
dry-rim path and shared walking pace. Baths mark their first task and distinguish
approach instructions from actions within reach. Critic findings and retests
are recorded separately in the NON-GAMER-CRITIC reports. The exit check below
remains a human usability target, not an assertion about every player.

Automatic entry is only the beginning: audit each mini game's first action,
controls, feedback, failure recovery and ending. Introduce the task through
a demonstration or a single contextual instruction. Use visible, clickable
choices where appropriate. Delay timers until learning is complete. Favor
forgiving pacing and easy retries. Make departure and return easy to discover.

Start with the mosaic and vendor interactions from the observed playtest,
then improve other activities one at a time. Test whether automatic activity
entry interrupts exploration; adjust the marked entrance rather than adding
an unexplained interaction key.

Exit check: a new player understands and completes each revised activity
without coaching, and understands its outcome.

## Phase 5: Earn another visit

The study workflow is ready in NON-GAMER-PLAYTEST.md. Optional in-game feedback
and local JSON export record progress, inputs, first movement/turning and
hesitation without sending data to a server. Independent model critics are
reviewing the full route and activities. Human sessions and voluntary returns
are still pending; model runs do not complete that evidence requirement.

Watch three to five fresh Orthodox non-gamers play independently. Do not
explain controls. Record hesitation, attempted actions, mistaken keys,
first meaningful interaction, first completed favor and spontaneous enjoyment.
Ask what they enjoyed and whether they would choose to return. Revise the
earliest recurring obstacle before adding more content.

Use initial targets of movement within one minute, conversation within two,
and a meaningful completed action within five. These are design targets,
not claims about measured results. Seek voluntary return play and sharing
after the first experience works. Save the original tester's next visit for
a substantially improved welcome.
