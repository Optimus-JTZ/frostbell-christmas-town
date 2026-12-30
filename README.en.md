<p align="center">
  <a href="README.md">简体中文</a>　·　<strong>English</strong>　｜　<a href="https://fach93az.qwenwork.host/">Play online</a>　·　<a href="#local">Run locally</a>　·　<a href="gallery/">Gallery</a>
</p>

<h1 align="center">Frostbell · A Christmas Town</h1>

<p align="center">
  <a href="https://fach93az.qwenwork.host/"><img src="gallery/cover.jpg" width="100%" alt="Frostbell cover art. A steam train crosses a snowy viaduct beneath the northern lights. Click to play."></a>
</p>

<p align="center">
  <a href="https://fach93az.qwenwork.host/"><img src="gallery/play-en.svg" width="218" alt="Play in your browser"></a>
  &nbsp;
  <a href="https://github.com/Optimus-JTZ/frostbell-christmas-town/archive/refs/heads/main.zip"><img src="gallery/source-en.svg" width="218" alt="Download the source ZIP"></a>
</p>

<p align="center"><strong>42 places to explore　·　8 animal friends　·　90 quests</strong></p>

Spend a winter evening exploring a 3D town as a little penguin. Build a steam train in the toy workshop, then bake a gingerbread person across town. **Put both on display at home and see who takes the window seat.**

Choose **登上星光列车** for the ride through the galaxy, or **漫游小镇 · Explore Town** to start in the square. The game is primarily in Chinese, with bilingual controls, short English conversations and a narrated flight. On a phone or tablet, try landscape mode.

## One evening in Frostbell

### Take the train with Moon

<p align="center">
  <a href="gallery/train.jpg"><img src="gallery/train.jpg" width="49%" alt="A penguin and Moon the rabbit sharing a green carriage on the town railway"></a>
  <a href="gallery/cocoa.jpg"><img src="gallery/cocoa.jpg" width="49%" alt="Moon and the penguin drinking cocoa on a sofa by the window"></a>
</p>

Ask a friend in the square to join you on the railway. Sound the whistle and switch to the driver's view to see the tracks ahead. When you get home, there’s room for two on the sofa and a cup of hot cocoa for each of you.

### Find a passenger for your toy train

<p align="center">
  <a href="gallery/toymaker.jpg"><img src="gallery/toymaker.jpg" width="49%" alt="A finished red steam engine and green coach on the workshop bench"></a>
  <a href="gallery/cookie.jpg"><img src="gallery/cookie.jpg" width="49%" alt="A freshly baked gingerbread person ready for icing at Cinnamon Bakery"></a>
</p>

1. Open **小镇指南 → 车站与工坊 → 玩具工坊** to find the toy workshop. At the bench, fit the wheels, boiler, cab, chimney and coach. Choose **带回家 · Take home**.
2. Open the house map **小屋地图** and visit **肉桂面包店 · Cinnamon Bakery**. Mix the flour, egg and cinnamon, roll the dough, cut it out, bake it and draw the icing.
3. Take your gingerbread person home, too. Both creations need to be on display for the surprise to happen. You can put them back out from **我的背包 · My backpack**.

### Pull up a chair at the chess club

<p align="center">
  <a href="gallery/chess.jpg"><img src="gallery/chess.jpg" width="49%" alt="The penguin facing Moon across a three-dimensional chessboard"></a>
  <a href="gallery/music.jpg"><img src="gallery/music.jpg" width="49%" alt="An upright piano and organ pipes in the warmly lit Aurora Keys music room"></a>
</p>

Play chess against an animal friend or take turns on the same screen. Down the street you’ll find Chinese chess, a piano you can play by sliding your finger, picture puzzles and lantern riddles. Three more rooms offer second-grade activities in Chinese, math and English.

### Fly past the clock tower

<p align="center">
  <a href="gallery/flight.jpg"><img src="gallery/flight.jpg" width="49%" alt="A paper plane banking above the frozen pond with English tour captions"></a>
  <a href="gallery/santa.jpg"><img src="gallery/santa.jpg" width="49%" alt="Santa's sleigh over the square with fireworks in the winter sky"></a>
</p>

Launch the paper plane from the windowsill at home. Follow the **19-stop English tour** over the ice rink, market stalls and clock tower. To set off fireworks, follow **任务路线 → 跟着铃声逛小镇 → 北风热气球** and tap **放烟花** once the balloon lifts off.

<p align="center"><a href="gallery/">All 14 gameplay screenshots</a>　·　<a href="https://fach93az.qwenwork.host/">Play Frostbell</a></p>

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | `W A S D`, arrow keys or click the ground | Use the left joystick or tap the ground or a house |
| Camera | Drag or press `Q` / `E`, scroll to zoom, `C` to center | Swipe on the right, pinch to zoom, tap 回正 to center |
| Enter and interact | `Enter` at a door, `F` near an object in town | Tap the door prompt or the action button |
| Map and sled | `M` for the map, `R` to switch to the sled | Tap the map or 雪橇 |
| Fly | Drag or steer with the arrow keys, space to hover or resume | Drag to steer, tap 悬停 or 续航 |

**Optional camera gestures** · Open your palm to scatter the lights and close your hand to gather them. In flight, steer with a fingertip, pinch and move to look around, or make a fist to hover. You can play without granting camera access.

<a id="local"></a>
## Run locally

You need **Python 3.11 or later**. The development server uses the Python standard library. You can run the game without installing Node.js, npm or Blender.

**Download a ZIP** · [Download the main branch](https://github.com/Optimus-JTZ/frostbell-christmas-town/archive/refs/heads/main.zip), extract it and run `python dev.py` from the directory containing `dev.py`. Use `python3 dev.py` if your system calls Python 3 `python3`.

**Or clone with Git** and run the server from the project root.

```bash
git clone --depth 1 https://github.com/Optimus-JTZ/frostbell-christmas-town.git
cd frostbell-christmas-town
python dev.py
```

Open **[http://127.0.0.1:8080/](http://127.0.0.1:8080/)**. Edit [src/](src/) and refresh the page to see your changes. Press `Ctrl+C` to stop the server.

<details>
<summary><strong>Ports, missing assets and static hosting</strong></summary>

- If port 8080 is busy, run `python dev.py --port 8090` and open the address printed in the terminal.
- Keep `PACKS.json` and archives **01 through 05** in the project root. The launcher verifies the files and extracts the assets to a temporary directory. Opening `src/index.html` directly leaves out the models and audio.
- The development server listens on the local machine only. To host the published build, download the [QwenWork V2 static bundle](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases/download/v2026.12.30/Frostbell-Qwen.zip). Extract all 126 files with their original paths and serve the directory containing `index.html` at the web root. Camera gestures need a supported localhost or HTTPS context.

</details>

## Explore the code

**Three.js** renders the scenes. The models were built in **Blender 4.5 LTS**, and **MediaPipe** handles hand tracking.

| Area | Start here |
| --- | --- |
| Entry point, galaxy and tree | [app.js](src/app.js) · [cosmic-rail.js](src/cosmic-rail.js) · [fir.js](src/fir.js) |
| Walking, camera and interiors | [town-walk.js](src/town-walk.js) · [lodge-walk.js](src/lodge-walk.js) |
| Friends, quests and crafts | [street-friends.js](src/street-friends.js) · [star-route.js](src/star-route.js) · [work-bench.js](src/work-bench.js) |
| Flight, gestures and audio | [air-post.js](src/air-post.js) · [hands.js](src/hands.js) · [soundtrack.js](src/soundtrack.js) |
| Board games and learning | [board-rules.js](src/board-rules.js) · [little-lessons.js](src/little-lessons.js) |

For **47 editable Blender projects** and production tools, keep all numbered archives and run `python restore.py`. This restores a development snapshot under `Frostbell/`. Use `dev.py` for the current working tree.

[Developer release and archives](https://github.com/Optimus-JTZ/frostbell-christmas-town/releases/tag/v2026.12.30) · [Recovery guide in Chinese](下载与恢复.md) · [Build and publishing notes in Chinese](重建与发布.md)

## License

Original code is available under the [MIT License](LICENSE). Keep the copyright and license notice in copies and substantial portions. Music, artwork, characters, 3D models and other non-code assets are excluded. See [NOTICE.md](NOTICE.md) for asset rights and third-party licenses.

<p align="center"><sub>Copyright © 柱子AI · 2026</sub></p>
