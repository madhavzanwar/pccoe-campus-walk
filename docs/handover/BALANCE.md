# Money balance
Run `node tools/balance.mjs` after changing any number. Minutes are estimates (walking there included), not measured with players.

## Coins coming in
| Income | Coins a time | Minutes | Most in 10 minutes |
|---|---|---|---|
| Library quiz (other helper) | up to 1000 | about 5 | 1000 (average used: 400 / 600 / 800) |
| Scooter time ride | 80 / 130 / 200 | 2.5 | 200 |
| Lost ID cards | 30 a card, 200 for all five | up to 4 | 200 |
| Penalty shootout | 30 a goal, 200 for five | 2 | 200 |
| Photo walk | 150 | 3 | 150 |
| Win badminton, table tennis or carrom | 30 | 4 | 90 |
| Race the bell | 30 | 1.5 | 90 |
| Delivery (late: 10) | 25 | 1.5 | 100 |
| Lost wallet | 25 | 2 | 50 |
| Outrun a dog | 25 | 1 | 75 |
| Rubbish in a bin | 5 | 0.4 | 100 |
| Proxy attendance | 15 | 0.7 | 45 |
| Coins on the road | 2, blue 25 | while walking | about 30 to 80 in normal play |
| Stamps (once) | 10 | | about 230 in all |
| Jobs list (once) | 20 to 50 | | about 445 in all |
| Awards (once) | 10 | | 60 in all |
| Pocket money (once) | 150 | | |

## Prices
| Thing | Coins |
|---|---|
| A date | 2000 |
| Lake pass (scooter in Ganesh Talav) | 1500 |
| Funny horn | 1200 |
| Golden scooter / Moon jump / Big head | 500 / 250 / 200 |
| Sunglasses / Party hat / Confetti | 120 / 80 / 60 |
| Mess thali / canteen meal / pasta | 75 / 70 / 70 |
| Fake ID card / helmet | 50 / 40 |
| Maggi / sandwich / coffee, puff, cold drink, water | 40 / 35 / 20 |
| Samosa, vada pav / chai, tea, chips / biscuits / dog bite | 15 / 10 / 5 / 10 |

The first three prices are the owner's new ones. The code on this branch still has the old horn and lake pass prices.
Food needed: about 75 to 100 coins in 10 minutes.

## When can they be bought (horn, then lake pass, then date)
| Player | Horn | Lake pass | Date | Without any quiz: all three |
|---|---|---|---|---|
| Slow (quiz 400, bronze, 40% just looking around) | 27 min | 62 min | 115 min | 230 min |
| Normal (quiz 600, silver, 30%) | 18 min | 39 min | 71 min | 139 min |
| Good (quiz 800, gold, 15%) | 9 min | 28 min | 42 min | 79 min |

The normal player is inside the 60 to 90 minute goal. The script lets the player always pick the best paying thing that is free, so real players will be somewhat slower.
