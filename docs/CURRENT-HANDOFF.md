# Current handoff

Saved November 29, 2026. Both computers are to remain running. The user
explicitly canceled the earlier shutdown request. Do not schedule shutdowns.

## Verified state

- Production build succeeded. Previous full Rainbow GPU suite: **384 checks passed**.
  After the harbour update: **9 cart checks and 28 shared activity checks passed**
  on Rainbow. The full suite was not repeated for this bounded change.
- Latest build was copied to Rainbow's dist directory. Nothing was published.
- Changes are saved in the working tree; no commit or push was made in this pass.
- Phases 1 through 4 have implementations and regression coverage. Phase 5
  has local feedback/export tooling and a human study protocol. Actual human
  playtests and voluntary return behavior remain unverified.

## Critic evidence

Three independent model critics reviewed the opening, vendor discovery and
all 14 main activities. Reports retain failed attempts, assists, baseline
scores and partial retests. These are simulated non-gamer reviews, not human
participants. Usage-limit interruptions prevented a complete final-build
retest of every ending. Do not claim the whole game meets the 8.0 good bar.

- [Opening, mosaic, Milion, race, Sophia](NON-GAMER-CRITIC-A.md)
- [Aqueduct, forum, hospital, scriptorium, choir](NON-GAMER-CRITIC-B.md)
- [Cistern, baths, procession, petition, harbour](NON-GAMER-CRITIC-C.md)
- [Human study protocol](NON-GAMER-PLAYTEST.md)
- [Phased plan and implementation](FIRST-VISIT-PLAN.md)

Later critic messages confirmed a seven-lap race finish using the visible
steering-help toggle; the corrected Sophia doorway label; Milion retaining
3/3 after thanks; and a cistern humble finish using visible walking controls
without a debug assist. Those confirmations did not include new rubric scores.

## Changes prompted by the review

Fixed clipped activity controls, mismatched prayer/doorway cues, misleading
tile-turn counts, hospital supply ambiguity, bath reach/action mismatches,
Milion's regressing arrival count, and the procession's paused proud branch.
Added a dry-rim cistern route, companion pacing, continuous physical marker
walking, optional race steering help, and a homily-text toggle. Hospital
guidance now starts with Theophano rather than steering a trusting newcomer
toward the patron-first outcome. Choir spacing and starting view were revised.

## Next bounded task

The harbour cart follow-up now has steering help on by default, following
the clear quay lane while the player holds Drive. Players still brake and
choose whether to help Gregorios; manual steering is available. Stuck recovery
watches actual displacement and retry clears recovery state. Held vehicle
buttons now survive contextual prompt changes. Both delivery branches reached
the ship with 100% grain in focused GPU checks; a visible Drive-button hold
also completed delivery. This does not establish human enjoyment.

The [cart-only critic retest](HARBOUR-CRITIC-RETEST.md) is complete: **7.8**
(Navigation 8, Participation 9, Clarity 8, Feedback 8, Fun 6), up from 4.8.
Both deliveries succeeded with 100% grain and no assists; timeout explained
the failure and unchanged meters. Eleven screenshots were inspected. Humble
was played before the final held-button update; proud and timeout reopened
the final build. The latest humble route passed the automated GPU check.

This bounded pass is complete. The remaining cart concern is replay appeal:
steering help makes most of the route a held button. Foreground sacks also
obscure the porter. If further cart work is requested, start with the camera
and porter visibility, then consider a small optional delivery variation.
Do not add difficulty merely to raise a score. Human testing remains needed.
No new broad all-game review was started.

Other remaining concerns include rhythm-task ease, petition guidance,
exploration HUD density, and whether the experience actually invites return.
The current reports identify limits; successful automated tests do not
establish enjoyment.

## Economical workflow

Use one agent, one bounded issue, concise updates and targeted checks.
Reserve a full suite for a completed group of changes. Reuse saved evidence;
do not replay all successful paths after each small fix. Ask before starting
another broad critic pass. A fresh chat can continue from this file and the
specific activity report without replaying the entire conversation.

Raw screenshots/transcripts are saved under tools/critic/runs/non-gamer-a,
non-gamer-b and non-gamer-c. The full final test log is saved on both machines
under tools/critic/runs/final-suite.log. Those artifacts are ignored by Git.
