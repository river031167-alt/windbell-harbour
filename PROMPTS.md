# Windbell Harbour · Development prompts

We developed this game through successive rounds of direction, playable builds and testing with GPT-6.3 Astra in Codex. These are selected verbatim excerpts from Chinese prompts, in order. Each English translation is provided for readers. The technical notes after the excerpts were written for this release.

## 1 · A single world

> 今天全力打磨第一颗玻璃星球，自主设计、开发、测试、迭代，冲着获奖去做。

Spend today polishing the first glass planet. Take the lead on design, development, testing and iteration. Aim for a prize.

## 2 · A guide in the water

> 小猫坐着纸船 小鱼儿是引路人 一点一点往前走 收集星星 然后到达玻璃球的小木屋

A little cat rides in a paper boat. A fish leads the way. Move forward little by little, collecting stars until you reach the cottage in the glass sphere.

## 3 · A place you can visit

> 我在想猫猫可以下船嘛？去玻璃里面的屋子里走走看看

Could the cat get out of the boat and explore the house inside the glass?

## 4 · A quiet night

> 我想要定稿图那种一层一层的朦胧感 安静又有点神秘的异世界

I want the layers of haze in the final concept art. A quiet, slightly mysterious world of its own.

## 5 · Someone is home

> 我好喜欢定稿图里那种暖暖的有人住的感觉

I love how warm and lived-in the homes feel in the final concept art.

## 6 · The distance matters

> 隔着一段海望见家的感觉

The feeling of catching sight of home across a stretch of sea.

## 7 · Testing on a phone

> 特别是猫猫和木屋 很糊

The cat and cabins in particular look blurry.

> 手机上没有烟花的声音

The fireworks have no sound on the phone.

## Implementation notes

We turned the idea of a visit into a round trip. The first knock starts a clock. Each later knock stores its offset from the first, up to eight taps. The harbour answers the rhythm at the glass, then again after the boat has collected seven stars. The game stores timing in memory for this voyage and never needs microphone input.

For the portrait view we left space above the globe for the title. In landscape, we moved the controls away from the cat’s ears. Restricting hidden geometry in certain views helped keep the fur and windows sharp. To bring the bell and three fireworks to phones, we synthesized the effects locally and prepared a four-second audio clip for playback on a tap.

## A prompt to try

This is a retrospective exercise, written after development. It is separate from the original excerpts above.

Build a small WebGL harbour with three windows and a bell. Let me tap the water up to eight times, then replay those intervals with window light and bell tones. Let a single tap work too. Send the boat out of view. When it comes back, play my rhythm again without displaying any words. Keep only the tap intervals for this trip. Test touch, keyboard, rotation and pausing mid-echo.
