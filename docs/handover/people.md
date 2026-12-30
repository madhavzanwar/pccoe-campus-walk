# People: uniform and "nobody walks through a person"
- `game/uniform.js`: paints the uniform on every body we have. `outfits` decides who wears what: in every ten people seven wear uniform. `worn` counts them. People marked `staff` (guards, shop and canteen workers) and players in a match are left alone, and so is the player's own character.
- A new group of people: `new Squad(P, dress(list, 'place name'))`. Body already placed or posed: `dress(list, 'place', true)`.
- `game/bump.js`: the scooter brakes and stops in front of people. A walking player slides round them. Walkers and standing groups look up, wait about a second and step aside if there is free ground, then go back. People in rooms only turn their head. Sports players keep their own plan and are pushed round the player, never through.
- Only people within 24 m (scooter) or 7 m (walking) are looked at. The drone, a running match and the guided tour are not affected.
- Every group made with `Squad` while the game loads is blocked by itself. Groups made later must be added to `squads`.
- A graphics card has only 16 inputs for each point of a body. People from athlete.js now use 14. Do not add more, pack them (see `wear` in uniform.js).
- Test: `shot.py '["start",{"js":"@people_test.js"}]'` prints rides, walks, stuck, share.
