# PCCOE Campus Walk

Explore a student-made 3D version of the PCCOE campus in Nigdi, Pune, in your browser.
**This is a student project, not an official PCCOE product. Some places and details are guesses.**

## [Play](https://pccoewalk.pages.dev/)

Walk around, ride a scooter or fly a drone. Visit rooms, explore underground parking, see the train and relax by Ganesh Talav. Play badminton, table tennis or carrom. Find small jobs and earn game coins.

| Gate 3 | Badminton hall |
| --- | --- |
| ![Gate 3 and open parking](docs/launch/pictures/01-gate-3-open-parking.jpg) | ![Badminton hall](docs/launch/pictures/04-badminton-hall.jpg) |
| Canteen | Ganesh Talav |
| ![Canteen](docs/launch/pictures/06-canteen.jpg) | ![Ganesh Talav at sunset](docs/launch/pictures/09-ganesh-talav-sunset.jpg) |

## Controls

| What | Computer | Phone |
| --- | --- | --- |
| Walk | W A S D | Left stick |
| Look around | Drag with the mouse | Drag on the view |
| Go faster | Hold Shift | Hold Fast |
| Use a door or nearby activity | E or the blue button | Tap the blue button |
| Walk, scooter, drone | 1, 2, 3 or the buttons | Tap Walk, Scooter or Drone |
| Drone up / down | Space / C | Up / Down buttons |
| View your character | V | View button |
| Big map | M or Map | Map button |
| Photo mode | P or Photo | Camera button |

In photo mode, choose the time and zoom, then press **Save picture**. Settings has sound, volume and graphics options. Try Low graphics if the game feels slow.

## Run it on your computer

Download this repository, or clone it with Git. You need Python 3.

```sh
git clone https://github.com/madhavzanwar/pccoe-campus-walk.git
cd pccoe-campus-walk/game
python3 -m http.server 8000
```

On Windows, use `py -m http.server 8000` for the last line.
Open **http://localhost:8000** in Chrome. There is no build step. The game loads its browser libraries from the internet.

## Help make it better

Open an issue with the place, what went wrong, and your browser or phone model. A screenshot helps. If you know a place looks wrong, send a reference you have permission to share and say what is a guess.

For code changes, read [the task rules](docs/TASKS.md). For the launch, see [the checklist](docs/launch/CHECKLIST.md). Use your own work or assets with a clear free licence, and keep the credits.

## Credits
Table tennis rules and ball flight: PingPong-3D by ibra-kdbra (MIT, text in game/sports/licenses/pingpong-MIT.txt).
Map data: OpenStreetMap contributors (ODbL). Skies and surfaces: Poly Haven and ambientCG (CC0). People and their movements: Microsoft Rocketbox (MIT). Soft shadows: n8ao (CC0). 3D engine: Three.js (MIT).
Playing with a friend: PeerJS 1.5.5 (MIT) and its small parts, texts in `game/net/vendor/peerjs-LICENSES.txt`. The two browsers find each other through the free public PeerJS server (the address is one line in `game/net/room.js`).

Carrom: the way the computer player thinks follows CARROM-X by Nikhil Chary Sriramoju (MIT, text in `game/sports/licenses/carromx-MIT.txt`).
Badminton uses ideas and code from pickleball_1226 by panther37027 (MIT), badminton_simulation by 2537885597 (MIT) and DeepSeek-Badminton3D by epcdiy (MIT). Their licences are in `game/sports/licenses`.
Sounds: CC0 recordings by Kenney, Joseph Sardin and people on OpenGameArt and Freesound, listed one by one in game/sounds/CREDITS.md. Check them with `python3 tools/sound_test.py`.
Not an official college project.

## Licence

The code of this game is under the [MIT licence](LICENSE). Map data, sounds, pictures, people and code from others keep their own licences, listed under Credits.
