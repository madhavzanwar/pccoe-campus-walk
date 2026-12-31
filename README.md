# PCCOE Campus Walk

A 3D version of the PCCOE campus in Nigdi, Pune, that you can walk around in your browser.

**[Play now](https://pccoewalk.pages.dev/)** on a computer or phone. Nothing to install.

This is a student project, not an official PCCOE product. Some places and details are guesses.

| | |
|---|---|
| ![Gate 3 and open parking](docs/pictures/01-gate-3-open-parking.jpg) | ![Badminton hall](docs/pictures/04-badminton-hall.jpg) |
| ![Canteen](docs/pictures/06-canteen.jpg) | ![Underground parking](docs/pictures/02-underground-parking.jpg) |
| ![Covered drain with yellow leaves](docs/pictures/03-covered-drain-yellow-leaves.jpg) | ![Architecture studio](docs/pictures/05-architecture-studio.jpg) |
| ![Boys mess](docs/pictures/07-boys-mess.jpg) | ![Passing train](docs/pictures/08-train-passing.jpg) |
| ![Ganesh Talav at sunset](docs/pictures/09-ganesh-talav-sunset.jpg) | ![Campus from the drone](docs/pictures/10-campus-drone.jpg) |

## Features
- Walk, ride a scooter or fly a drone around the campus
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
| Map | M | Map button |
| Photo mode | P | Camera button |

If the game feels slow, choose Low graphics in Settings.

## Run it on your computer
You need Git and Python 3.

```sh
git clone https://github.com/madhavzanwar/pccoe-campus-walk.git
cd pccoe-campus-walk/game
python3 -m http.server 8000
```
On Windows, use `py -m http.server 8000` for the last line. Open http://localhost:8000 in Chrome. There is no build step; the game loads its browser libraries from the internet.

## Folder structure
```
game/    the website: code, pictures, sounds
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
Map data: OpenStreetMap contributors (ODbL). Skies and surfaces: Poly Haven and ambientCG (CC0). People and their movements: Microsoft Rocketbox (MIT). Soft shadows: n8ao (CC0). 3D engine: Three.js (MIT).
Playing with a friend: PeerJS 1.5.5 (MIT) and its small parts, texts in `game/net/vendor/peerjs-LICENSES.txt`. The two browsers find each other through the free public PeerJS server (the address is one line in `game/net/room.js`).

Carrom: the way the computer player thinks follows CARROM-X by Nikhil Chary Sriramoju (MIT, text in `game/sports/licenses/carromx-MIT.txt`).
Badminton uses ideas and code from pickleball_1226 by panther37027 (MIT), badminton_simulation by 2537885597 (MIT) and DeepSeek-Badminton3D by epcdiy (MIT). Their licences are in `game/sports/licenses`.
Sounds: CC0 recordings by Kenney, Joseph Sardin and people on OpenGameArt and Freesound, listed one by one in game/sounds/CREDITS.md. Check them with `python3 tools/sound_test.py`.


## Licence

The code of this game is under the [MIT licence](LICENSE). Map data, sounds, pictures, people and code from others keep their own licences, listed under Credits.
