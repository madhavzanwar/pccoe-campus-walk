# Money rules (the owner says: the coin things must be accurate, think about them most)
- Only game/fun/money.js changes coins. READ IT: earn(n,why,{once,key,max}), spend(n,why), lose(n,why), canPay, eat, tired, PRICE, REWARD. 1 coin = Rs 1. Never write bag.coins yourself. Use PRICE and REWARD names; if you need a new price add it there in one line.
- Take the money exactly once, only after the player chose it, and give the thing only when spend() was true. Double clicks, closing the box or leaving in the middle must never pay twice or give for nothing. Check it with a small node or browser test: coins before, action, coins after.
- Show the price on the button ("Mess thali, 75 coins").
- Every earning needs `once` or `key/max`, so that nobody gets endless coins from one spot.
- The player must never be stuck without money: Gate 2 is free, coins on the road and small jobs always work.
- Commit small steps with a clear message each (the owner wants a good history), push often.
