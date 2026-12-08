---
title: "参照画像で一貫したAIキャラクター画像を作る：Layla用NanoGPT Agent"
description: AIが描くどの画像でも同じ顔を保ちます。AndroidのLaylaで、参照写真をNanoGPTのMiniMax H3 Image Editモデルに送るAgentを作ります。
category: Image generation
order: 65
keywords:
  - 一貫したキャラクター AI画像生成
  - AIキャラクター画像 一貫性
  - 同じキャラクター AI画像
  - 参照画像 AI画像生成
  - 参照画像 API
  - image to image API
  - 画像編集 API
  - NanoGPT 参照画像
  - NanoGPT 画像編集
  - NanoGPT input_references
  - NanoGPT 画像生成 API
  - NanoGPT APIキー
  - MiniMax H3 Image Edit
  - MiniMax 画像編集 API
  - キャラクター参照 AI画像
  - 顔の一貫性 AI画像生成
  - 画像生成付きAIチャット
  - 画像を送れるAIチャットボット
  - 画像生成付きAIロールプレイ
  - AIキャラクター画像ジェネレーター
  - Android向けAI画像ジェネレーター
  - ローカルLLMとクラウド画像生成
  - JavaScript AIエージェント
  - Layla Evalツール
  - Layla JavaScript Agent
  - Layla画像生成Agent
  - Layla Agents
lastUpdated: 2026-12-08
translationKey: how-to-create-a-nanogpt-reference-image-agent-in-layla
ai_translated: true
---

**参照画像Agentは、人物の写真1枚以上を各プロンプトと一緒に画像モデルに送るため、AIキャラクターが送るどの画像にも同じ顔が登場します。** このガイドでは、Android向けAIチャットアプリのLaylaで、NanoGPTのMiniMax H3 Image Editモデルを使ってこのAgentを作ります。キャラクターが返信で画像を描写すると、Agentは参照写真をダウンロードし、描写と一緒にNanoGPTに送り、返ってきた画像を保存して、会話に表示します。

テキストだけを使う画像モデルは、プロンプトで同じ人物を描写しても、毎回別の知らない人を描きます。参照画像はこれを解決します。モデルは写真から人物の特徴を保ち、シーン、服装、ポーズ、画風だけを変えます。

この記事は、[LaylaでのNanoGPT画像生成](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/)と同じ構成です。前半では、*Agent*ミニアプリでAgentを1ステップずつ作ります。後半では、AgentのJavaScriptコードを1行ずつ解説し、新しい部分である参照画像の準備とNanoGPTへの送信に焦点を当てます。自分で作らない場合は、完成したAgentファイルをダウンロードしてインポートすることもできます。

このAgentにはインターネット接続が必要です。画像プロンプトと参照写真はNanoGPTとMiniMaxに送信され、画像1枚ごとの料金がNanoGPTの残高から支払われます。ローカルモデルでチャットしている場合、会話のそれ以外の部分は端末内に残ります。

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agentファイル</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">動作にはNanoGPT APIキーが必要です。取得方法はこの記事の中で説明します。</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>ダウンロード</a>
</div>

## AIキャラクターの画像に参照画像を使う理由

- **どの画像でも同じ顔。** プロンプトで描写するのはシーンだけで済みます。人物の特徴は参照写真が担うため、ビーチでも図書館でも、水彩画として描かれても、キャラクターは同じ人物に見えます。
- **キャラクターが知っている必要はない。** 参照画像についての短い指示は、Agent自身がすべてのプロンプトに加えます。キャラクターの言語モデルは普通の画像プロンプトを書くだけなので、小さなローカルモデルでも一貫した画像が得られます。
- **参照画像は最大9枚。** MiniMax H3 Image Editは1枚から9枚の画像を受け付けます。同じ人物を別の角度から写した写真を複数使うとモデルの手がかりが増え、場所や服装の写真を加えることもできます。
- **画像ごとの支払いで、サブスクリプションは不要。** 執筆時点で、NanoGPTでは参照画像1枚を使った1K画像が$0.03で、参照画像を1枚増やすごとに$0.005が加わります。
- **どのチャットモデルでも動作。** Agentはキャラクターの返信にだけ反応するため、会話にはプライベートなオフラインLLMを使い続けられます。スマートフォンの外に出るのは、画像プロンプトと参照写真だけです。

## 参照画像Agentの仕組みの概要

流れはLaylaの他の画像生成Agentと同じで、スクリプトの中にステップが1つ加わります。

```text
画像をリクエストする
  -> キャラクターがタグで囲んだ画像プロンプトを返信する
  -> Agentのトリガーがタグを検出する
  -> Evalツールが参照画像をダウンロードし、プロンプトと一緒にNanoGPTに送って画像を保存する
  -> Display Imageツールがチャットに表示する
```

Agentは、いつもの3つの部分でできています。

1. **システムプロンプト**は、キャラクターの言語モデルに、画像を作成できること、そして`<stable_diffusion_prompt></stable_diffusion_prompt>`タグの中に画像プロンプトを書くことで作成することを伝えます。
2. **トリガー**はモデルの返信を監視します。返信にタグが含まれていると、トリガーは中のテキストを取り出してAgentを起動します。
3. **2つのツール**が順番に実行されます。*Eval*は、参照画像を準備し、NanoGPTを呼び出し、画像をファイルとして保存するJavaScriptプログラムを実行します。*Display Image*は、そのファイルを受け取ってチャットに表示します。

参照画像はチャットではなく、Agentのコードの中で設定します。変更するまではどの画像でも同じ参照画像が使われ、これがキャラクターの一貫性を保ちます。

## 必要なもの

- *Agent*ミニアプリ。Agentを使ったことがない場合は、先に[LaylaでAgent、Function、Tool Callingを有効にする方法](/ja/how-to-enable-agents-functions-and-tool-calling-in-layla/)をお読みください。
- 残高のあるNanoGPTアカウントと、NanoGPT APIキー。
- 1枚から9枚の参照画像。それぞれHTTPSのWebアドレスで取得できる必要があります。どのような画像が適しているかは、[参照画像の選び方とホスティング](#参照画像の選び方とホスティング)で説明します。
- インターネット接続。

## NanoGPT APIキーを取得する方法

キーは、[NanoGPT画像生成Agent](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/#nanogpt-apiキーを取得する方法)が使うものと同じ種類です。すでに持っている場合は、ここでも同じキーを使えます。

1. [nano-gpt.com](https://nano-gpt.com)にログインし、[Balanceページ](https://nano-gpt.com/balance)で残高をチャージします。NanoGPTは前払い制で、画像1枚ごとに残高から差し引かれます。
2. サイドバーで**API**を選ぶか、[nano-gpt.com/api](https://nano-gpt.com/api)にアクセスします。
3. *API keys*セクションの右上にある**Create API key**を選びます。
4. 新しいキーの横にある目のアイコンを選ぶとキーが表示され、コピーアイコンを選ぶとキーがコピーされます。NanoGPTのキーは`sk-nano-`で始まります。

![サイドバーでAPIが選択され、API keysの一覧に目とコピーのアイコンが付いたキーsk-nano-...80ffが1つあり、右上にCreate API keyボタンがあるNanoGPTのAPI integrationページ。](./nano-gpt-api-key.png)

キーはパスワードのように扱ってください。キーを持っている人は、あなたの残高から支払われる画像を生成できます。

## MiniMax H3 Image Edit：制限と料金

Agentは`minimax-h3/image-edit`を使います。NanoGPTはこのモデルを、最大9枚の参照画像から、人物の特徴を保ったまま画像を編集するモデルと説明しています。執筆時点で、NanoGPTのモデルカタログ（`https://api.nano-gpt.com/api/v1/images/models`）にあるこのモデルのエントリーには、次の情報が記載されています。

| 設定                 | 値                                                      |
| -------------------- | ------------------------------------------------------- |
| モデルID             | `minimax-h3/image-edit`                                 |
| 解像度               | `1k`、`2k`                                              |
| アスペクト比         | `auto`と、`9:16`を含む`1:1`から`21:9`までの比率         |
| 参照画像             | 1〜9枚                                                  |
| 参照画像の形式       | PNG、JPEG、WebP                                         |
| 参照画像のサイズ上限 | 30 MB、各辺8〜16,384ピクセル                            |
| 画像1枚の価格        | `1k`で$0.03、`2k`で$0.09（参照画像1枚を含む）           |
| 追加の参照画像       | 2枚目以降の参照画像1枚につき、画像1枚ごとに$0.005       |
| 成人向けコンテンツ   | 不可：カタログではこのモデルが`nsfw: false`になっている |

たとえば`1k`で参照画像を3枚使うと、画像1枚の料金は$0.03 + 2 × $0.005 = $0.04です。

NanoGPTの他のモデルにも参照画像を受け付けるものがあり、その多くで同じリクエスト形式が使えます。次は、執筆時点で掲載されているモデルの一部です。

| モデル               | モデルID               | 画像1枚の価格         | 参照画像 |
| -------------------- | ---------------------- | --------------------- | -------- |
| Nano Banana Edit     | `nano-banana-edit`     | $0.039                | 最大4枚  |
| GPT Image 2          | `gpt-image-2`          | `1024x1024`で約$0.066 | 最大4枚  |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | $0.07                 | 最大6枚  |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | `1k`と`2k`で$0.14     | 最大10枚 |

モデルごとにサイズと制限が異なり、カタログの`supported_parameters`に記載されています。何を変更すればよいかは、後の[Agentをカスタマイズする](#agentをカスタマイズする)の「別のモデルを使う」で説明します。

## 参照画像の選び方とホスティング

どの画像の出来も参照写真で決まるため、慎重に選ぶ価値があります。

- **はっきり写った人物を1人。** 明るく照らされ、おおむねカメラのほうを向いた1人の顔が最も適しています。集合写真では、どの人物を保てばよいかモデルが判断できません。
- **複数の角度があると効果的。** ポートレートと上半身の写真など、同じ人物の写真を2〜3枚使うとモデルの手がかりが増えます。写真を1枚増やすごとに、すべての画像の価格に$0.005が加わります。
- **画像ファイルへの直接リンクを使う。** アドレスは`https://`で始まり、画像を表示するWebページではなく、画像そのものを開く必要があります。`.jpg`、`.png`、`.webp`で終わるリンクは、たいてい直接リンクです。多くの画像ホスティングサービスでは、画像だけを開いてそのアドレスをコピーすれば直接リンクを取得できます。
- **PNG、JPEG、WebPのみ。** 一部のスマートフォンで撮影されるHEIC写真など、他の形式は拒否されます。
- **使用する権利のある写真を使う。** 自分自身の写真、同意を得た人の写真、または再利用が許可された画像だけを使ってください。送信するすべての参照画像に、NanoGPTとMiniMaxの規約が適用されます。

Agentファイルには参照画像が1枚設定済みなので、すぐにテストできます。[Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>)にあるパブリックドメイン（CC0 1.0）の写真、Allef Viniciusによる*Smiling in a cornfield*です。Agentが動作することを確認したら、自分の画像に置き換えてください。

## ステップ1：Laylaのデフォルトの画像生成をオフにする

*推論設定*を開き、*画像生成*セクションまでスクロールして、画像生成モデルを選びます。*Select Model*の一覧で**No Image Generation**（画像生成なし）を選びます。

![Select Modelの一覧が開き、No Image Generationが選択された推論設定の画面。](./no-img-gen-settings.jpg)

Layla内蔵の画像生成も、キャラクターの返信から同じ`<stable_diffusion_prompt>`タグを読み取ります。モデルが選択されたままだと、Laylaがそのタグから独自の画像を生成し、画像が2枚届きます。*No Image Generation*を選んでおけば、タグはAgentに任されます。

推論設定のモデルはデフォルトにすぎません。カスタムキャラクターには独自の画像生成モデルを設定でき、その場合はそちらが使われます。チャットするキャラクターに独自のモデルが設定されている場合は、キャラクターエディターで**詳細**タブに移動し、**画像生成**をタップして、そこでも**No Image Generation**（画像生成なし）を選んでください。[キャラクターごとに画像生成を設定する](/ja/how-to-enable-image-generation-in-layla/#キャラクターごとに画像生成を設定する)で、この設定の場所を確認できます。

[NanoGPT画像生成Agent](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/)、[OpenRouter Agent](/ja/how-to-use-the-openrouter-image-generation-agent/)、[Nano Banana Agent](/ja/how-to-use-the-google-nano-banana-image-generation-agent/)、または`<stable_diffusion_prompt>`に反応する別のAgentも使っている場合は、同じ理由で、[ステップ9](#ステップ9agentをキャラクターに関連付ける)で説明するように、そのAgentをキャラクターから外してください。

## ステップ2：新しいAgentを作成する

*Agent*ミニアプリを開きます。新しいAgentを始めるいちばん早い方法は、既存のAgentをコピーして中身を入れ替えることです。

1. いずれかのAgentのカードで**More**を選び、次に**Duplicate**を選びます。
2. コピーで**Edit**を選びます。*Edit Agent*画面が開き、Agentの詳細、トリガー、ツールの流れが表示されます。
3. コピーにある既存のトリガーをそれぞれのゴミ箱アイコンで削除し、各ツールを**Remove tool**で削除して、空のAgentから始めます。

作成手順を省きたい場合は、この記事のAgentファイルをダウンロードし、代わりに*Agent*ミニアプリ上部の**Import**ボタンを使ってください。そのあとは[ステップ7](#ステップ7apiキーと参照画像を追加する)に進みます。

## ステップ3：Agentに名前を付けてシステムプロンプトを追加する

*Edit Agent*画面の上部にある3つの欄に入力します。

- **Name**：`NanoGPT Reference Image`、または自分で分かる任意の名前。
- **Description**：自分用のメモとなる一文。例：「Generates images with NanoGPT's MiniMax H3 Image Edit, keeping the person in a reference photo consistent.」
- **System Prompt**：次のテキストを貼り付けます。

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

最初のNanoGPT Agentのものより短い理由は、後の[システムプロンプトの仕組み](#1-システムプロンプト)で説明します。

## ステップ4：トリガーを追加する

*Triggers*でトリガーを追加し、トリガーの種類の一覧から**Regex**を選びます。次のように設定します。

- **Regex**：次のパターンを貼り付けます。

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output**：オンにします。これにより、トリガーはあなたのメッセージではなく、キャラクターの返信を確認します。
- **Group**：トリガーが1つだけなら、グループの設定は結果に影響しません。Agentファイルでは*AND*を使っています。

## ステップ5：Evalツールを追加する

*Tools flow*で**Add tool**を選び、**Eval**を選びます。*Input mode*は**Fixed inputs**のままにし、`code`欄に次のコードを貼り付けます。

```js
// NanoGPT image generation with reference images (MiniMax H3 Image Edit).
//
// The output trigger captures the image prompt from the model's reply. Each
// reference image is downloaded in-app and sent as a base64 data URL; if a
// download fails, its HTTPS URL is passed to NanoGPT to fetch instead. The
// generated image is saved to the character workspace and its relative path is
// handed to the display-image step.

// --- Settings: the only part to edit -----------------------------------------
const API_KEY = "YOUR_NANOGPT_API_KEY";
const MODEL = "minimax-h3/image-edit";
const RESOLUTION = "1k";
const OUTPUT_FORMAT = "jpeg"; // jpeg, png or webp
// 1 to 9 HTTPS image URLs (PNG, JPEG or WebP).
// Default: "Smiling in a cornfield" by Allef Vinicius, CC0 1.0 (public domain),
// https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg
const REFERENCE_IMAGES = [
  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Smiling_in_a_cornfield_%28Unsplash%29.jpg/1280px-Smiling_in_a_cornfield_%28Unsplash%29.jpg",
];
// Prepended to the model's prompt, so the character never has to know about the
// reference images.
const PROMPT_PREFIX = "Keep the person in the reference image consistent.";
// -----------------------------------------------------------------------------

const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
// The trigger regex rejects backticks, "$" and backslashes, so the captured
// prompt cannot close this literal or interpolate code.
const PROMPT = String.raw`{{match$1}}`.trim();

function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}

async function toReference(url) {
  try {
    // Wikimedia and some other hosts throttle or refuse requests without a
    // descriptive User-Agent.
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "LaylaNanoGPTImageAgent/1.0 (https://www.layla-network.ai)",
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const b64 = (await response.bytes()).toBase64();
    const mime = mimeFromBase64(b64);
    if (!mime) throw new Error("not a PNG, JPEG or WebP image");
    return `data:${mime};base64,${b64}`;
  } catch (error) {
    console.log(
      `Reference download failed (${error.message}); sending the URL instead.`,
    );
    return url;
  }
}

async function generate() {
  if (!PROMPT) throw new Error("The image prompt is empty.");
  if (!API_KEY || API_KEY.startsWith("YOUR_")) {
    throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
  }
  if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
    throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
  }

  console.log("Preparing reference images...");
  const references = [];
  for (const url of REFERENCE_IMAGES) references.push(await toReference(url));

  console.log("Generating image with NanoGPT...");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      prompt: PROMPT_PREFIX ? `${PROMPT_PREFIX} ${PROMPT}` : PROMPT,
      input_references: references,
      resolution: RESOLUTION,
      output_format: OUTPUT_FORMAT,
      response_format: "b64_json",
      n: 1,
    }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(
      `NanoGPT returned HTTP ${response.status}: ${text.slice(0, 500)}`,
    );
  }

  let item;
  try {
    item = (JSON.parse(text).data || [])[0];
  } catch (error) {
    throw new Error(`NanoGPT returned invalid JSON: ${text.slice(0, 500)}`);
  }
  if (!item)
    throw new Error(`NanoGPT returned no image: ${text.slice(0, 500)}`);

  let base64;
  if (item.b64_json) {
    base64 = item.b64_json.replace(/^data:[^,]*,/, "");
  } else if (item.url) {
    const download = await fetch(item.url);
    if (!download.ok)
      throw new Error(`Image download failed with HTTP ${download.status}.`);
    base64 = (await download.bytes()).toBase64();
  } else {
    throw new Error(
      `NanoGPT response had no image data: ${text.slice(0, 500)}`,
    );
  }

  const mime = mimeFromBase64(base64) || "image/png";
  const ext = mime === "image/jpeg" ? "jpg" : mime.slice("image/".length);
  const filename = `nanogpt_${Date.now()}.${ext}`;
  await layla.utils.saveFile(filename, base64);
  return filename;
}

generate();
```

*Fixed inputs*は、コードが書かれたとおりに実行されることを意味します。もう1つのモード*AI decides*では、ツールの入力を言語モデル自身に書かせますが、このAgentにはそれは必要ありません。

## ステップ6：Display Imageツールを追加する

もう一度**Add tool**を選び、**Display Image**を選びます。ツールの流れで*Eval*の下に表示されるため、2番目に実行されます。`imagePath`欄を次のように設定します。

```text
{{input}}
```

**Save changes**を選びます。

## ステップ7：APIキーと参照画像を追加する

**Edit**でAgentを開き、*Eval*のコードの先頭にある設定のブロックを探します。

1. `YOUR_NANOGPT_API_KEY`を自分のキーに置き換えます。引用符はそのまま残してください。
2. `REFERENCE_IMAGES`の中のアドレスを、自分の参照画像のアドレスに置き換えます。複数使う場合は、各アドレスを引用符で囲み、カンマで区切ります。

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. 参照画像に写っているのが1人の人物以外、たとえばペットや物の場合は、`PROMPT_PREFIX`をそれに合わせて変更します。例：`"Keep the cat in the reference image consistent."`
4. Agentを保存します。

最初のテストではデフォルトの参照画像をそのまま使い、Agentが動作してから変更してもかまいません。

キーはAgentの内部に保存されました。Agentを共有したり**Share**でエクスポートしたりする前に、キーを元のプレースホルダーに戻してください。

## ステップ8：Agentをテストする

Agentのカードで**Test**を選びます。テスト画面で次のように操作します。

1. **Test as output**をオンにします。Agentのトリガーはキャラクターの返信だけを見るため、テストの入力も返信として扱う必要があります。
2. タグを含む返信を入力します。例：

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. テストを実行します。

*Activity*の一覧に、実行中の各ツールの状態と、スクリプトの進行状況のメッセージ「Preparing reference images...」と「Generating image with NanoGPT...」が表示されます。テストが成功すると、NanoGPTに実際のリクエストが1回送られて画像1枚分の料金がかかり、両方のツールがエラーなしで完了します。スクリプトがエラーで止まった場合は、*Eval*のステップにエラーメッセージが表示されます。よくあるエラーは[トラブルシューティング](#トラブルシューティング)にまとめています。

テストでは画像はチャットに表示されません。テストに成功したら、実際の会話でAgentを試してください。

## ステップ9：Agentをキャラクターに関連付ける

LaylaのAgentは、キャラクターごとに個別に関連付けます。

1. キャラクターエディターで**詳細**タブに移動します。
2. **エージェント**をタップして**エージェントを選択**を開き、NanoGPT Reference Image Agentを選びます。
3. **保存**をタップします。

内蔵のLaylaキャラクターは有効なAgentをすべて使うため、Laylaの場合は代わりに、*Agent*ミニアプリでAgentのカードのスイッチをオンにします。インポートしたAgentはオフの状態で始まります。

## ステップ10：チャットで画像をリクエストする

チャットを開始し、画像をリクエストします。たとえば「夕暮れのビーチを歩いているあなたの写真を見せて」と送ります。キャラクターがメッセージの最後に画像プロンプトを付けて返信し、Agentが実行され、少しあとに画像がチャットに表示されます。画像の人物は、参照画像の人物になっているはずです。

## 参照画像Agentのコードの仕組み

このセクションでは、Agentの各部分を説明します。ファイルの保存や*Display Image*ツールなど、最初のNanoGPT Agentと共通の部分は、[NanoGPT画像Agentのコードの仕組み](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/#nanogpt画像agentのコードの仕組み)でより詳しく説明しています。

### 1. システムプロンプト

Agentのシステムプロンプトは、Agentがそのキャラクターに関連付けられている間、毎ターン、キャラクターのシステムプロンプトに追加されます。プロンプトがモデルに届く前に、Laylaは`{{user}}`をあなたの名前に置き換えます。

参照画像が仕事の一部を担うため、このプロンプトは最初のNanoGPT Agentのものより短くなっています。

- **「You can create images.」**（画像を作成できる）は、モデルが画像を作れないと答えるのを防ぎます。
- **「When {{user}} asks to see, draw, paint, picture or imagine something」**（{{user}}が何かを見たい、描いてほしい、思い浮かべてほしいと求めたとき）により、画像はリクエストしたときにだけ表示されます。画像1枚ごとに料金がかかるため、キャラクターが自分から画像を送ることはありません。
- **「Describe the scene, setting, pose, clothing, lighting, framing and style」**（シーン、背景、ポーズ、服装、照明、構図、画風を描写する）には、人物の外見が含まれていません。顔は参照画像が提供するため、モデルが描写する必要はありません。別の顔を描写したプロンプトは、参照画像の妨げになることさえあります。
- **「Do not use backticks, dollar signs, backslashes or other tags」**（バッククォート、ドル記号、バックスラッシュ、他のタグを使わない）は、[トリガー](#2-トリガー)で説明するとおり、スクリプトを守ります。
- **「At most one tag per reply」**（タグは1つの返信につき最大1つ）が重要なのは、トリガーが最初のタグしか読まないためです。
- **「If generating an image fails, tell {{user}} and retry at most once.」**（画像の生成に失敗したら{{user}}に伝え、再試行は最大1回にする）スクリプトが失敗すると、Laylaはエラーメッセージをモデルに返し、再試行を提案します。上限がないと、モデルが新しいタグを書き続けることがあり、NanoGPTに届いた試行にはそれぞれ料金がかかる可能性があります。

### 2. トリガー

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

このパターンには、最初のNanoGPT Agentのトリガーとの違いが1つあります。任意のテキストを取り出す`(.*?)`の代わりに、キャプチャグループが``([^`$\\]*?)``になっています。

- `[^…]`は、列挙した文字以外の任意の1文字に一致します。列挙しているのは、バッククォート、ドル記号、バックスラッシュです（正規表現では1つのバックスラッシュがエスケープを始めるため、`\\`と書きます）。
- `*?`はそれをできるだけ少ない回数だけ繰り返すため、最初の終了タグで取り出しが止まります。
- 「これらの文字以外」というグループは改行にも一致するため、最初のAgentが使っていた`s`フラグは不要です。

モデルのプロンプトにこの3つの文字のどれかが含まれていると、トリガーは一致せず、Agentは実行されません。これは意図的なものです。Laylaは取り出したテキストをそのままスクリプトに貼り付け、スクリプトはそれをJavaScriptのテンプレートリテラルの中に置きます。バッククォートがあるとリテラルが途中で終わり、`${`はコードの始まりになります。トリガー自体でこれらの文字を拒否することで、Agentはプロンプトが常にテキストでしかありえないようにしています。バックスラッシュを除外しているのも同様の理由です。プロンプトの末尾にあると、閉じるバッククォートをエスケープしてしまう可能性があります。

グループが取り出したテキストは`{{match$1}}`になり、スクリプトはそれをプロンプトとして使います。

### 3. Evalツール：参照画像をNanoGPTに送る

*Eval*は、Layla内のサンドボックス化されたQuickJS実行環境でJavaScriptを実行します。Webリクエスト用の`fetch`、バイト配列の`toBase64()`、進行状況のメッセージ用の`console`、Laylaの機能を使うための`layla`オブジェクトが用意されています。*Eval*はスクリプトの最後の式の値を返し、それがPromiseの場合は完了を待ちます。

#### スクリプトの構成

最初のNanoGPT Agentは、コードを自分自身を呼び出すasync関数で囲んでいます。このAgentはその代わりに、`mimeFromBase64`、`toReference`、`generate`という名前付きの関数を定義し、最後を次の1行で終えます。

```js
generate();
```

`generate()`はPromiseを返し、その呼び出しがスクリプトの最後の式なので、*Eval*はそれを待ち、その結果であるファイル名をツールの出力として使います。どちらの書き方も同じように動作します。名前付きの関数を使うと、長いスクリプトが読みやすくなります。

#### 先頭の設定

```js
const API_KEY = "YOUR_NANOGPT_API_KEY";
const MODEL = "minimax-h3/image-edit";
const RESOLUTION = "1k";
const OUTPUT_FORMAT = "jpeg"; // jpeg, png or webp
const REFERENCE_IMAGES = [
  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Smiling_in_a_cornfield_%28Unsplash%29.jpg/1280px-Smiling_in_a_cornfield_%28Unsplash%29.jpg",
];
const PROMPT_PREFIX = "Keep the person in the reference image consistent.";
```

変更したくなる可能性のあるものは、すべて2本の破線のコメント行の間にあります。

- `API_KEY`はあなたのNanoGPTのキーです。
- `MODEL`は、NanoGPTのカタログにあるモデルの`id`です。
- `RESOLUTION`はモデルの解像度の1つで、MiniMax H3では`1k`か`2k`です。`2k`は3倍の料金がかかります。
- `OUTPUT_FORMAT`は、JPEG、PNG、WebPのどのファイルを求めるかを指定します。JPEGファイルが最も小さくなります。いずれにせよスクリプトは返ってきたものの形式を判別するため、ファイル名は常に正しくなります。
- `REFERENCE_IMAGES`は、参照画像のアドレスのリストです。
- `PROMPT_PREFIX`は、すべてのプロンプトの前に加える一文です。キャラクターのプロンプトをそのまま送るには`""`に設定します。

#### エンドポイントとプロンプト

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT`は、NanoGPTの現在の画像APIのアドレスです。最初のNanoGPT Agentは、以前からあるOpenAI互換の`images/generations`のアドレスを使っており、こちらも引き続き動作します。NanoGPTの[画像生成ドキュメント](https://docs.nano-gpt.com/api-reference/image-generation)は新しいコードには`/api/v1/images`を推奨しており、このアドレスは`input_references`フィールドで参照画像を受け付けます。

`PROMPT`は、トリガーが取り出したテキストを保持します。コードが実行される前に、Laylaは`{{match$1}}`をそのテキストに置き換えます。`String.raw`はテキストを書かれたとおりに保ち、`.trim()`は先頭と末尾の空白や改行を取り除きます。[トリガー](#2-トリガー)で説明したとおり、トリガーはバッククォート、ドル記号、バックスラッシュを含まないプロンプトにしか一致しないため、この行は常に有効なJavaScriptになります。

#### 画像の形式を判別する

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

どの画像形式も決まったシグネチャーで始まり、そのシグネチャーは常に同じbase64の文字に変換されます。この関数は最初の数文字を読み取り、画像のMIMEタイプを返します。MIMEタイプは、`image/jpeg`のようなファイル形式の標準的な名前です。それ以外の場合は`null`を返します。

スクリプトはこの関数を2回使います。各参照画像が本当にPNG、JPEG、WebPの画像であるかを確認するためと、生成されたファイルに名前を付けるためです。

#### 各参照画像を準備する

```js
async function toReference(url) {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "LaylaNanoGPTImageAgent/1.0 (https://www.layla-network.ai)",
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const b64 = (await response.bytes()).toBase64();
    const mime = mimeFromBase64(b64);
    if (!mime) throw new Error("not a PNG, JPEG or WebP image");
    return `data:${mime};base64,${b64}`;
  } catch (error) {
    console.log(
      `Reference download failed (${error.message}); sending the URL instead.`,
    );
    return url;
  }
}
```

NanoGPTは参照画像を2つの形式で受け付けます。NanoGPTが自分でダウンロードするHTTPSのアドレスと、画像そのものを`data:image/jpeg;base64,…`という形式のテキストとして含むデータURLです。この関数は、まずデータURLを作ろうとします。

1. `fetch`が画像をスマートフォン上でダウンロードします。`User-Agent`ヘッダーはAgentの名前を示します。Wikimediaなど一部のホスティングサービスは、説明的なUser-Agentを送らないリクエストを遅くしたり拒否したりします。
2. ダウンロードがHTTPエラーで失敗した場合、関数はそこで試すのをやめます。
3. `.bytes()`が画像を生のバイト列として読み取り、`.toBase64()`がそれをbase64テキストに変換します。
4. `mimeFromBase64`が形式を確認します。Webページや、HEICなどの対応していない形式は、料金がかかる前にここで検出されます。
5. 関数はデータURLを返します。

いずれかのステップが失敗すると、`catch`ブロックがメッセージを記録し、代わりに元のアドレスを返すため、NanoGPTがダウンロードを試みられます。参照画像が失われるのは、スマートフォンでもNanoGPTでも取得できない場合だけで、その場合はNanoGPTのエラーメッセージにそう表示されます。

先にスマートフォンでダウンロードすることで、参照画像は、ホスティングサービスがNanoGPTのサーバーからの取得を許可しているかどうかに左右されなくなります。その代わり、画像1枚ごとに、参照画像1枚につき数秒の時間と多少のモバイルデータがかかります。

#### 入力を確認する

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

タグが空だった場合、キーが設定されていない場合、参照画像のリストが空かモデルの上限より長い場合、スクリプトは分かりやすいメッセージとともに早い段階で止まります。これらのリクエストはどれも成功しないため、送る意味がありません。

*Eval*のスクリプトがエラーを投げると、Agentは停止し、*Display Image*は実行されません。Laylaはエラーを言語モデルに返します。そのため、システムプロンプトでは、キャラクターにそれを伝えることと、再試行を最大1回にすることを求めています。

#### 参照画像を集める

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

このループは、参照画像を列挙した順に1枚ずつ準備します。`console.log`の行は、Laylaに進行状況のメッセージとして表示されます。言語モデルには渡されません。

#### リクエストを送信する

```js
const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: MODEL,
    prompt: PROMPT_PREFIX ? `${PROMPT_PREFIX} ${PROMPT}` : PROMPT,
    input_references: references,
    resolution: RESOLUTION,
    output_format: OUTPUT_FORMAT,
    response_format: "b64_json",
    n: 1,
  }),
});
const text = await response.text();
```

リクエストは、キーを`Authorization`ヘッダーのBearerトークンとして送り、JSONの本文を付けます。

- `prompt`は、接頭辞のあとにキャラクターのプロンプトを続けたものです。たとえば「Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe…」のようになります。`PROMPT_PREFIX`が空の場合は、キャラクターのプロンプトだけが送られます。
- `input_references`は、ループが準備したデータURLとアドレスのリストです。このフィールドがあることで、参照画像を使うリクエストになります。これがなければ、通常のテキストから画像を生成するリクエストになります。
- `resolution`と`output_format`は設定から取られます。
- `response_format: "b64_json"`は、画像へのリンクではなく、画像そのものをbase64テキストとして送るようNanoGPTに求めます。
- `n: 1`は画像を1枚求めます。

スクリプトは応答をまずテキストとして読み取ります。問題が起きたときに、それをエラーメッセージに含められるようにするためです。

#### レスポンスを確認して画像を見つける

```js
if (!response.ok) {
  throw new Error(
    `NanoGPT returned HTTP ${response.status}: ${text.slice(0, 500)}`,
  );
}

let item;
try {
  item = (JSON.parse(text).data || [])[0];
} catch (error) {
  throw new Error(`NanoGPT returned invalid JSON: ${text.slice(0, 500)}`);
}
if (!item) throw new Error(`NanoGPT returned no image: ${text.slice(0, 500)}`);
```

HTTPステータスが200番台でない場合、スクリプトは停止し、ステータスコードと、問題を説明しているNanoGPTの応答の先頭500文字を表示します。それ以外の場合は応答を解析し、`data`リストの最初のエントリーを取り出します。`try`ブロックにより、エラーページなどJSONではない応答は、クラッシュではなく分かりやすいメッセージになります。

#### 画像をbase64で取得して保存する

```js
let base64;
if (item.b64_json) {
  base64 = item.b64_json.replace(/^data:[^,]*,/, "");
} else if (item.url) {
  const download = await fetch(item.url);
  if (!download.ok)
    throw new Error(`Image download failed with HTTP ${download.status}.`);
  base64 = (await download.bytes()).toBase64();
} else {
  throw new Error(`NanoGPT response had no image data: ${text.slice(0, 500)}`);
}

const mime = mimeFromBase64(base64) || "image/png";
const ext = mime === "image/jpeg" ? "jpg" : mime.slice("image/".length);
const filename = `nanogpt_${Date.now()}.${ext}`;
await layla.utils.saveFile(filename, base64);
return filename;
```

この部分は、最初のNanoGPT Agentと同じように動作します。

- 応答に`b64_json`が含まれている場合、スクリプトは`data:…;base64,`という接頭辞があれば取り除き、base64テキストを残します。代わりに`url`が含まれている場合は、画像をダウンロードしてbase64に変換します。
- `mimeFromBase64`が形式を判断し、そこから拡張子`jpg`、`png`、`webp`が決まります。`Date.now()`により、画像ごとに固有のファイル名が付きます。
- `layla.utils.saveFile`はbase64テキストをデコードし、キャラクターのワークスペースにファイルを書き込みます。ワークスペースは、チャットしているキャラクターに属するプライベートなフォルダーです。
- スクリプトはファイル名を返し、それが*Eval*ツールの出力になります。

### 4. Display Imageツール

*Display Image*は`{{input}}`を通じてファイル名を受け取り、キャラクターのワークスペースでそのファイルを探し、Laylaのチャット画像の保存場所にコピーして、キャラクターの返信に添付します。テキストは返さないため、画像が表示されるとAgentは終了します。

## Agentをカスタマイズする

- **複数の参照画像を使う。** `REFERENCE_IMAGES`にアドレスを最大9つまで追加します。たいていは、写真1枚よりも、同じ人物を別の角度から写した写真のほうが効果があります。
- **場所や服装を加える。** 参照画像は人物でなくてもかまいません。部屋や服の写真を加え、`PROMPT_PREFIX`でそれぞれが何かを説明します。例：「Keep the person in the first reference image consistent. The second reference image shows their apartment.」（1枚目の参照画像の人物を一貫させる。2枚目の参照画像はその人の部屋を示している。）
- **スマートフォンの画面に合う縦長の画像にする。** MiniMax H3は`aspect_ratio`フィールドを受け付けます。縦長の画像にするには、`JSON.stringify`の中のオブジェクトに`aspect_ratio: "9:16",`を追加します。これがない場合、NanoGPTはモデルのデフォルトを使います。
- **より鮮明な画像にする。** `RESOLUTION`を`"2k"`に設定します。画像1枚の料金は$0.03ではなく$0.09になります。
- **別のモデルを使う。** `MODEL`を参照画像を受け付ける別のモデルに、`RESOLUTION`をカタログにあるそのモデルの`supported_parameters`の値に変更します。`1024x1024`のようなサイズ名を使うモデルや、受け付ける参照画像が9枚より少ないモデルもあるため、両方を確認してください。新しいモデルが受け付ける参照画像が少ない場合は、参照画像のチェックにある`9`もそれに合わせて変更します。
- **キャラクターごとに別の参照画像を使う。** 参照画像はAgentの一部なので、Agentを使うすべてのキャラクターが同じ顔になります。2人目のキャラクターには、Agentを複製してコピーに独自の参照画像を設定し、それぞれのコピーを対応するキャラクターに関連付けます。
- **メッセージごとに画像を生成する。** [画像生成付きAIロールプレイ](/ja/creating-an-image-generation-agent/)のように、すべての返信の最後に現在のシーンの画像プロンプトを付けるようシステムプロンプトを変更します。AIロールプレイに向いていますが、すべての返信に画像1枚分の料金がかかります。

画像Agentはどれも同じタグに反応するため、1つのキャラクターに関連付ける画像Agentは一度に1つだけにしてください。

## トラブルシューティング

### 画像が2枚届いたのはなぜですか？

Layla内蔵の画像生成がまだ有効になっているか、`<stable_diffusion_prompt>`に反応する別のAgentがキャラクターに関連付けられています。推論設定とキャラクター自身の画像生成設定で*No Image Generation*を選び、他の画像Agentをキャラクターから外してください。

### Agentに「Set API_KEY in the NanoGPT Reference Image agent.」と表示されます

キーのプレースホルダーがコードに残っています。Agentを開いて*Eval*のコードを編集し、`YOUR_NANOGPT_API_KEY`を自分のキーに置き換えてください。

### キャラクターがタグを書かない

キャラクターの**エージェント**一覧でAgentが選択されていること、内蔵のLaylaキャラクターの場合はAgentのスイッチがオンになっていることを確認してください。そうでないと、システムプロンプトがチャットに追加されず、キャラクターは画像を送れることを知りません。

### キャラクターがタグを書いても何も起こらない

タグの中のプロンプトに、バッククォート、ドル記号、バックスラッシュがないか確認してください。[トリガー](#2-トリガー)で説明したとおり、トリガーはこれらを含むプロンプトを無視します。もう一度画像を頼むか、これらの文字を使わないようキャラクターに伝えてください。プロンプトに問題がなさそうな場合は、キャラクターの返信をそのまま使ってAgentの**Test**を実行し、どのステップで失敗しているかを確認してください。

### Activityの一覧に「Reference download failed」と表示されます

スマートフォンが参照画像のどれかをダウンロードできなかったため、スクリプトは代わりにそのアドレスをNanoGPTに渡しました。括弧の中のメッセージが理由を示しています。

- **`HTTP 403`や`HTTP 404`などのHTTPステータス。** アドレスが間違っているか、画像が削除されているか、ホスティングサービスがダウンロードを拒否しています。ブラウザーでアドレスを開いて確認してください。
- **「not a PNG, JPEG or WebP image」。** アドレスがWebページか、別の形式の画像につながっています。PNG、JPEG、WebPファイルへの直接リンクを使ってください。

NanoGPTが画像をダウンロードできれば、画像はそれでも生成されます。NanoGPTもダウンロードできない場合は、NanoGPTからのエラーでリクエストが失敗します。

### NanoGPTのリクエストが失敗するのはなぜですか？

NanoGPTがリクエストを拒否すると、Agentは「NanoGPT returned HTTP」で始まるエラーで停止し、その後にステータスコードとNanoGPTの説明が続きます。よくある原因は、キーの誤りや削除、残高不足、大きすぎるか対応していない形式の参照画像、モデルが受け付けない解像度や参照画像の枚数です。

### 画像の人物が参照画像に似ていない

よりはっきりした参照画像を使ってください。1人だけが写り、顔が明るく照らされ、サングラスや濃い影がないものが適しています。別の角度からの写真を2枚目として加えると、たいてい効果があります。キャラクターのプロンプトも確認してください。髪の色が違うなど、参照画像と異なる顔を描写していると、モデルがプロンプトのほうに従うことがあります。

### 画像が拒否された、または空で返ってきた

MiniMax H3 Image Editは成人向けコンテンツを許可しておらず、MiniMaxはプロンプトと参照画像に独自のコンテンツポリシーを適用しています。スクリプトはNanoGPTが送ってきた応答を報告するため、テスト画面に理由が表示されます。

## よくある質問

### AIが描くどの画像でも同じキャラクターにするには？

画像モデルに、すべてのプロンプトと一緒にキャラクターの参照写真を渡します。このAgentはそれを自動で行います。参照画像をコードの中で一度設定すれば、キャラクターが送るすべての画像がそれをもとに生成されるため、シーンが変わっても顔は同じままです。

### 料金はいくらですか？

執筆時点で、NanoGPTのMiniMax H3 Image Editは、参照画像1枚を含めて、画像1枚あたり`1k`で$0.03、`2k`で$0.09です。参照画像を1枚追加するごとに、画像1枚あたり$0.005が加わります。NanoGPTの残高で支出を確認できます。

### 参照画像は何枚使えますか？

MiniMax H3 Image Editは1枚から9枚を受け付けます。NanoGPTの他のモデルにはそれぞれ独自の上限があり、モデルカタログに記載されています。

### スマートフォンの写真を参照画像に使えますか？

Agentでは、各参照画像がHTTPSのWebアドレスにある必要があります。ファイルへの直接リンクを取得できる画像ホスティングサービスに写真をアップロードし、そのリンクを`REFERENCE_IMAGES`に貼り付けてください。写真がPNG、JPEG、WebPであることを確認してください。

### 実在の人物の写真を使えますか？

自分自身の写真、同意を得た人の写真、または再利用が許可された画像だけを使ってください。送信するすべての参照画像に、NanoGPTとMiniMaxの利用規約が適用されます。

### 最初のNanoGPT画像Agentと一緒に使えますか？

この2つは同じタグに反応する別々のAgentなので、1つのキャラクターに関連付けるのは一度にどちらか1つだけにしてください。どちらも同じNanoGPT APIキーを使えます。[最初のNanoGPT Agent](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/)はテキストだけから画像を生成し、より安いモデルを使えます。このAgentは人物の一貫性を保ちます。

### 参照画像はプライベートですか？

参照画像と画像プロンプトは、画像を作るたびにNanoGPTとMiniMaxに送信されます。NanoGPTの[プライバシーポリシー](https://nano-gpt.com/legal/privacy-policy)には、リクエストの取り扱いが記載されています。また、モデルを運用する企業が、それぞれのポリシーに基づいてデータを保持する場合があります。ローカルモデルでチャットしている場合、会話のそれ以外の部分は端末内に残ります。

### Pythonインタープリターミニアプリは必要ですか？

いいえ。このAgentは*Eval*ツールを使い、Layla自体の中でJavaScriptを実行します。

### インターネット接続なしでこのAgentを使えますか？

いいえ。Agentは参照画像をダウンロードし、NanoGPTのサーバーを呼び出します。画像生成をすべてスマートフォン上で行うには、[Laylaで画像生成を有効にする方法](/ja/how-to-enable-image-generation-in-layla/)で説明しているローカルモデルのいずれかを使ってください。

## まとめ

参照画像Agentは、Laylaのどの画像生成Agentとも同じ4つの要素を使います。タグ付きの画像プロンプトを求めるシステムプロンプト、それを捉える正規表現トリガー、プロンプトを画像に変えるスクリプト、そしてそれを表示する*Display Image*です。このAgentが加えるのは、参照画像の短いリストと、それを送るリクエストのフィールドだけです。これだけで、MiniMax H3 Image Editは、キャラクターが送るどの画像でも同じ人物を保てます。

完全にプライベートでオフラインのチャットと画像生成には、引き続きLaylaのローカルモデルが適しています。このAgentは、画像を端末内に留めることよりも顔の一貫性を重視し、接続と画像1枚ごとの費用を受け入れられる場合の選択肢です。

## Agentをダウンロードする

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agentファイル</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Agentミニアプリの<em>Import</em>ボタンでインポートし、APIキーと参照画像を追加してから、キャラクターに関連付けてください。</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>ダウンロード</a>
</div>
