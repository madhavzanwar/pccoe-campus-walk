# PCCOE Campus Walk

A 3D version of the PCCOE campus in Nigdi, Pune, that you can walk around in your browser.

**[Play now](https://walk.pccoe.in/)** on a computer or phone. Nothing to install. If that link does not open, use https://pccoewalk.pages.dev/

This is a student project, not an official PCCOE product. Some places and details are guesses. [docs/FACTS.md](docs/FACTS.md) says which ones.

| | |
|---|---|
| ![Gate 3 and open parking](docs/pictures/01-gate-3-open-parking.jpg) | ![Badminton hall](docs/pictures/04-badminton-hall.jpg) |
| ![Canteen](docs/pictures/06-canteen.jpg) | ![Underground parking](docs/pictures/02-underground-parking.jpg) |
| ![Covered drain with yellow leaves](docs/pictures/03-covered-drain-yellow-leaves.jpg) | ![Architecture studio](docs/pictures/05-architecture-studio.jpg) |
| ![Boys mess](docs/pictures/07-boys-mess.jpg) | ![Passing train](docs/pictures/08-train-passing.jpg) |
| ![Ganesh Talav at sunset](docs/pictures/09-ganesh-talav-sunset.jpg) | ![Campus from the drone](docs/pictures/10-campus-drone.jpg) |

## Features
- Walk, ride a scooter or fly a drone around the campus
- The streets, shops and houses beside the campus, on ground with real slopes
- Rooms to visit: library, canteen, studio, boys mess, gym and more
- Underground parking, a passing train and the Ganesh Talav lake park
- Badminton, table tennis and carrom, alone or with a friend by room code
- Jobs, coins, a shop, a maths quiz, funny people and dogs that chase
- Morning, evening, night and rain, and a photo mode

## Controls
| What | Computer | Phone |
|---|---|---|
| Walk | W A S D or arrow keys | Left stick |
| Look around | Drag with the mouse | Drag on the view |
| Go faster | Hold Shift | Hold Fast |
| Use a door or activity | E or the blue button | Tap the blue button |
| Walk, scooter, drone | 1, 2, 3 or Tab | Tap the buttons |
| Drone up / down | Space / C | Up / Down buttons |
| View your character | V | View button |
| Lock or free the mouse | L | |
| Map | M | Map button |
| Photo mode | P | Camera button |

A gamepad works too: left stick to walk, right stick to look, A for doors and activities. Settings lists all keys.

If the game feels slow, choose Low graphics in Settings. To save battery, choose 30 pictures per second there.

## Run it on your computer
There is no build step and nothing to install with npm. You need three free programs and about five minutes.

### 1. Install once
| Program | Why | Check that it works |
|---|---|---|
| [Git](https://git-scm.com/downloads) | downloads the code | `git --version` |
| [Python 3](https://www.python.org/downloads/) | serves the game on your computer | Windows: `py --version`, Mac and Linux: `python3 --version` |
| Chrome or Edge | plays the game | |

On Windows, open **PowerShell** for the commands. On Mac and Linux, open **Terminal**. If you installed a program just now, close the window and open it again.

### 2. Download the code
Only want to play or look around?

```sh
git clone https://github.com/madhavzanwar/pccoe-campus-walk.git
```

Want to change something? Press **Fork** at the top of this page first, then download your own copy (put your GitHub name in place of `YOUR-NAME`):

```sh
git clone https://github.com/YOUR-NAME/pccoe-campus-walk.git
```

### 3. Start the game
Go into the `game` folder. This matters: the page is inside it.

```sh
cd pccoe-campus-walk/game
```

Windows:

```sh
py -m http.server 8000
```

Mac or Linux:

```sh
python3 -m http.server 8000
```

Leave this window open and go to **http://localhost:8000** in Chrome. Press **Play** when the button is ready. The first start can take up to a minute on a slow computer, and you need internet because Three.js is loaded from the web.

To stop, go back to the window and press **Ctrl + C**.

### 4. Change something and see it
1. Open the `pccoe-campus-walk` folder in an editor such as [VS Code](https://code.visualstudio.com/).
2. Open `game/fun/people.js`, change one line in `VLOGGER` and save.
3. Reload the page with **Ctrl + Shift + R** (Mac: **Cmd + Shift + R**) and walk to the vlogger at the boys hostel.
4. Press **F12** and open **Console**. Red text means something is broken.

Next: [CONTRIBUTING.md](CONTRIBUTING.md) shows which file to open for what, and how to send your change.

### Get the newest version later
```sh
git pull
```

With a fork, press **Sync fork** on your GitHub page first.

### Play with a friend on localhost
Open http://localhost:8000 in two browser windows. Choose **Play with a friend** and make a room in one window, then type the room code in the other.

### Try the social map
Open **Campus map → Social** or visit `/friends.html`. Sharing is off by default. You can browse without giving location access. The map uses your device's position on the real campus, separate from your character in the game.

- **Friends** lets you invite up to six people by link. Anyone with the link can join while the host keeps the map open. If you share, the group gets your display name and approximate campus area.
- **Public** shows voluntary check-ins at common areas. You can add to the count anonymously or choose a display name and a preset activity. Anyone can see public check-ins. Names and locations are unverified.

Your browser converts coordinates to a campus area locally. Sharing lasts up to 15 minutes and stops when you switch views, hide the tab or leave the map. A public check-in also ends if you move to another area. If the connection drops, a public entry expires within 75 seconds.

For Public, run `npx wrangler dev` from the repository root and open the local URL it prints. The Worker serves `/api/campus` using the `CAMPUS` Durable Object in `wrangler.jsonc`. Check-ins live in memory and can disappear if the instance restarts. A static server alone supports the map and Friends.

### If it does not work
| What you see | What to do |
|---|---|
| `py` or `python3` is not recognised | Install Python again and tick **Add python.exe to PATH**, then open a new window |
| `git` is not recognised | Install Git, then open a new window |
| A list of files, or "404 not found" | You are in the wrong folder. Stop with Ctrl + C, go into `game` and start again |
| "Address already in use" | Another program uses 8000. Use `8001` in the command and in the address |
| The page never loads, or red errors about `three` | Check your internet. A college or office network may block `cdn.jsdelivr.net` |
| You opened `index.html` by double click and nothing works | Always use http://localhost:8000, browsers block the game when it is opened as a file |
| Your change does not show | Save the file, then reload with Ctrl + Shift + R |
| Very slow | Choose Low in Settings, and turn on graphics acceleration in Chrome: Settings, System |

Still stuck? Ask in [discussions](https://github.com/madhavzanwar/pccoe-campus-walk/discussions) or open an [issue](https://github.com/madhavzanwar/pccoe-campus-walk/issues) with a picture of what you see.

## Folder structure
```
game/    the website: code, pictures, sounds
  bld/     one file for each building
  near/    shops, houses and roads beside the campus
  fun/     jokes, coins, jobs, quiz
  sports/  badminton, table tennis, carrom, ground games
  ui/      menus, map, settings
  net/     playing with a friend
docs/    how it works, campus facts, screenshots
tools/   tests and asset scripts
```
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Contribute
Friends and first-timers are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md), report a bug or idea in [issues](https://github.com/madhavzanwar/pccoe-campus-walk/issues), or chat in [discussions](https://github.com/madhavzanwar/pccoe-campus-walk/discussions).

## Credits
Table tennis rules and ball flight: PingPong-3D by ibra-kdbra (MIT, text in game/sports/licenses/pingpong-MIT.txt).
Map data: OpenStreetMap contributors (ODbL). Some houses: Overture Maps Foundation, from Google Open Buildings and Microsoft ML Buildings (ODbL). Height of the land: NASA SRTM (public domain) and Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Skies and surfaces: Poly Haven and ambientCG (CC0). Road, paving and wall paint: made by `tools/make_textures.py`. People and their movements: Microsoft Rocketbox (MIT, text in `docs/licenses/rocketbox-MIT.txt`). Soft shadows: n8ao (CC0). 3D engine: Three.js (MIT). Font: Inter by The Inter Project Authors (SIL Open Font License 1.1), loaded from Google Fonts.
Playing with a friend: PeerJS 1.5.5 (MIT) and its small parts, texts in `game/net/vendor/peerjs-LICENSES.txt`. The two browsers find each other through the free public PeerJS server (the address is one line in `game/net/room.js`).

Carrom: the way the computer player thinks follows CARROM-X by Nikhil Chary Sriramoju (MIT, text in `game/sports/licenses/carromx-MIT.txt`).
Badminton uses ideas and code from pickleball_1226 by panther37027 (MIT), badminton_simulation by 2537885597 (MIT) and DeepSeek-Badminton3D by epcdiy (MIT). Their licences are in `game/sports/licenses`.
Sounds: CC0 recordings by Kenney, Joseph Sardin and people on OpenGameArt and Freesound, listed one by one in game/sounds/CREDITS.md. Check them with `python3 tools/sound_test.py`.

## Licence

The code of this game is under the [MIT licence](LICENSE). Map data, sounds, pictures, people and code from others keep their own licences, listed under Credits.
