# Who does what (this replaces the job list in HANDOVER.md)
| Job | Branch | Who | Merged |
|---|---|---|---|
| Badminton | s-badminton | Claude | [x] |
| Volleyball, then merge the whole wide ground | s-ground | Claude | [x] |
| Canteen | s-canteen | Codex | [x] |
| Football | s-football | Codex | [x] |
| Gym, table tennis, carrom (moved to Claude on 29 December, the owner asked) | s-tabletennis | Claude | [x], small fixes left, see below |
| Cricket and kabaddi improvements | new branch, after s-ground is merged | Codex | [ ] |
| Screens and menus | new branch | Codex | [ ] |
| Playing with friends: ideas, then ask the owner | new branch | Codex | [ ] |

Before every merge: pull main, keep both sides' changes, test, push. Never force push.
Prompts: docs/PROMPT_CLAUDE.md and docs/PROMPT_CODEX.md

Left in table tennis: Hard is too hard (no test player won), 13 of 3601 bat hits were more than 12 cm away, phone buttons and a full match with real keys are not tested.
Left in volleyball: a foot sometimes slips, the ball brushes a body about once in 7 rallies.
