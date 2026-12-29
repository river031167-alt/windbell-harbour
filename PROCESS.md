# How Windbell Harbour learned a knock
[Play the game](https://river031167-alt.github.io/windbell-harbour/) · [Original prompt excerpts and translations](PROMPTS.md) · [Build the game](README.md#build-version-0411)

*Development notes for Sea of Memories · Windbell Harbour, version 0.42.0. We used GPT-6.3 Astra in Codex to develop and iterate on a Three.js game. The images on this page are in-engine views. The story below includes a detail from the return journey.*

## A turn starts with a glance

For 0.42.0 we watched two calicos walk the same route across the rug. The one that looked back before moving its feet felt more alive. On land, a tight turn now slows the cat down and the tail follows the shoulders. At sea, a splash catches one ear first. The cat tracks the fish, then shifts its weight while the paper hull rolls underneath it. The same simulation clock drives the fish and the cat, so pausing holds the whole gesture.

## Leave a little sea between the boat and home

The most useful direction we got during development was only a few words long.

> 隔着一段海望见家的感觉
>
> The feeling of catching sight of home across a stretch of sea.

Every time we moved the town closer, we could see more of the carpentry. We also lost the stretch of dark water above the cat’s ears. We gave it back. That strip of water lets you see the distance the boat still has to travel.

![The calico, its paper boat and the distant glass harbour](web/wide.jpg)

The distant model has to hold up at the pier. On the way in, watch the line from the lighthouse to the clock tower. You can follow those same lights through the crossing. At the windows we drew the sill and the back of the room at different depths, so a small change of angle changes what you can see inside.

Explore [the town and its windows](src/harbour.js), [the glass and water passes](src/light.js) and [the camera journey](src/crossing.js).

## Let one knock be enough

During testing, the question was whether seven taps at the start felt like too many. We wanted the player to listen. Now one tap is a complete call. A quick second tap gives the player a little more time to finish a pattern.

Try two quick taps, a short pause, then one more. For taps at 0.00, 0.23 and 0.91 seconds, the three stored offsets are 0.00, 0.23 and 0.91. Each reply checks the current scene clock against those offsets. A late frame can delay a flash, but the next beat still has its original deadline. Pausing stops the scene clock.

On the return trip, the windows go dim. The boat is close enough to see the town again when the lights play back those three beats. Only then do the windows stay warm.

The [echo code](src/echo.js) handles glass picking, timing and light. Look for `tapGlass`, `tickAnswer`, `approachHome` and `radiance`. The pattern lives in the current voyage. It needs no microphone or account.

## Follow the cat ashore

![The calico looks over the pier towards the guide fish and paper boat](docs/pier.png)

The original view gave us the back of a cat in a scarf. Then came a question. Could the cat get out of the boat?

Walking meant giving the head, spine, paws and tail separate pivots. It also made the edge of the scarf visible from new angles. We tucked the coat under the collar and let longer strands emerge from a continuous undercoat. On the phone, the first sharp version looked prickly. Softening the tips left the patches of colour readable.

In the cottage, try the fireplace. The boat outside and the warm room inside give the crossing a destination.

![The cat by the fireplace in the keeper’s cottage](docs/hearth.png)

See [the walking rig](src/roam.js), [the coat](src/velvet.js) and [the scarf](src/drape.js).

## Four seconds on a phone

![Fireworks above the lighthouse, reflected in the harbour](docs/fireworks.jpg)

We had already animated the flight, sparks and reflected light of three fireworks when a phone test caught a conspicuous omission. The bell had a sound. The sky was silent.

We synthesized the launch, burst, crackle and echo, then tested again. The sound worked on the computer. The phone still gave us silence. To make the next test take four seconds instead of a full voyage, we built a temporary listening button.

The final mobile path mixes the bell and three fireworks into a four-second, 24 kHz mono WAV in memory. A tap starts native media playback. There is a Web Audio fallback. Each burst starts 58 milliseconds after the visible break. On the iPhone the listening test finally confirmed the bell and all three bursts.

The public game follows the normal route. The temporary test button stayed in development. See [the particle timing](src/skyflowers.js) and [sound synthesis and playback](src/powder.js).

## What we checked

| Check | Result |
| --- | --- |
| Real iPhone, development builds | Tested steering, rotating the phone and ringing the bell. The shortened sound test confirmed all three fireworks. |
| Signed-out desktop Chrome, public page | English opening, guide, language and sound controls, keyboard launch and first knock. |
| Chrome touch simulation, public page | Portrait to landscape, both pendants, bell, four seconds of native media playback and arrival at the dock. |
| Rebuild | `python build.py` and `python verify.py` check the original offline HTML and the four web files against the release. |

The touch simulation checks playback progress. The listening result came from a person using an iPhone during development. We have not measured frame rate on that phone.

---

## 制作手记 · 风铃港怎么记住了一段暗号

最初我们总想把木屋拉近，好看清檐下的旧木梁。直到有一次发现，猫耳和码头之间那片海快不见了。把它留回来，才有了隔着一段海望见家的感觉。

试玩时我们讨论过，开头点七下会不会太多。后来我们觉得，人在门外轻敲一下，就该有人来应。愿意多敲几下的人，可以留下自己的节奏。等七颗星都回到家，窗户先暗下来，用同样的节奏答一遍，才把灯长久地点亮。

一句「猫猫可以下船嘛？」让我们给三花做了走路的爪子、会摆的尾巴，也重新收拾了围巾下面的软毛。到了码头，回头看一眼，银鱼还在那里等。

最后让我们反复试了几轮的，是四秒钟的声音。为了听三朵烟花，不必每次都重新划一趟船，我们临时做了一个试听按钮。手机里终于听到了铃声和三次绽放。正式版收起了那个按钮，烟花仍要等你自己去摇铃。
