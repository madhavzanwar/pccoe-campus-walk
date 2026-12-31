# Help make the game better

New to Git or GitHub? No problem. Simple English, Hindi, Hinglish or Marathi are all fine.

## 1. Play and find something
[Play the game](https://pccoewalk.pages.dev/). Find a bug, a wrong place, or think of something funny. Small changes are very welcome. For a big change, open an [issue](https://github.com/madhavzanwar/pccoe-campus-walk/issues) first so two people do not do the same work.

## 2. Get the code
You need [Git](https://git-scm.com/) and [Python 3](https://www.python.org/).

1. On the [repository page](https://github.com/madhavzanwar/pccoe-campus-walk), click **Fork**.
2. Download your copy and make a branch (change `YOUR-NAME` to your GitHub name):

```sh
git clone https://github.com/YOUR-NAME/pccoe-campus-walk.git
cd pccoe-campus-walk
git checkout -b my-change
```

## 3. Run it
Windows:
```sh
cd game
py -m http.server 8000
```
Mac or Linux:
```sh
cd game
python3 -m http.server 8000
```
Open http://localhost:8000 in Chrome. There is nothing to build: save a file and reload the page. Press F12 to see errors in the console. You need internet, because Three.js loads from the web.

## 4. Change something

| I want to change | Open this file |
|---|---|
| What the vlogger, the "teacher" or the mess man says | `game/fun/people.js`: `VLOGGER`, `TEACHER`, `MESS` |
| Jokes around the campus | `game/fun/jokes.js`: the words at the top |
| Dog talk | `game/fun/dogs.js`: `SAY` |
| Shop items | `game/fun/coins.js`: `GOODS` (`n` name, `c` price, `y` message). A new item also needs code for what it does |
| Food prices and coins earned | `game/fun/money.js`: `PRICE`, `REWARD`, `FOOD_ENERGY` |
| Quiz questions | `game/fun/quiz_questions.js`: `makeRun` |
| A new funny character | `game/fun/jokes.js` (see below) |
| Badminton, table tennis, carrom | `game/sports/badminton.js`, `tabletennis.js`, `carrom_core.js` |
| Football and other ground games | `game/sports/football.js`, `ground.js` |
| A building, or what lies behind it | `game/bld/` |
| Shops and houses beside the campus | `game/near/` |
| Controls | `game/input.js` |
| A room | `game/details.js`: `ROOMS` and `buildRooms` |

More about how things fit together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Working with an AI coding agent? It should read [AGENTS.md](AGENTS.md) first. For coins, read the coin rules there first.

## Add your own funny character
You are welcome to put yourself in the game. Choose a body with `k` (3 or 4 man, 6 woman), skin with `tone` (0.3 to 1) and colours with `shirt` and `shorts`. Do not add any other real person, and do not use photos of faces.

In `game/fun/jokes.js`, add this import at the top:

```js
import {Squad} from '../athlete.js';
```

Then paste this just above the line `//JOKES`, and change the place, look and words:

```js
  const AT=[-3,-118]; // map x (east), y (north): footpath outside the New Computer Science building
  const mySquad=new Squad(ctx.PP,[{k:3,x:AT[0],y:AT[1],h:0,f:0,clip:'talk',tone:.5,shirt:'#2f6b4f',shorts:'#23262d',staff:true}]);
  ctx.scene.add(mySquad.g);
  tick.push(dt=>mySquad.update(dt));
  arrive(()=>outside()&&near(AT,3),()=>voice(AT,'Your funny line here',5,'my-character'));
```

Walk up to your character to hear the line. Pick a place away from other characters: only one can talk at a time.

## 5. Test
- The game loads, with no red errors in the console.
- Walk, scooter and drone still work. Try a phone-sized window (F12, then the phone icon).
- Optional automatic tests: run `npm install` once, then `npm run check`, `npm run build-check` and `npm test`. See [Tests](docs/ARCHITECTURE.md#tests). If you changed coins, run `node tools/money_test.mjs`. If you changed the quiz, run `node tools/quiz_test.mjs`.

## 6. Open a pull request
Take a screenshot before and after your change, then:

```sh
git add .
git commit -m "Say what you changed in simple words"
git push -u origin my-change
```
GitHub now shows **Compare & pull request**. Click it, fill the form and drop in your pictures.

## Content rules
- Your own work, or a clear free licence (MIT, BSD, Apache, CC0, CC-BY) with the credit added.
- No real faces, names or logos of other people. No Google Maps pictures.
- Jokes are friendly, and never about body, religion, caste or gender.
- No passwords or keys.
- Be kind: see the [code of conduct](CODE_OF_CONDUCT.md).

## What happens after you open it
The maintainer reads it and tries it. You may get questions or a small change request: just push again to the same branch. When it is good, it is merged. Not every idea fits, and that is okay.

## Good first ideas
- Add three new lines for the vlogger.
- Add new dog lines.
- Add a new viva question in `VIVA` in `game/fun/jokes.js`.
- Add a new kind of quiz question.
- Add one more joke notice board (`BOARDS` in `game/fun/coins.js`).
- Play on your phone and report a button that is hard to press.
- Fix a wrong campus detail, and say how you know.
- Add your own funny character.
