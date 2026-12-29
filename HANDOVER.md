# HANDOVER: continue from here
**Work is now shared. WORK_SPLIT.md says who does what and wins over the steps below.**
You are taking over my 3D game of the PCCOE campus from another Claude. Repo: https://github.com/madhavzanwar/pccoe-campus-walk
1. Pull everything: `git fetch --all`. `main` works. Five unfinished parts are on their own branches: s-canteen, s-badminton, s-tabletennis, s-football, s-ground.
2. Read docs/handover/BUILD_RULES.md, docs/handover/VIDEO_NOTES.md, docs/FACTS.md, docs/TASKS.md.
3. Start one sub-agent per branch. Give each its file: docs/handover/canteen.md, badminton.md, tabletennis.md, football.md, ground.md. Continue the saved code, do not start again.
4. Canteen first. Merge it to main and push. Then the others one by one. They touch the same lines in game.js, details.js and athlete.js, so merge carefully and test after each merge.
5. Then do docs/PROMPT_SESSION_B.md (screens, menus, playing together). For this handover you own all files.
My wishes: very real graphics and movement, people of every sport moving correctly, no bugs, no fest or events, nobody can walk through walls, simple words when talking to me. Only outside code with a clear licence, credited. No college logo without permission. No Google Maps copying.
Test: `npm i three@0.180.0 n8ao@2.1.2`, then `python3 tools/shot.py '["start",{"js":"@robot.js"}]'` must report wentInside 0. Paths like /home/claude in BUILD_RULES.md were from the old computer: use your own.

Update: a first check was made after saving. All five branches load with no errors and look good in one picture each: docs/handover/first-look.jpg. Playing, movement and merging are still untested.
