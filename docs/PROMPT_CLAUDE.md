Continue my 3D game of the PCCOE college campus: https://github.com/madhavzanwar/pccoe-campus-walk
Run `git fetch --all`. Read WORK_SPLIT.md first, then docs/handover/BUILD_RULES.md, VIDEO_NOTES.md, badminton.md and ground.md.

Do ONLY these two jobs. Codex, used by my friend, does everything else. Do not touch its branches or files.
My limit is small: work alone without sub-agents, take few pictures, and push after every finished step.

JOB 1: BADMINTON (branch s-badminton)
Continue the saved code, do not start again. It already loads. Left to do:
- Hall: 4 courts, 4 nets in one line, students really playing, washrooms at the far end.
- When my character walks to a free court he can play a full match: Easy, Medium, Hard, first to 11, win by 2, laptop keys and phone buttons.
- The racket must really meet the shuttle (under 0.12 m). No sliding feet, no stuck moments. The player must be able to win on Easy.
- Test 100 points computer against computer and tell me the numbers.
Then merge into main, test, push.

JOB 2: VOLLEYBALL (branch s-ground, file game/sports/ground_volley.js)
- Only to watch, not to play. Full rally: serve, receive, set, jump, spike, block. Hands must meet the ball, jumps must look natural.
- Blue-grey court with olive border, red-and-white posts, beside the sports complex.
- Remove the black spots in the grass.
- Cricket and kabaddi are in the same branch. Check only that they load and do not break. Merge the whole branch into main, so Codex can improve them there.

RULES
- Before each merge: pull main, keep both sides' changes, use main's athletes.json, test again. The game must load with no errors and `tools/robot.js` must report wentInside 0.
- Never force push. No fest or events. No real logos. Outside code only with a clear licence.
- Tick your job in WORK_SPLIT.md when it is merged.
- Use very simple words with me. Show me pictures after each job. Say honestly what you did not test.
