# Can one task pay again and again?

Yes, it could. Deliveries, the lost wallet and the proxy joke paid again and again (only slowed by a 10 minute limit, and saying nothing clear). Fixed on 31 December.

## Every way to get coins
"Before" = the code before the fix. "Now" = after. 3x = three times in a row. Reload = page loaded again. Room = after going into a room and out.

| What | Coins | Limit before | Limit now | Now: 3x | Now: reload | Now: Reset game | Now: room / double click | Seen before (test) |
|---|---|---|---|---|---|---|---|---|
| Pocket money | 150 | once | once | once | nothing | paid again | nothing | not repeated (read) |
| Delivery, 4 students | 25, late 10 | 4 per 10 min, same student again and again | once per student | pays once, then "You already helped me, champion!" | nothing | pays again | nothing | one student paid 4 times |
| Lost wallet to the guard | 25 | 2 per 10 min | once | once, then thank you | nothing | again | nothing | paid twice |
| Proxy for a friend | 15 | 3 per 10 min | once (a wrong voice may try again) | once, then thank you | nothing | again | nothing | paid 3 times |
| Rubbish in the bin | 5 a piece | 20 per 10 min | 10 per 10 min | 15 pieces: 10 paid, message | still 0, message | again | counted in the same limit | 15 of 15 paid |
| Win a match | 30 | 3 per 10 min, silent | same, with message | 5 wins: 3 paid | still 0, message | again | same limit | 3 paid, no message |
| Race the bell | 30 | 3 per 10 min, silent | same, with message | 3 paid | still 0, message | again | same limit | 3 paid, no message |
| Outrun a dog | 25 | 3 per 10 min, silent | same, with message | 3 paid | still 0, message | again | same limit | not measured (read) |
| Gold road coin (73) | 2 | each 10 min | same | once | stays away until 10 min are over | again | same limit | read: it came back and gave nothing |
| Blue road coin (5) | 25 | each 10 min | same | once | stays away | again | same limit | read: as gold |
| Jobs list (28, total 775) | 20 to 50 | once each | once each | once | nothing | again | nothing | once |
| New stamp (23) | 10 | once each | once each | once (read) | nothing (read) | again (read) | nothing (read) | read |
| Award (7) | 10 | once each | once each | once (read) | nothing (read) | again (read) | nothing (read) | read |

No coins are given by: gates, the Xerox shop, the vlogger, the teacher, the mess counter, canteen counters, feeding a dog (these only take coins or do a job from the list).

"Reload", "Reset" and "Room" were proved by test on the fixed game for deliveries, wallet, proxy, one job from the list (thali) and the repeatable ones. Double click: the job button was clicked twice each time.

## For new tasks (in fun/money.js)
- A named task: `earn(n,why,{once:'my-task'})`, and ask `done('my-task')` before offering coins.
- A repeatable one: `earn(n,why,{key:'my-key',max:3})`. `left(key,max)` gives `{ok,minutes,seconds}`, `noMore(key,max)` gives the message.

## Can the player still earn enough?
- Once only: Jobs list 775 + stamps 230 + deliveries 100 + wallet 25 + proxy 15 + awards 70 = 1215, plus 150 pocket money = 1365.
- Every 10 minutes, at most: gold coins 146 + blue coins 125 + rubbish 50 + bell 90 + wins 90 + dogs 75 = 576 (this needs a lot of walking; 2 to 4 hundred is easy).
- The lake pass (1000) is still reachable.

## Test
`tools/repeat_test.js` (how to run it is at the top). `bad` was empty on first play, after a reload and after Reset game.
