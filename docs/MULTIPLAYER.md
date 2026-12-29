# Playing together: ideas and plan
Nothing here is built yet. This is the plan to choose from.

## Pick first
**Shared walk with 20 to 30 people in a room, then Stamp race.** The map, stamps, characters and doors already exist, so only the network part is new.

## Game ideas
| Idea | How it plays | Work |
|---|---|---|
| Shared walk | See friends as students, wave, sit, emoji | small |
| Stamp race | First to collect all 13 stamps wins | small |
| Freshers' tour | A senior leads, the group follows, "bring everyone to me" button | small |
| Race the bell, together | Same start, random class, last one in is late | small |
| Scooter time trial | Gate 1 to Gate 4, best times, ghost of the best run | medium |
| Hide and seek | One guard, others hide in the campus and rooms | medium |
| Library whisper | In the library only people close to you can read your chat | medium |
| Department cup | Points per department for the week | medium |
| Badminton 1 v 1 | In the sports hall | large, needs exact timing |

## How it works
```
 Player A --- position, 10 times a second ---> ROOM SERVER ---> Player B
          <-- everyone's positions ------------ (checks speed, walls, score)
```
1. Each browser sends place, direction, mode (walk, scooter, drone) and room. About 20 bytes.
2. The server keeps the list, checks that nobody moves too fast, and decides who won.
3. Other players are drawn 100 ms late and moved smoothly between two updates.
4. `people.js` already makes a character from a small list of choices, so send the choices once and not the model.
5. Send only people within about 80 m or in the same room. Far friends show as dots on the map.

## Which tool
| Tool | Good for | Licence |
|---|---|---|
| [Colyseus](https://github.com/colyseus/colyseus) | Game rooms, shared state, matchmaking. **Best fit** | MIT |
| [PartyServer](https://github.com/cloudflare/partykit) | Small rooms on Cloudflare, no server to look after | ISC, client MIT |
| [Supabase Realtime](https://github.com/supabase/supabase-js) | Quick demo, plus login and score tables | MIT |
| [Trystero](https://github.com/dmotz/trystero), [PeerJS](https://github.com/peers/peerjs) | 2 to 6 friends, browser to browser. No judge, so cheating is easy | MIT |
| [Socket.IO](https://github.com/socketio/socket.io) | Learning, you write the rooms yourself | MIT |
| [geckos.io](https://github.com/geckosio/geckos.io) | Fast UDP style, only if badminton is built | BSD-3 |
| [snapshot-interpolation](https://github.com/geckosio/snapshot-interpolation) | Smooth movement of other players | BSD-3 |
| [obscenity](https://github.com/jo3-l/obscenity) | Filter bad words in names | MIT |

## Steps
1. `game/net.js` with two tabs on one computer: see each other move.
2. Room codes, name, choose shirt or T-shirt, map dots.
3. Wave, sit, emoji. Test with 20 people on college Wi-Fi.
4. Stamp race and shared bell race, with the server as judge.
5. Hide and seek, then badminton and table tennis against a friend.

## Safety
- Room codes, no open lobby at first. Quick phrases before free chat.
- Mute, report and remove buttons. No real names, photos or roll numbers.
- Do not store positions. Ask the college before using its name or mark in a public game.
