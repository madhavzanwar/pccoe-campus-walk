# Canteen (branch s-canteen) - DO THIS FIRST
Owner's words: it is a Nescafe coffee shop where Maggi, pasta, puffs and coffee are bought. Right next to it is a vending machine. Going further front there is a Xerox shop. Then you go inside the main canteen, which has benches. The canteen on main is wrong.
State: game/canteen.js (about 360 lines) is written; old code removed from campus.js; small game.js edit. It had only just been written: NO pictures checked yet.
Left: check every view (outside, coffee shop, vending machine, Xerox and stationery, hall, night), fix look, people eating and queueing, buy buttons, walk from coffee shop to food counter, robot test, merge.

Common: read BUILD_RULES.md and VIDEO_NOTES.md first. The code was saved while the helper was still working. It passes a syntax check only; nobody has reviewed or fully tested it. Read it before trusting it. When merging, take main's athletes.json. Finished = loads with no errors, looks real in pictures, robot test reports 0.

## Codex checks and additions
Continued the saved branch rather than rebuilding it. Added pretend coffee, Maggi, pasta, puff, snack, water and meal buttons at three nearby interaction spots. Named the stationery and Xerox shops from FACTS.md. No new outside code or assets.

Checked coffee kiosk, vending machine, shops and hall in day pictures, plus kiosk and food counter at night. Six simulated minutes: 6 walkers, both queues served, 0 invalid positions. The player reached the food counter from the coffee shop through 8 route points. Robot: 312000 steps, 16 rooms, wentInside 0, neverMoved 0. Optional Google fonts are blocked by the screenshot runner; no game exception was reported. Reusable queue check: tools/canteen_test.js.

Room sizes, menu, prices on the painted board and crowd behaviour remain guesses. Real phone hardware and normal-laptop frame rate have not been measured on this software-rendered cloud computer. Screenshots are saved outside the checkout in /workspace/setup/pccoe/canteen-review/.

Purchase checks: 16 successful button clicks at 1100 x 680 and 390 x 844, Back to campus and Escape passed, 0 page errors. Phone checks used a browser viewport, not a physical phone. The first menu capture timed out under software rendering; the rerun with a longer screenshot timeout passed. Final entrance/day/night and shop pictures after the main merge are in /workspace/setup/pccoe/canteen-final/; the corrected shop names are visible there.
