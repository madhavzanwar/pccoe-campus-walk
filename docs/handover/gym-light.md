# Light in the gym, table tennis and carrom room (branch gym-light)
- All in game/sports/tt_light.js. The table `MODES` has one line for each time: day, evening, night, rain. `dir` = side of the sun, `s` = sun strength, `f` and `hemi` = soft light, `t1` = middle row of tubes, `t2` = other tubes, `sky` = window brightness.
- game.js calls `ctx.lit(room,T)` each frame. In room `gym` the campus sun and six campus lamps are switched off and the sun and six lamps of the room take their place, so the number of lamps is the same and nothing is compiled again. Outside, everything goes back.
- The sun has a real shadow (walls with window holes, bars, tables, machines, people). By night and in rain the same lamp shines straight down with a small soft shadow map.
- The picture that shiny things see (envMap) is replaced in place, so use `rm.env` as before. New objects with this envMap cast a shadow after the next change of time or the next entry.
- Low quality: people cast no sun shadow, only the soft spot under them.
