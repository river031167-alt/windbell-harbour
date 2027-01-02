# Sea of Memories · Windbell Harbour  |  记忆星海 · 风铃港

[**Play now · 在线试玩**](https://river031167-alt.github.io/windbell-harbour/) · [The making of Windbell Harbour · 制作手记](PROCESS.md) · [Prompt excerpts · 提示词节选](PROMPTS.md) · [License scope · 许可范围](LICENSE.md)

**Knock on the glass. The harbour remembers.**

A calico in a paper boat is heading for a winter town inside a glass sphere. A silver fish shows the way. Knock twice, pause for a beat, then knock once. Keep that rhythm in mind for the voyage home.

[![A calico sails towards the illuminated harbour in a glass sphere](web/wide.jpg)](https://river031167-alt.github.io/windbell-harbour/)

[**Featured on Web Is Wild · 收录于 Web Is Wild**](https://webiswild.com/play/windbell-harbour)

[Thomas Geelens’s notes](https://webiswild.com/play/windbell-harbour#process) tell the story of the little stretch of sea between the boat and home. We measured it from the tips of the calico’s ears to the dock.

[制作解读](https://webiswild.com/play/windbell-harbour#process)里提到了小船和家之间的那片海。为了留出那一点距离，我们量过三花耳尖到码头之间的像素。

## Play

Use a WebGL 2 browser. The site opens in Chinese or English according to your browser language. Switch languages in the upper right.

1. Select **Set sail**. Tap the glass or press Space. One tap is enough. You can leave a pattern of up to eight knocks.
2. Find the star and moon in either order. Tap them, drag sideways or steer with the arrow keys. Ring the bell and watch the right-hand window.
3. Go ashore if you like, then leave the harbour to gather six more stars. Missed lights return. Listen for your rhythm as you come home.

## Build version 0.42.0

From this directory, run `python build.py` with Python 3.9 or later. The build uses only the Python standard library. No API credentials or package downloads are needed.

| Output | Contents |
| --- | --- |
| `Sea-of-Memories.html` | Original single-file offline game. Starts in Chinese with an EN switch. |
| `dist/index.html` and three JPEGs | The web edition, with a bilingual opening, a guide and loading images captured from the running game. |

To preview the web edition, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and open [localhost](http://127.0.0.1:8000/). To check both builds against the release files, run `python verify.py`.

## How the harbour works

We developed Windbell Harbour with GPT-6.3 Astra in Codex. A single 3D town appears through the glass and surrounds the boat once you sail inside. The interactive scene runs in real time. The three JPEGs cover the loading interval.

| Files | What to look for |
| --- | --- |
| [echo.js](src/echo.js) | A ray picks the point on the glass. A pausable clock records tap intervals and schedules both replies. |
| [harbour.js](src/harbour.js) and [crossing.js](src/crossing.js) | The glass shell, miniature port, camera passage and navigation. |
| [velvet.js](src/velvet.js) and [roam.js](src/roam.js) | A short undercoat, longer strands and the cat’s walking rig. |
| [skyflowers.js](src/skyflowers.js) and [powder.js](src/powder.js) | Three fireworks, their changing light and synthesized sound effects. |
| [web/](web/) | Web title screen, controls, responsive layout and loading stills. |

Read [the illustrated development notes](PROCESS.md) for the design decisions behind the crossing, the bell and the phone audio tests.

## Credits and notices

The [MIT notice](THREE-LICENSE.txt) applies only to the bundled Three.js library. It is included in both HTML outputs. See [license scope](LICENSE.md) for details about the original game code and artwork.

[MIT 许可声明](THREE-LICENSE.txt)仅适用于随游戏分发的 Three.js 库，离线版和网页版均保留原文。游戏原创代码和美术的[许可范围](LICENSE.md)另有说明。

[The prompt collection](PROMPTS.md) includes selected Chinese excerpts, English translations and a separate reconstruction exercise written after development.

## 记忆星海 · 风铃港

轻敲玻璃，港湾会记住你的节奏。跟着小鱼进港，捞起星星和月亮。摇响风铃时，留意右边的窗。你可以先上岸，再出海把七颗星带回家。

运行 `python build.py` 会同时生成离线游戏和网页版。运行 `python verify.py` 可核对它们是否与封版文件一致。[制作手记](PROCESS.md) 讲了开场那片海、敲门暗号和三朵烟花的来历。[提示词](PROMPTS.md) 收录了中文原话节选、英译和事后写的复现实验。
