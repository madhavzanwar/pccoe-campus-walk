# Play with a friend: state, tests, weak points

Table tennis and badminton between two browsers. Press "Play with a friend", make a room, send the code (or the link), the friend joins, choose a game, the other one accepts.

## Files
- `game/net/room.js`: the room. The top and the part "for the sports" explain how a sport uses it. `game/net/vendor`: PeerJS (MIT).
- `game/ui/friends.js`, `friends.css`: the screen.
- `game/sports/tt_duel.js`: table tennis. `game/sports/badminton_friend.js`, `badminton_net.js`: badminton.
- The maker of the room gives the points. Everything from the friend is checked and only shown as plain text.

## Tests
- `node tools/badminton_net_test.mjs`: rules only, no browser.
- `tools/badminton_two.py [delay ms] [seconds]` and `tools/friends_two.py [net] [delay ms] [seconds]`: two real pages. `CHROME=` path of the browser, `LOSS=3` loses 3 of 100 messages.
- For a real browser to browser line without internet: `npx peer --port 9017`, then `friends_two.py 127.0.0.1:9017 75 420`.
- Long matches with 75 ms delay each way and 3% lost messages: table tennis 11:5 and badminton 7:11, the same score on both sides after every point.

## Good to know
- On `localhost` the button says "Copy code", because a link to your own computer does not work for a friend. On a public https page it says "Copy link".
- A break of about 3.5 seconds keeps the room. After 10 seconds of silence the room closes with a message.

## Weak points
- The public meeting server was tested on 30 December: make a room, wrong code and join work. Both pages were on one computer, so a match between two devices on different networks is not tested yet.
- The free public PeerJS server only helps the two browsers find each other. Some college Wi-Fi and mobile networks block the direct connection. Then a TURN relay server is needed, which is a separate service and is not set up.
- The game needs a public https page for links, for example GitHub Pages.
