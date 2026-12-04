---
title: "Animated AI character backgrounds on Android: build your own with a Layla mini-app"
description: Give your AI companion an animated background that reacts to its mood and voice. Build it as a Layla mini-app that runs offline on Android.
category: Layla SDK
order: 25
keywords:
  - animated AI character background
  - animated AI companion
  - offline AI companion for Android
  - Live2D alternative
  - Layla mini-app background
  - Layla SDK contextual events
  - AI chat sentiment
lastUpdated: 2026-12-04
---

**An animated background for a Layla AI character or companion can be a custom mini-app: a small web page that Layla runs behind the chat and keeps informed about the conversation.** Because it is an ordinary HTML page, the background can be anything you can draw in a browser, from a canvas animation to a 3D scene. It can change as the character's mood changes or as the character speaks, and it runs entirely on your Android phone, offline.

This guide builds a small example background called Mood Orbs, packages it, and sets it as a character's animated background. It assumes you are comfortable with basic HTML and JavaScript. If you have not built a mini-app before, read [Getting started with the Layla SDK](/getting-started-with-the-layla-sdk/) first.

![A chat with Nova in Layla, with warm orange and pink orbs glowing behind the messages after a happy reply.](./mood-orbs-chat.jpg)

## How a mini-app background works

When you open a chat with a character whose animated background is a mini-app, Layla does the following:

1. It serves the mini-app's folder from a local web server on your device at `127.0.0.1`. Nothing leaves your phone, so the background is as private and offline as the rest of Layla.
2. Once the chat is ready, it loads the mini-app's `index.html` in a WebView that fills the screen behind the conversation.
3. It sends the mini-app events from the chat: the character's detected emotion after each message, when the character starts and stops speaking, and each new message. The emotion comes from a sentiment classifier that also runs on the device.

The background is a full mini-app, so it can also call the rest of the [Layla SDK](https://github.com/l3utterfly/layla-sdk).

Rive files and Live2D models offer fixed sets of animations and expressions, which suits a classic animated AI companion. A mini-app background is the alternative when you want something else: an abstract scene, a room that changes with the time of day, or a mood light. You decide what happens when the character is happy, sad, or talking.

## Build the background mini-app

A background mini-app has the same structure as any other packaged mini-app:

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json` describes the mini-app. Layla shows `iconUri` in mini-app lists, and uses `backgroundImgUri` as the mini-app's preview image.

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

Add your own `icon.png` (square) and `preview.png` (portrait) next to it. Every file named in `app.json` must exist in the zip, or the import fails.

### `layla-sdk.js`

The page receives chat events through the Layla SDK. Layla serves the mini-app folder as a website, so a plain `index.html` can import the SDK as an ES module from a file beside it. To get that file, install the package in any folder:

```sh
npm install @layla-network/sdk
```

Then copy `node_modules/@layla-network/sdk/dist/index.js` into your mini-app folder and rename it `layla-sdk.js`. If you build your mini-app with Vite or another bundler, import `@layla-network/sdk` as normal instead. The [Layla mini-app tutorial](/how-to-build-a-layla-mini-app-with-the-layla-sdk/) shows that setup.

### `index.html`

The page draws six blurred orbs on a canvas. Their colours follow the character's mood, and they pulse while the character is speaking.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover"
    />
    <title>Mood Orbs</title>
    <style>
      html,
      body {
        margin: 0;
        height: 100%;
        overflow: hidden;
        background: #05060a;
      }
      canvas {
        display: block;
        width: 100vw;
        height: 100vh;
      }
    </style>
  </head>
  <body>
    <canvas id="scene"></canvas>

    <script type="module">
      import LaylaSDK from "./layla-sdk.js";

      // Each mood is a pair of hues (0-360) that the orbs blend between.
      const MOODS = {
        happy: [35, 330],
        sad: [210, 240],
        angry: [0, 20],
        afraid: [270, 290],
        curious: [170, 195],
        calm: [225, 265],
      };

      // Layla reports one of 28 emotion labels. Group them into the moods above.
      const SENTIMENT_TO_MOOD = {
        admiration: "happy",
        amusement: "happy",
        approval: "happy",
        caring: "happy",
        desire: "happy",
        excitement: "happy",
        gratitude: "happy",
        joy: "happy",
        love: "happy",
        optimism: "happy",
        pride: "happy",
        relief: "happy",
        disappointment: "sad",
        grief: "sad",
        remorse: "sad",
        sadness: "sad",
        anger: "angry",
        annoyance: "angry",
        disapproval: "angry",
        disgust: "angry",
        embarrassment: "afraid",
        fear: "afraid",
        nervousness: "afraid",
        confusion: "curious",
        curiosity: "curious",
        realization: "curious",
        surprise: "curious",
        neutral: "calm",
      };

      const canvas = document.getElementById("scene");
      const ctx = canvas.getContext("2d");

      let target = MOODS.calm;
      let hues = [...target];
      let speaking = false;
      let energy = 0;

      const orbs = Array.from({ length: 6 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.35 + Math.random() * 0.25,
        speed: 0.00006 + Math.random() * 0.00008,
        phase: Math.random() * Math.PI * 2,
        hueIndex: i % 2,
      }));

      function resize() {
        canvas.width = window.innerWidth * devicePixelRatio;
        canvas.height = window.innerHeight * devicePixelRatio;
      }
      window.addEventListener("resize", resize);
      resize();

      // Move a hue towards its target along the shorter way round the colour wheel.
      function approach(current, goal, rate) {
        const delta = ((goal - current + 540) % 360) - 180;
        return (current + delta * rate + 360) % 360;
      }

      function draw(time) {
        const { width, height } = canvas;
        const size = Math.max(width, height);

        hues = hues.map((hue, i) => approach(hue, target[i], 0.02));
        energy += ((speaking ? 1 : 0) - energy) * 0.08;

        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#05060a";
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = "lighter";

        for (const orb of orbs) {
          const t = time * orb.speed + orb.phase;
          const pulse = 1 + energy * 0.18 * Math.sin(time * 0.012 + orb.phase);
          const x = (orb.x + 0.25 * Math.sin(t)) * width;
          const y = (orb.y + 0.2 * Math.cos(t * 1.3)) * height;
          const radius = orb.r * size * 0.6 * pulse;
          const hue = hues[orb.hueIndex];

          const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
          gradient.addColorStop(
            0,
            `hsla(${hue}, 90%, 62%, ${0.8 + energy * 0.2})`,
          );
          gradient.addColorStop(1, `hsla(${hue}, 90%, 45%, 0)`);
          ctx.fillStyle = gradient;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }

        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);

      // Connect to the chat this background is playing behind.
      const layla = new LaylaSDK();

      layla.contextual.on("chatContextSentimentUpdate", ({ sentiment }) => {
        target = MOODS[SENTIMENT_TO_MOOD[sentiment] ?? "calm"];
      });
      layla.contextual.on("chatContextStartedSpeaking", () => {
        speaking = true;
      });
      layla.contextual.on("chatContextFinishedSpeaking", () => {
        speaking = false;
      });
    </script>
  </body>
</html>
```

The important part is at the end:

- `chatContextSentimentUpdate` fires after Layla's on-device classifier reads the emotion of a message. `sentiment` is one of 28 labels, such as `joy`, `sadness`, `curiosity` or `neutral`. The example groups them into six moods.
- `chatContextStartedSpeaking` and `chatContextFinishedSpeaking` follow the character's text-to-speech playback, so the orbs pulse while you [hear your character speak](/how-to-hear-your-characters-speak-in-layla/).

Everything above that is ordinary canvas drawing, so you can replace it with whatever you want to show.

### Package it

Zip the **contents** of the folder, not the folder itself. `app.json` and `index.html` must be at the root of the zip:

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

Copy the zip to your phone, for example to the Downloads folder.

## Set the mini-app as the character's animated background

1. Open the character editor. To [create a new custom AI character](/how-do-i-create-custom-characters/), go to the character selection screen and tap the **+** button. To change an existing character, open it and tap **Edit**.
2. Open the **Appearance** tab and scroll down to **Animated Background**. Tap **Add**.

   ![The Appearance tab of Layla's character editor, showing the empty Animated Background card with its Add button.](./animated-background-card.jpg)

3. Layla asks which type of animated background to use. Choose **Mini-app**.

   ![The Animated background picker with three choices: Rive, Live2D and Mini-app.](./animated-background-types.jpg)

4. To add a new mini-app, tap **Import Custom Mini-app** and pick your `.zip` file. Layla imports it and selects it straight away. Mini-apps you have already imported are listed underneath. Tap one to select it.

   ![The Choose a Custom Mini-app window, with the Import Custom Mini-app button above a list of installed mini-apps that includes Mood Orbs.](./choose-custom-mini-app.jpg)

5. Tap **Save**.

When an animated background is set, the **Expressions** section is replaced by a note saying that the background now manages the character's expressions. Reacting to the character's mood is the background's job.

To switch to a different mini-app, tap **Add** in the **Animated Background** card again. To go back to a static background, tap **Remove**.

Imported mini-apps also appear in your list of mini-apps. To update a background, import the new zip with the same `title` in `app.json`. Layla asks before it overwrites the installed copy, and every character that uses it then gets the new version.

## See it in a chat

Start a chat with the character. The background loads as soon as the chat is ready and plays behind the messages. When the character replies, Layla classifies the emotion of the message and the background reacts. In the screenshot at the top of this guide, a cheerful reply shifted Mood Orbs from its calm blue and purple to orange and pink.

Tap the expand button in the top-right corner of the chat to change the layout. The messages move into a column on the right, and the background shows without the dark cover.

![The same chat in full view, with the messages in a column on the right and the orange and pink orbs shown at full brightness on the left.](./mood-orbs-full-view.jpg)

## Design tips

- **Make it bright.** In the normal chat layout, Layla draws a dark cover over the background so the messages stay readable. By default the cover is 75% opaque, so a subtle animation can almost disappear. Each user can change this with **Chat Background Cover Opacity** in the **UI Settings** mini-app.
- **Keep the subject left of centre.** In full view, Layla shifts the background 150 points to the left to make room for the messages.
- **Treat it as something to watch, not touch.** The chat sits on top of the background, so do not put essential controls in it.
- **Ship it as `index.html`.** Layla serves the background from the mini-app's own folder, so it needs a packaged `index.html`. Hosted `index.url` mini-apps do not work as backgrounds.
- **Bundle your assets.** Network requests from mini-apps are blocked unless the address has been allowed under **Settings** → **Mini-app Settings**. Put fonts, images and libraries in the zip so the background also works offline.
- **Do not depend on a "thinking" state.** The SDK has a `chatContextStartedThinking` event, but Layla does not currently send it to background mini-apps. Use `chatContextNewMessage` if you want to react when a message is sent.

## FAQ

### Can a Layla character have an animated background?

Yes. In the character editor's **Appearance** tab, the **Animated Background** card accepts a Rive animation file, a Live2D model, or a custom mini-app.

### Does an animated character background work offline?

Yes. Layla serves the mini-app from a local server on your device, and the chat events come from the on-device sentiment classifier. A background whose files are all inside its zip works fully offline, and nothing about your conversation is sent anywhere.

### Is a mini-app background an alternative to Live2D?

It is a different option for the same slot. A Live2D model gives you a rigged character with expressions and lip-sync. A mini-app gives you any visual you can build with HTML, CSS and JavaScript. A character can have one animated background at a time, so you choose one or the other.

### Which emotions can an animated AI companion react to?

`chatContextSentimentUpdate` reports one of 28 labels: admiration, amusement, anger, annoyance, approval, caring, confusion, curiosity, desire, disappointment, disapproval, disgust, embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness, optimism, pride, realization, relief, remorse, sadness, surprise and neutral.

### Can I test the background in a desktop browser?

Yes. Call `installLaylaMock(...)` from the SDK before your first SDK call. It returns a handle with methods such as `emitChatContextSentimentUpdate(...)` and `emitChatContextStartedSpeaking()`, which send the same events Layla sends in a chat. See the [SDK documentation](https://github.com/l3utterfly/layla-sdk) for details.

### Why is my background blank?

Check that `app.json` and `index.html` are at the root of the zip, and that the files they reference exist. Also check that the page does not load scripts or images from websites that are not on the mini-app allow list.

---

A mini-app background turns any Layla character into an animated AI companion that responds to the conversation, without a cloud service or a subscription. Everything, from the chat model to the emotion classifier to the animation itself, can run on your Android phone.
