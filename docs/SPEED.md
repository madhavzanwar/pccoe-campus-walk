# Speed checks

## Hardware limit

The requested laptop FPS results are **blocked**, not passed. This cloud machine has no `/dev/dri` graphics device. Installed Google Chrome 159.0.8154.112 reports:

- WebGL: `unavailable_software`, not Hardware accelerated.
- GPU compositing: `disabled_software`.
- Renderer: ANGLE / SwiftShader Device (Subzero), software Vulkan.

Headless Chrome was opened without flags that disable the GPU. Its GPU report still shows software rendering. Software FPS cannot prove the 60 FPS High or 30 FPS Low goals. A hardware-accelerated test machine is still required. The benchmark refuses to publish FPS on this renderer.

Base game: `d7d445f` (main after the launch pack). The icon-only commit before speed changes is `272e845`.

## Changes measured here

These are resource and behaviour checks, **not laptop FPS results**.

| Check | Before | After |
| --- | --- | --- |
| Effects-only textures, six High → Medium → Low cycles | 36, 70, 104, 138, 172, 206 | 2, 2, 2, 2, 2, 2 |
| Effects-only shader programs at end | 20 | 4 |
| Full game textures after four quality cycles | 297, 347, 396, 452 | 236, 257, 272, 284 |
| Auto quality at a controlled 20 FPS | Medium after 3.1 s | Medium after 5.0 s |
| Auto quality at a controlled 30 FPS for 6 s | Dropped to Medium | Stayed High |
| Manual High during slow frames | Stayed High | Stayed High |
| Phone High pixel ratio (emulated touch, device ratio 3) | 1.75 | 1.5 |
| Phone character preview pixel ratio | 2 | 1.5 |

The full game still uploads textures in the background after `__ready`; its early counts include those first uploads. The separate effects test uses one box and the game's actual effects setup, with no background uploads. This isolates the leak: the old composer freed its two main buffers but left its effects behind. The fix frees the old effects and N8AO's own targets, materials and noise texture. Campus textures and materials are kept.

Both the main view and the character preview now cap phone pixel ratio at 1.5. At the tested small viewport, High draws 26.5% fewer pixels; the preview draws 43.75% fewer. This measures pixel work, not a promised FPS gain. Desktop quality settings are unchanged. Weak phones already started on Low with 1024-pixel sun shadows; that behaviour is kept.

No place, person, task, joke or sound was removed. Prices and coin rules were not changed. The start-area-first order, LATE, add, gap, warm, unstick, `__early`, `__g` and `__ready` remain in place.

## Requested hardware measurements

Each cell below needs **FPS / draw calls / triangles**. No hardware results have been substituted with software numbers.

| Place | Low 1× | Medium 1× | High 1× | Low 4× CPU | Medium 4× CPU | High 4× CPU |
| --- | --- | --- | --- | --- | --- | --- |
| Gate 3 looking north | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Architecture main road | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Green ground | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Drain lane | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Ganesh Talav | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Boys mess | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Drone at 60 m over the middle | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |

### Software diagnostic only

A 320 × 180 software-rendered Chrome run pressed Play as soon as it worked and recorded a DevTools Performance trace. This is useful for finding work to investigate; it is not a speed score.

- Before cleanup: Play worked after 9.57 s; all ready after 41.64 s.
- After cleanup, in the same 320 × 180 local-library diagnostic: Play after 8.02 s; all ready after 34.84 s; longest task after Play 5.15 s. These software timings do not sign off laptop speed.
- Longest task after Play: 6.73 s, the UI's graphics setup at `game/ui/ui.js:76`.
- Another late-loading task took 6.30 s. Table tennis building took 1.34 s, football 1.00 s, canteen 0.80 s. Talav's total module time was 8.52 s including its existing yields and imports.
- Shader compilation and software graphics calls can dominate these timings. The cleanup alone is not claimed to fix those freezes.
- Full-game JavaScript exceptions: zero before and after the cleanup.
- The startup trace used local matching libraries. A separate cold download check used real CDN and font requests, with no interception: see below. Hardware memory remains unmeasured.

## Download and ten-minute room check

Two fresh Chrome runs served the game over localhost HTTP and used real external CDN and font requests, with no request interception. Sound was off. Both reached readiness with 150 completed requests, no failed requests and no JavaScript exceptions.

| Initial transfer through readiness | Before | After |
| --- | --- | --- |
| Encoded response bytes | 8,173,438 | 8,169,461 |
| Rounded download size | 8.17 MB | 8.17 MB |

This is the initial download, not every optional sound or a Cloudflare deployment. Header and compression differences can affect the total. No download saving is claimed.

The game then ran for **603 seconds** in Chrome with software rendering, Low quality, at 320 × 180. It cycled through six outdoor views and six rooms, using W for one second at each stop. Rendering stayed on. Memory was sampled after garbage collection.

| Elapsed seconds | JavaScript heap, MiB | Textures | Geometries | Programs |
| --- | --- | --- | --- | --- |
| 0 | 101.27 | 234 | 472 | 205 |
| 65 | 101.93 | 323 | 590 | 218 |
| 126 | 104.14 | 413 | 831 | 218 |
| 190 | 104.99 | 413 | 836 | 220 |
| 250 | 105.21 | 413 | 836 | 220 |
| 311 | 105.37 | 413 | 836 | 220 |
| 372 | 105.67 | 413 | 837 | 220 |
| 432 | 105.56 | 413 | 837 | 220 |
| 493 | 105.79 | 413 | 838 | 220 |
| 553 | 105.64 | 413 | 838 | 220 |
| 603 | 105.82 | 413 | 838 | 220 |

Textures stayed at 413 from 126 seconds to the end. After warmup, heap stayed near 105–106 MiB; geometry count rose by two as more objects appeared. This run did not show a repeated room-entry texture leak. These are JS heap bytes and renderer object counts, not total process RAM or hardware VRAM. It does not replace the hardware memory check.

## Gameplay checks

- Walked with W, rode with W and flew upward with Space.
- Entered and left the library, badminton hall, gym, Architecture studio, boys mess and admin office.
- Started Easy badminton and table tennis through the actual difficulty buttons, sent hit input and advanced each match for 3.3 seconds of simulated play. This was a short gameplay check, not a complete match.
- Bought confetti through the shop button for the unchanged 60 coins.
- Morning, Evening, Night and Rain changed correctly.
- The existing maths quiz browser checks passed: full score, wrong answers, practice, time over, leaving early, repeat rewards and saved best score. No quiz or money code changed.
- No red console errors or page exceptions in these checks, the cold download checks or the picture runs. Scripted gameplay used a controlled clock and skipped drawing during rule checks; the separate memory run rendered normally.

## Run the hardware benchmark

1. Use a laptop with Google Chrome installed. In `chrome://gpu`, check WebGL says **Hardware accelerated**.
2. Install Python Playwright if needed: `python3 -m pip install playwright`.
3. Run `python3 tools/speed_check.py --out /path/to/before` on the base checkout. On Windows use `py` instead of `python3`. `--chrome` can name a Chrome executable.
4. Run the same command with an `after` output folder on launch-speed. Use the same laptop, power mode, screen size and browser version. Close other heavy apps. Repeat each run to check noise.
5. The runner opens real Chrome, serves `game`, uses a 1280 × 720 viewport at device scale 1 and records five seconds per view on each quality at 1× and DevTools 4× CPU slowdown. It counts all passes in `R.info.render` by disabling automatic resets during each sample, then restores them. Draw calls and triangles are medians across sampled frames.
6. It presses Play as soon as enabled, saves startup times and long tasks, transfer bytes through readiness, and importable Chrome Performance traces. It then records ten minutes of real elapsed High-quality room/outdoor transitions, with memory after garbage collection. Heap bytes, textures, geometries and shader counts are separate measurements.
7. Import `startup-1x.json` and `startup-4x.json` into Chrome DevTools Performance to inspect the longest tasks. `results.json` contains the data. The runner stops with an explicit blocked report if it finds software graphics.

`node tools/perf_test.mjs` tests the five-second rule, recovery, one-step lowering, loading pauses, phone defaults and manual choice without a GPU.

## Six High-quality picture pairs

These are 960 × 540 screenshots at device scale 1, with High selected through the graphics controller. The camera, morning light and animation clock were fixed for comparison. No people or campus objects were hidden. The Architecture camera stands on the main road; the mess camera is inside the dining area, beyond the lobby wall.

Five pairs match pixel for pixel. The Architecture pair differs at 17 of 518,400 pixels (0.0033%); mean channel difference is 0.000066 on a 0–255 scale. Visual review found no visible change to the scene. Full pictures are kept below.

| Place | Before | After |
| --- | --- | --- |
| Gate 3 north | [Before](speed-pictures/before-gate-3.png) | [After](speed-pictures/after-gate-3.png) |
| Architecture main road | [Before](speed-pictures/before-architecture-road.png) | [After](speed-pictures/after-architecture-road.png) |
| Green ground | [Before](speed-pictures/before-green-ground.png) | [After](speed-pictures/after-green-ground.png) |
| Drain lane | [Before](speed-pictures/before-drain-lane.png) | [After](speed-pictures/after-drain-lane.png) |
| Ganesh Talav | [Before](speed-pictures/before-ganesh-talav.png) | [After](speed-pictures/after-ganesh-talav.png) |
| Boys mess | [Before](speed-pictures/before-boys-mess.png) | [After](speed-pictures/after-boys-mess.png) |

## Release status

Hardware FPS goals, the one-second maximum freeze, production download size and ten-minute hardware memory have not been signed off. Complete them on the hardware-accelerated laptop before claiming the game meets the speed goals.

Resource leak check: `python3 tools/effects_memory_test.py --baseline 272e845`. It requires installed `three@0.180.0`, `n8ao@2.1.2` and Playwright. `--chrome` selects Chrome. `--software` is allowed only for this resource-count test, never for laptop FPS.

Raw checked values: [speed-results.json](speed-results.json).
