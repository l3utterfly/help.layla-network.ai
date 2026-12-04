---
title: "AIキャラクターのアニメーション背景をAndroidで作る：Laylaミニアプリで自作する方法"
description: AIコンパニオンに、気分や発話に合わせて動くアニメーション背景を付けます。Androidでオフライン動作するLaylaミニアプリとして作成します。
category: Layla SDK
order: 25
keywords:
  - AIキャラクター アニメーション背景
  - 動くAIコンパニオン
  - Android オフラインAIコンパニオン
  - Live2Dの代わり
  - Laylaミニアプリ 背景
  - Layla SDK コンテキストイベント
  - AIチャット 感情分析
lastUpdated: 2026-12-04
translationKey: custom-mini-app-character-animated-background
ai_translated: true
---

**LaylaのAIキャラクターやAIコンパニオンのアニメーション背景には、カスタムミニアプリを使えます。Laylaがチャットの背後で実行し、会話の状況を伝え続ける小さなウェブページです**。通常のHTMLページなので、キャンバスアニメーションから3Dシーンまで、ブラウザーで描けるものなら何でも背景にできます。キャラクターの気分の変化や発話に合わせて変化させることもでき、すべてAndroidスマートフォン上でオフラインで動作します。

このガイドでは、Mood Orbsという小さなサンプル背景を作ってパッケージ化し、キャラクターのアニメーション背景に設定します。HTMLとJavaScriptの基本に慣れていることを前提としています。ミニアプリを作ったことがない場合は、先に[Layla SDKを使い始める](/ja/getting-started-with-the-layla-sdk/)をお読みください。

![LaylaでのNovaとのチャット。楽しげな返信の後、メッセージの背後で暖かいオレンジとピンクの光の玉が輝いている。](./mood-orbs-chat.jpg)

## ミニアプリ背景の仕組み

アニメーション背景にミニアプリを設定したキャラクターとのチャットを開くと、Laylaは次の処理を行います。

1. 端末上のローカルウェブサーバーから、`127.0.0.1`でミニアプリのフォルダーを配信します。スマートフォンの外には何も送られないため、背景もLaylaのほかの部分と同じくプライベートで、オフラインで動作します。
2. チャットの準備ができると、会話の背後で画面全体に広がるWebViewにミニアプリの`index.html`を読み込みます。
3. チャットのイベントをミニアプリに送ります。各メッセージの後に検出したキャラクターの感情、キャラクターが話し始めたときと話し終えたとき、そして新しいメッセージごとのイベントです。感情は、同じく端末上で動作する感情分類器が判定します。

背景は完全なミニアプリなので、[Layla SDK](https://github.com/l3utterfly/layla-sdk)のほかの機能も呼び出せます。

RiveファイルやLive2Dモデルは決まったアニメーションと表情のセットを持ち、定番の動くAIコンパニオンに向いています。抽象的なシーン、時間帯で変わる部屋、ムードライトなど、それ以外のものが欲しいときは、ミニアプリ背景が代わりの選択肢になります。キャラクターが喜んでいるとき、悲しんでいるとき、話しているときに何が起きるかは、あなたが決められます。

## 背景ミニアプリを作る

背景ミニアプリの構成は、ほかのパッケージ化されたミニアプリと同じです。

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json`はミニアプリを説明するファイルです。Laylaはミニアプリの一覧に`iconUri`を表示し、`backgroundImgUri`をミニアプリのプレビュー画像として使います。

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

`icon.png`（正方形）と`preview.png`（縦長）を自分で用意し、同じ場所に置いてください。`app.json`に記載したファイルはすべてzipに含まれている必要があり、欠けているとインポートに失敗します。

### `layla-sdk.js`

ページはLayla SDKを通じてチャットのイベントを受け取ります。Laylaはミニアプリのフォルダーをウェブサイトとして配信するため、素の`index.html`から、隣に置いたファイルのSDKをESモジュールとしてインポートできます。そのファイルを入手するには、任意のフォルダーにパッケージをインストールします。

```sh
npm install @layla-network/sdk
```

次に、`node_modules/@layla-network/sdk/dist/index.js`をミニアプリのフォルダーにコピーし、名前を`layla-sdk.js`に変更します。Viteなどのバンドラーでミニアプリをビルドする場合は、代わりに通常どおり`@layla-network/sdk`をインポートしてください。その構成は[Laylaミニアプリのチュートリアル](/ja/how-to-build-a-layla-mini-app-with-the-layla-sdk/)で紹介しています。

### `index.html`

このページは、キャンバスにぼかした6つの光の玉を描きます。玉の色はキャラクターの気分に合わせて変わり、キャラクターが話している間は脈打ちます。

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

重要なのは末尾の部分です。

- `chatContextSentimentUpdate`は、Laylaの端末上の分類器がメッセージの感情を判定した後に発生します。`sentiment`は`joy`、`sadness`、`curiosity`、`neutral`など、28種類のラベルのいずれかです。サンプルではこれらを6つの気分にまとめています。
- `chatContextStartedSpeaking`と`chatContextFinishedSpeaking`はキャラクターの音声合成の再生に連動するため、[キャラクターの声を聞いている](/ja/how-to-hear-your-characters-speak-in-layla/)間、光の玉が脈打ちます。

それより上はすべて通常のキャンバス描画なので、表示したいものに自由に置き換えられます。

### パッケージ化する

フォルダーそのものではなく、フォルダーの**中身**をzipにまとめます。`app.json`と`index.html`はzipのルートに置く必要があります。

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

zipをスマートフォンにコピーします。たとえばダウンロードフォルダーに置きます。

## ミニアプリをキャラクターのアニメーション背景に設定する

1. キャラクターエディターを開きます。[新しいカスタムAIキャラクターを作成する](/ja/how-do-i-create-custom-characters/)には、キャラクター選択画面で<strong>+</strong>ボタンをタップします。既存のキャラクターを変更するには、そのキャラクターを開いて**Edit**をタップします。
2. **Appearance**タブを開き、**Animated Background**までスクロールします。**Add**をタップします。

   ![LaylaのキャラクターエディターのAppearanceタブ。空のAnimated Backgroundカードと、そのAddボタンが表示されている。](./animated-background-card.jpg)

3. アニメーション背景の種類を選ぶよう求められます。**Mini-app**を選びます。

   ![Rive、Live2D、Mini-appの3つの選択肢があるAnimated backgroundの選択画面。](./animated-background-types.jpg)

4. 新しいミニアプリを追加するには、**Import Custom Mini-app**をタップして`.zip`ファイルを選びます。Laylaはそれをインポートし、すぐに選択します。インポート済みのミニアプリはその下に一覧表示されます。いずれかをタップすると選択できます。

   ![Choose a Custom Mini-appウィンドウ。Import Custom Mini-appボタンの下に、Mood Orbsを含むインストール済みミニアプリの一覧がある。](./choose-custom-mini-app.jpg)

5. **Save**をタップします。

アニメーション背景を設定すると、**Expressions**セクションは、背景がキャラクターの表情を管理するようになったことを示すメモに置き換わります。キャラクターの気分に反応するのは背景の役割です。

別のミニアプリに切り替えるには、**Animated Background**カードで再度**Add**をタップします。静止画の背景に戻すには、**Remove**をタップします。

インポートしたミニアプリは、ミニアプリの一覧にも表示されます。背景を更新するには、`app.json`の`title`が同じ新しいzipをインポートします。Laylaはインストール済みのコピーを上書きする前に確認し、その後、そのミニアプリを使うすべてのキャラクターに新しいバージョンが適用されます。

## チャットで確認する

キャラクターとのチャットを始めます。背景はチャットの準備ができるとすぐに読み込まれ、メッセージの背後で再生されます。キャラクターが返信すると、Laylaがメッセージの感情を分類し、背景が反応します。このガイド冒頭のスクリーンショットでは、明るい返信によって、Mood Orbsが落ち着いた青と紫からオレンジとピンクに変わっています。

チャット右上の展開ボタンをタップすると、レイアウトが変わります。メッセージは右側の列に移り、背景は暗いカバーなしで表示されます。

![同じチャットの全体表示。メッセージは右側の列にあり、左側ではオレンジとピンクの光の玉が最大の明るさで表示されている。](./mood-orbs-full-view.jpg)

## デザインのヒント

- **明るくする。** 通常のチャットレイアウトでは、メッセージを読みやすく保つため、Laylaは背景の上に暗いカバーを重ねます。カバーの不透明度は既定で75%なので、控えめなアニメーションはほとんど見えなくなることがあります。この値は、各ユーザーが**UI Settings**ミニアプリの**Chat Background Cover Opacity**で変更できます。
- **主な被写体は中央より左に置く。** 全体表示では、Laylaはメッセージの場所を空けるため、背景を150ポイント左にずらします。
- **触るものではなく、見るものとして扱う。** チャットが背景の上に重なるため、重要な操作部品を背景に置かないでください。
- **`index.html`として配布する。** Laylaは背景をミニアプリ自身のフォルダーから配信するため、パッケージ化された`index.html`が必要です。ホスト型の`index.url`ミニアプリは背景として動作しません。
- **アセットを同梱する。** ミニアプリからのネットワークリクエストは、そのアドレスが**Settings** → **Mini-app Settings**で許可されていない限りブロックされます。フォント、画像、ライブラリをzipに含めておけば、背景はオフラインでも動作します。
- **「思考中」の状態に頼らない。** SDKには`chatContextStartedThinking`イベントがありますが、Laylaは現在これを背景ミニアプリに送っていません。メッセージの送信時に反応したい場合は、`chatContextNewMessage`を使ってください。

## よくある質問

### Laylaのキャラクターにアニメーション背景を設定できますか？

はい。キャラクターエディターの**Appearance**タブにある**Animated Background**カードでは、Riveアニメーションファイル、Live2Dモデル、カスタムミニアプリのいずれかを設定できます。

### アニメーションするキャラクター背景はオフラインで動作しますか？

はい。Laylaは端末上のローカルサーバーからミニアプリを配信し、チャットのイベントは端末上の感情分類器から送られます。すべてのファイルがzip内にある背景は完全にオフラインで動作し、会話の内容がどこかへ送られることはありません。

### ミニアプリ背景はLive2Dの代わりになりますか？

同じ枠に入る別の選択肢です。Live2Dモデルでは、表情とリップシンクを備えたリグ付きのキャラクターを使えます。ミニアプリでは、HTML、CSS、JavaScriptで作れるあらゆるビジュアルを使えます。キャラクターに設定できるアニメーション背景は一度に1つなので、どちらかを選ぶことになります。

### 動くAIコンパニオンはどの感情に反応できますか？

`chatContextSentimentUpdate`は、次の28種類のラベルのいずれかを報告します。admiration、amusement、anger、annoyance、approval、caring、confusion、curiosity、desire、disappointment、disapproval、disgust、embarrassment、excitement、fear、gratitude、grief、joy、love、nervousness、optimism、pride、realization、relief、remorse、sadness、surprise、neutral。

### デスクトップのブラウザーで背景をテストできますか？

はい。最初のSDK呼び出しの前に、SDKの`installLaylaMock(...)`を呼び出します。これは`emitChatContextSentimentUpdate(...)`や`emitChatContextStartedSpeaking()`などのメソッドを持つハンドルを返し、これらのメソッドはLaylaがチャットで送るのと同じイベントを送信します。詳しくは[SDKのドキュメント](https://github.com/l3utterfly/layla-sdk)をご覧ください。

### 背景に何も表示されないのはなぜですか？

`app.json`と`index.html`がzipのルートにあること、そしてそれらが参照するファイルが存在することを確認してください。また、ミニアプリの許可リストにないウェブサイトから、ページがスクリプトや画像を読み込んでいないかも確認してください。

---

ミニアプリ背景を使えば、クラウドサービスやサブスクリプションなしで、どのLaylaキャラクターも会話に反応する動くAIコンパニオンになります。チャットモデルから感情分類器、アニメーションそのものまで、すべてをAndroidスマートフォン上で実行できます。
