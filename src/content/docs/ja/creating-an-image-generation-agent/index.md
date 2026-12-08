---
title: "画像生成付きAIロールプレイ：Laylaですべてのシーンを画像にする"
description: AIキャラクターがメッセージのたびにシーンの画像を送るようにします。LaylaのAgentが各返信にStable Diffusionプロンプトを加え、Androidでオフラインで画像を生成します。
category: Image generation
order: 30
keywords:
  - 画像生成付きAIロールプレイ
  - 画像を生成するAIチャット
  - メッセージごとに画像 AIチャット
  - 画像を送れるAIチャットボット
  - チャット 自動画像生成
  - AIコンパニオン 画像
  - AIキャラクター画像ジェネレーター
  - オフラインAIロールプレイ 画像
  - Android オフラインAI画像生成
  - Stable Diffusionプロンプト
  - stable_diffusion_promptタグ
  - SillyTavern 画像生成 代替
  - GBNF文法
  - llama.cpp 文法
  - Structure Outputツール
  - Layla画像生成Agent
  - Layla Agents
lastUpdated: 2026-12-08
translationKey: creating-an-image-generation-agent
ai_translated: true
---

**画像生成Agentは、AIキャラクターのすべての返信の最後に、現在のシーンを描写する短いStable Diffusionプロンプトを付けさせ、Laylaがそのプロンプトからメッセージの下に画像を生成します。** このガイドでは、Android向けAIチャットアプリのLaylaでこのAgentを作ります。ロールプレイやコンパニオンとのチャットで、その時々の場面の画像が一緒に届くようになります。

Agent自身は何も描きません。すべての返信が決まった形式の画像プロンプトで終わるようにするだけで、残りはLaylaの画像生成が行います。ローカルのチャットモデルと画像モデルをスマートフォンで使えば、会話もすべての画像も端末内に留まり、インターネット接続は必要ありません。

この記事の前半では、Agentを1ステップずつ設定します。後半では、各返信の形を決める文法、対応するチャットモデル、そして毎ターン画像を生成できるだけの速さを保つ方法を説明します。自分で作らない場合は、完成したファイルをダウンロードしてインポートすることもできます。

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agentファイル</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">別途、画像生成モデルと、この記事で説明するキャラクターへの指示が必要です。</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>ダウンロード</a>
</div>

チャットでのAgentの動作は次のとおりです。キャラクターの返信が山道を描写し、その下の画像に同じシーンが表示されています。

![滝のある山の風景の生成画像を表示したチャット。](./image-agent-in-action.jpg)

## メッセージごとに画像を生成する理由

- **物語に絵が付く。** AIロールプレイでは、返信のたびにシーンが新しい場所へ進みます。すべてのシーンに画像があると、チャットは文字の壁ではなく、挿絵入りの物語のように読めます。
- **画像が会話に沿う。** キャラクターは直前の出来事をもとに画像プロンプトを書くため、画像はそれが属する返信と一致します。自分から頼んだり、シーンを自分で描写したりする必要はありません。
- **完全にオフラインで動作できる。** ローカルのチャットモデルと端末上の画像モデルを組み合わせれば、メッセージも画像もスマートフォンの外に出ません。端末上で生成した画像には、1枚ごとの料金はかかりません。
- **Laylaが対応するどの画像モデルでも動作する。** Agentが作るのはプロンプトだけなので、[LaylaでオフラインAI画像生成を有効にする方法](/ja/how-to-enable-image-generation-in-layla/)にあるStable Diffusion、SDXL、FLUXなどのモデルや、Layla Cloudのモデルを使えます。
- **小さい。** Agentにはトリガーとツールが1つずつあるだけで、保守するコードはありません。

## 画像生成Agentの仕組み

メッセージごとに、3つの部分が連携して動作します。

```text
メッセージを送る
  -> Agentのトリガーが一致する
  -> Structure Outputツールがキャラクターの返信に文法を設定する
  -> キャラクターが<stable_diffusion_prompt>タグで終わる返信をする
  -> Laylaの画像生成がタグを画像に変える
```

1. **キャラクターの*シナリオ*にある指示**が、各メッセージの最後に`<stable_diffusion_prompt></stable_diffusion_prompt>`タグで囲んだシーンの描写を書くよう言語モデルに伝えます。これがプロンプトの内容を決めます。
2. **Agent**は、あなたが送るすべてのメッセージで実行されます。唯一のツールである*Structure Output*が、キャラクターの次の返信に文法を付けます。文法は、返信を指示が求める形、つまり1段落のテキスト、空行、タグの順に強制します。これにより、タグは常に存在し、常に正しい形になります。
3. **Laylaに内蔵された画像生成**は、すべての返信で`<stable_diffusion_prompt>`タグを探します。タグが見つかると、キャラクターの画像モデルで画像を生成し、メッセージに添付します。

指示と文法は互いを補います。指示はタスクを言葉で説明し、どのモデルもそれを理解できます。文法は形式を強制しますが、[文法が機能するチャットモデル](#文法が機能するチャットモデル)で説明するとおり、文法に対応したモデルでしか働きません。

## 必要なもの

- *Agent*ミニアプリ。Agentを使ったことがない場合は、先に[LaylaでAgent、Function、Tool Callingを有効にする方法](/ja/how-to-enable-agents-functions-and-tool-calling-in-layla/)をお読みください。
- 画像生成モデル。Local Dreamミニアプリでダウンロードしたもの、またはLayla Cloudのもの。
- 編集できるカスタムキャラクター。キャラクターエディターについては、[LaylaでカスタムAIキャラクターを作成する方法](/ja/how-do-i-create-custom-characters/)で説明しています。
- 文法が強制されるように、できればローカルのGGUFチャットモデル。

## ステップ1：画像生成モデルを選ぶ

Laylaがタグから画像を生成するのは、キャラクターに画像生成モデルが設定されている場合だけです。

1. キャラクターエディターを開き、**詳細**タブに移動します。
2. **出力**の下にある**画像生成**をタップし、**モデルを選択**の一覧からモデルを選びます。
3. **保存**をタップします。

独自の画像モデルがないキャラクターは、**設定** → **推論設定** → **画像生成**のデフォルトを使います。どちらの場合も、モデルをLocal Dreamで先にダウンロードしておくか、クラウドモデルならLayla Cloudにサインインしておく必要があります。この画面の各オプションは、[キャラクターごとに画像生成を設定する](/ja/how-to-enable-image-generation-in-layla/#キャラクターごとに画像生成を設定する)で説明しています。

対応するSnapdragonチップを搭載したスマートフォンでは、NPUモデルを選んでください。メッセージごとに画像を生成するということは、1ターンごとに画像1枚を作るということで、NPUモデルはたいていCPUよりはるかに高速です。ここで速度が普段より重要になる理由は、[画像生成を速く保つ](#画像生成を速く保つ)で説明します。

## ステップ2：新しいAgentを作成する

*Agent*ミニアプリを開きます。新しいAgentを始めるいちばん早い方法は、既存のAgentをコピーして中身を入れ替えることです。

1. いずれかのAgentのカードで**さらに表示**を選び、次に**複製**を選びます。
2. コピーで**編集**を選びます。*エージェントを編集*画面が開き、Agentの詳細、トリガー、ツールの流れが表示されます。
3. コピーにある既存のトリガーをそれぞれのゴミ箱アイコンで削除し、各ツールを**ツールを削除**で削除して、空のAgentから始めます。
4. **名前**に`Generate image for each scene`などを入力し、自分用のメモとして**説明**を入力します。**システムプロンプト**は空のままにします。

作成手順を省きたい場合は、この記事のAgentファイルをダウンロードし、代わりに*Agent*ミニアプリ上部の**インポート**ボタンを使ってください。そのあとは[ステップ5](#ステップ5キャラクターに画像プロンプトの指示を追加する)に進みます。インポートしたAgentはオフの状態で始まるため、カードのスイッチをオンにしてください。

## ステップ3：トリガーを追加する

*Triggers*でトリガーを追加し、トリガーの種類の一覧から**正規表現**を選びます。次のように設定します。

- **正規表現**：半角のピリオド1つ。

  ```text
  .
  ```

- **エージェント出力に一致**：オフのままにします。これにより、トリガーはあなたのメッセージを確認するため、Agentはキャラクターが返信する前に実行されます。文法はこの時点で設定されている必要があります。
- **グループ**：トリガーが1つだけなら、グループの設定は結果に影響しません。Agentファイルでは*OR*を使っています。

正規表現では、`.`は任意の1文字に一致します。1文字以上を含むメッセージはすべてこれに一致するため、Agentはあなたが送るすべてのメッセージで実行されます。

## ステップ4：Structure Outputツールを追加する

*ツールフロー*で**ツールを追加**を選び、**Structure Output**を選びます。*入力モード*は**固定入力**のままにし、`grammar`欄に次の内容を貼り付けます。

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

バックスラッシュも含めて、表示されているとおりに入力してください。`\n`は文法で改行を表す書き方なので、2文字のまま残す必要があります。各部分の意味は、[文法が各返信の形を決める仕組み](#文法が各返信の形を決める仕組み)で説明します。

*固定入力*は、文法が書かれたとおりに使われることを意味します。もう1つのモード*AIが決定*では、ツールの入力を言語モデル自身に書かせますが、このAgentにはそれは必要ありません。

**変更を保存**を選びます。Agentの一覧に戻ったら、Agentのカードのスイッチがオンになっていることを確認してください。

## ステップ5：キャラクターに画像プロンプトの指示を追加する

キャラクターエディターでキャラクターを開きます。**Core Info**タブの**シナリオ**セクションに、次の文を追加します。各メッセージの最後に、シーンの描写をキーワードで書いてタグで囲むよう求める指示です。

```text
At the end of each message, write a description of the scene using keywords enclosed in <stable_diffusion_prompt></stable_diffusion_prompt> tags
```

![stable_diffusion_promptタグ内にシーンを描写する指示が入った、キャラクター作成画面のシナリオセクション。](./character-scenario-instructions.jpg)

プロンプトが描写する内容は変更できます。風景ではなくキャラクターの画像がほしい場合は、キャラクターの外見も描写するよう求めます。例：

```text
At the end of each message, describe what you look like right now, your pose, your clothing and your surroundings, using comma-separated keywords enclosed in <stable_diffusion_prompt></stable_diffusion_prompt> tags
```

カンマ区切りのキーワードは、Stable Diffusion 1.5やSDXLのモデルに適しています。FLUXやZ-Imageなどの新しいモデルは完全な文のほうによく従うため、それらのモデルでは代わりに「a short description in plain sentences」（平易な文による短い描写）を求めることができます。

## ステップ6：Agentをキャラクターに関連付ける

LaylaのAgentは、キャラクターごとに個別に関連付けます。

1. キャラクターエディターで**詳細**タブに移動します。
2. **エージェント**をタップして**エージェントを選択**を開き、画像生成Agentを選びます。
3. **保存**をタップします。

内蔵のLaylaキャラクターは有効なAgentをすべて使うため、Laylaの場合はAgentのカードのスイッチをオンにするだけで十分です。

## ステップ7：チャットする

キャラクターとのチャットを開始し、メッセージを送ります。返信はいつもどおり届き、返信が完了するとLaylaが画像を生成してメッセージの下に添付します。以降に送るすべてのメッセージでも同じことが起こります。

## 文法が各返信の形を決める仕組み

文法とは、言語モデルが書ける内容を制限する規則の集まりです。Laylaはllama.cppの[GBNF形式](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)を使います。文法が有効な間、モデルは規則に照らして返信が有効なままになる語しか選べないため、返信は常に文法が記述する形になります。

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root`は返信全体です。返信は、`fragment`、空行と開始タグ、もう1つの`fragment`、終了タグの順でなければなりません。引用符で囲んだテキストは、書かれたとおりに出現する必要があります。
- `fragment`は、改行ではない1文字以上の文字です。`[^\r\n]`は「キャリッジリターンとラインフィード以外の任意の1文字」を、`+`は「1回以上」を意味します。
- `root`が終了タグで終わるため、返信もそこで終わります。モデルは画像プロンプトのあとに何も追加できません。

結果として、返信は1段落のあとにタグが続く形になります。例：

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

文法が決めるのは形式であり、内容ではありません。タグの中に入る内容は、キャラクターの*シナリオ*にある指示から来ます。そのため、両方が必要です。

`fragment`の副作用として、返信自体に改行を含めることができないため、すべての返信が1段落になります。複数の段落を許可する文法は、[Agentをカスタマイズする](#agentをカスタマイズする)にあります。

## 文法が機能するチャットモデル

Laylaが文法を強制するのは、llama.cppで動作するローカルのGGUFモデルだけです。その場合でも、ツールを含むリクエストでは文法が外されます。これは、モデルがツールとして呼び出せるAgentもキャラクターに関連付けられている場合に起こります。

| チャットモデル                                      | 文法の強制 | 結果                                                     |
| --------------------------------------------------- | ---------- | -------------------------------------------------------- |
| ローカルのGGUFモデル                                | あり       | すべての返信がタグで終わる。                             |
| ローカルのGGUFモデル（Tool Calling対応のAgentあり） | なし       | モデルは*シナリオ*の指示に従い、たいていタグを追加する。 |
| Layla Cloud、オンラインAPI、またはLiteRT-LMモデル   | なし       | モデルは*シナリオ*の指示に従い、たいていタグを追加する。 |

文法がなくても、指示で求めているため、性能の高いモデルのほとんどはタグを追加します。ただし、小さなモデルはときどき忘れることがあります。返信にタグがない場合、Laylaはそのメッセージの画像を生成しません。

## 画像生成を速く保つ

Laylaは画像を生成する間、画像モデル用のメモリを空けるためにチャットモデルをアンロードし、次にメッセージを送ったときに再び読み込みます。すべての返信のあとに画像を生成する場合は、毎ターン両方が起こるため、メッセージ間の時間は、画像の生成時間にチャットモデルの読み込み時間を足したものになります。

- **NPUを使う。** 対応するSnapdragonチップを搭載したスマートフォンでは、NPUの画像モデルはたいてい1枚あたり数秒で済み、同じモデルをCPUで動かすよりはるかに短時間です。
- **小さめのチャットモデルを使う。** 小さいGGUFモデルほど、各画像のあとに速く読み込まれます。
- **ステップ数を減らすか、サイズを小さくする。** トレードオフについては、[LaylaでオフラインAI画像生成を有効にする方法](/ja/how-to-enable-image-generation-in-layla/#生成設定プロンプトステップ数cfgシード)の画像生成設定で説明しています。
- **Layla Cloudを使う。** クラウドの画像モデルなら、処理をスマートフォンから外せます。画像1枚ごとにプランの月間枠が消費され、メッセージごとに画像を生成すると早く使い切ります。

## Agentをカスタマイズする

- **複数の段落を許可する。** 文法を次のものに置き換えます。返信には改行を含められますが、`<`の文字は含められず、画像プロンプトは1行に収める必要があります。

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **キャラクターの外見を一貫させる。** 言語モデルは毎回プロンプトを一から書くため、画像ごとにキャラクターの見た目が変わることがあります。*シナリオ*の指示でキャラクターの変わらない特徴を記述してください。例：「always begin the prompt with: a woman in her late twenties, short red hair, green eyes, freckles」（プロンプトは常に「20代後半の女性、赤いショートヘア、緑の瞳、そばかす」で始める）。**詳細**タブで**キャラクターのプロフィール画像をもとに画像を生成**をオンにすることもできます。image-to-imageに対応したモデルでは、すべての画像がプロフィール画像から生成されます。
- **画風を固定する。** 「watercolor illustration」（水彩イラスト）や「35mm film photograph, natural light」（35mmフィルム写真、自然光）などの画風を指示に加えると、すべての画像の雰囲気がそろいます。
- **指示をAgentに持たせる。** キャラクターの*シナリオ*の代わりに、Agentの**システムプロンプト**に指示を入れることもできます。そうすると、Agentを関連付けたすべてのキャラクターに指示が追加されるため、一度書くだけで済みます。
- **一部のメッセージだけにする。** 頼んだときだけ画像を得るには、`.`のトリガーを、自分が使う言葉に一致する正規表現、たとえば`/picture|photo|show me/i`に置き換えます。そうすると、文法はそれらのメッセージにだけ適用されます。「At the end of each message」の指示も削除してください。削除しないと、キャラクターはすべての返信にタグを追加し続けます。
- **代わりにクラウドの画像Agentを使う。** [NanoGPT](/ja/how-to-create-a-nanogpt-image-generation-agent-in-layla/)、[OpenRouter](/ja/how-to-use-the-openrouter-image-generation-agent/)、[Nano Banana](/ja/how-to-use-the-google-nano-banana-image-generation-agent/)のAgentは同じ`<stable_diffusion_prompt>`タグを読み取り、オンラインの画像サービスに送ります。そのいずれかをこのAgentと一緒に関連付け、画像が2枚届かないように画像モデルを**画像生成なし**に設定してください。その場合、各画像はそのサービスの残高から支払われます。

## トラブルシューティング

### キャラクターは返信するが画像が表示されない

キャラクターに画像生成モデルが設定されているか、または推論設定でデフォルトが設定されているか、そしてそのモデルがLocal Dreamでダウンロード済みかを確認してください。Layla Cloudのモデルの場合は、サインインしているかを確認してください。返信に`<stable_diffusion_prompt>`タグがまったくない場合は、次の項目をご覧ください。

### 返信に画像プロンプトのタグがない

Agentが実行されなかったか、文法が強制されなかったかのどちらかです。Agentのスイッチがオンになっているか、キャラクターの**エージェント**の一覧で選択されているかを確認してください。クラウドモデル、LiteRT-LMモデル、またはTool Calling対応のAgentを関連付けたローカルモデルでチャットしている場合、文法は適用されないため、タグが付くかどうかは指示だけにかかっています。指示をより目立たせるか、Agentの**システムプロンプト**に移してください。

### すべての返信が1段落になる

これは改行を許可しない`fragment ::= [^\r\n]+`の効果です。[Agentをカスタマイズする](#agentをカスタマイズする)にある複数段落用の文法を使ってください。

### メッセージごとに画像が2枚届く

NanoGPTやOpenRouterのAgentなど、`<stable_diffusion_prompt>`に反応する別のAgentがキャラクターに関連付けられており、同時にLayla自身の画像生成も有効になっています。どちらか一方だけにしてください。

### 返信を待つ時間が長い

Laylaは画像を生成するたびにチャットモデルを再読み込みします。[画像生成を速く保つ](#画像生成を速く保つ)をご覧ください。

## よくある質問

### AIキャラクターがメッセージごとに画像を送るようにするには？

キャラクターに画像生成モデルを設定し、各メッセージの最後に`<stable_diffusion_prompt>`タグでシーンの描写を書くよう求める指示を*シナリオ*に追加して、このAgentを関連付けます。Agentがすべての返信をタグで終わらせ、Laylaがそこから画像を生成します。

### 画像生成付きAIロールプレイはオフラインで動作しますか？

はい。ローカルのGGUFチャットモデルと、Local Dreamでダウンロードした画像モデルを使えば、返信も画像もインターネット接続なしでスマートフォン上で生成されます。

### Layla CloudやオンラインAPIのモデルでも動作しますか？

はい。ただし、それらのモデルでは文法が強制されないため、タグが付くかどうかはモデルが*シナリオ*の指示に従うかどうかにかかっています。性能の高いモデルのほとんどは従います。

### 料金はかかりますか？

スマートフォン上で生成した画像には、1枚ごとの料金はかかりません。Layla Cloudの画像モデルはプランの月間枠を消費し、メッセージ1件につき画像1枚分を使います。

### 数メッセージごとに1枚だけ画像を得られますか？

回数で指定することはできません。[Agentをカスタマイズする](#agentをカスタマイズする)で説明しているように、メッセージに特定の言葉が含まれるときだけAgentが実行されるよう、トリガーを変更できます。キャラクターの**ランダムに画像を送信**オプションを使えば、このAgentなしでときどき画像を得ることもできます。

### SillyTavernの画像生成と同じようなものですか？

似た役割を果たします。SillyTavernのImage Generation拡張機能は、言語モデルに画像プロンプトを求め、それを画像生成のバックエンドに送ります。Laylaでは、キャラクターが返信の一部としてプロンプトを書き、画像はスマートフォン上またはLayla Cloudで生成されます。別にサーバーを動かす必要はありません。

### どの画像モデルを使えばよいですか？

メッセージごとに画像を生成する場合、最も重要なのは速度です。スマートフォンが対応するSnapdragon NPUを搭載している場合は、NPUモデルを使ってください。それ以外の場合は、SD 1.5モデルがダウンロードサイズが最も小さく、最近のスマートフォンのほとんどで動作します。各モデルの比較は[対応モデル](/ja/how-to-enable-image-generation-in-layla/#対応モデルstable-diffusionsdxlfluxz-imageなど)にあります。

### 文法を他の形式にも使えますか？

はい。*Structure Output*は任意のGBNF文法を受け付けるため、同じ方法で他の形式を強制できます。たとえば、[ロールプレイAgentを作成する方法](/ja/how-to-create-a-roleplay-agent/)にある、行動とセリフの形式です。

## まとめ

画像生成Agentは、トリガー1つと文法1つでできています。キャラクターの*シナリオ*にある指示がシーンの描写を求め、文法がすべての返信をその描写の入った`<stable_diffusion_prompt>`タグで終わらせ、Laylaの画像生成がそれを画像に変えます。ローカルのチャットモデルと端末上の画像モデルを使えば、すべてのシーンの画像が付いたAIロールプレイを、Androidスマートフォンの中だけで実現できます。

## Agentをダウンロードする

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agentファイル</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Agentミニアプリの<em>インポート</em>ボタンでインポートし、キャラクターに関連付けてください。</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>ダウンロード</a>
</div>
