---
title: "안드로이드 AI 캐릭터 애니메이션 배경: Layla 미니 앱으로 직접 만들기"
description: AI 컴패니언의 기분과 목소리에 반응하는 애니메이션 배경을 만들어 보세요. 안드로이드에서 오프라인으로 실행되는 Layla 미니 앱으로 만듭니다.
category: Layla SDK
order: 25
keywords:
  - AI 캐릭터 애니메이션 배경
  - 움직이는 AI 컴패니언
  - 안드로이드 오프라인 AI 컴패니언
  - Live2D 대안
  - Layla 미니 앱 배경
  - Layla SDK 컨텍스트 이벤트
  - AI 채팅 감정 분석
lastUpdated: 2026-12-04
translationKey: custom-mini-app-character-animated-background
ai_translated: true
---

**Layla AI 캐릭터나 컴패니언의 애니메이션 배경은 사용자 지정 미니 앱으로 만들 수 있습니다. 미니 앱은 Layla가 채팅 뒤에서 실행하면서 대화 상황을 계속 알려 주는 작은 웹 페이지입니다.** 평범한 HTML 페이지이므로 캔버스 애니메이션부터 3D 장면까지 브라우저에서 그릴 수 있는 것이라면 무엇이든 배경이 될 수 있습니다. 캐릭터의 기분이 바뀌거나 캐릭터가 말할 때 배경도 함께 바뀌며, 모든 것이 Android 휴대폰에서 오프라인으로 실행됩니다.

이 가이드에서는 Mood Orbs라는 작은 예제 배경을 만들고, 패키징한 다음, 캐릭터의 애니메이션 배경으로 설정합니다. 기본적인 HTML과 JavaScript에 익숙하다고 가정합니다. 미니 앱을 만들어 본 적이 없다면 먼저 [Layla SDK 시작하기](/ko/getting-started-with-the-layla-sdk/)를 읽어 보세요.

![Layla에서 Nova와 나눈 채팅. 즐거운 답변이 나온 뒤 따뜻한 주황색과 분홍색 구체가 메시지 뒤에서 빛난다.](./mood-orbs-chat.jpg)

## 미니 앱 배경이 작동하는 방식

애니메이션 배경이 미니 앱인 캐릭터와 채팅을 열면 Layla는 다음 과정을 거칩니다.

1. 기기의 `127.0.0.1`에서 동작하는 로컬 웹 서버로 미니 앱 폴더를 제공합니다. 휴대폰 밖으로 나가는 데이터가 없으므로, 배경도 Layla의 나머지 부분과 마찬가지로 비공개이며 오프라인으로 동작합니다.
2. 채팅이 준비되면 대화 뒤의 화면을 채우는 WebView에 미니 앱의 `index.html`을 불러옵니다.
3. 채팅에서 발생한 이벤트를 미니 앱에 보냅니다. 각 메시지 뒤에 감지된 캐릭터의 감정, 캐릭터가 말하기 시작하고 멈추는 시점, 그리고 새 메시지 각각입니다. 감정은 역시 기기에서 실행되는 감정 분류기가 판단합니다.

배경은 완전한 미니 앱이므로 [Layla SDK](https://github.com/l3utterfly/layla-sdk)의 다른 기능도 호출할 수 있습니다.

Rive 파일과 Live2D 모델은 정해진 애니메이션과 표정 세트를 제공하며, 전형적인 움직이는 AI 컴패니언에 잘 어울립니다. 그와 다른 것을 원할 때는 미니 앱 배경이 대안이 됩니다. 추상적인 장면, 시간대에 따라 바뀌는 방, 무드 조명 같은 것들입니다. 캐릭터가 기쁘거나 슬프거나 말할 때 무슨 일이 일어날지 직접 정할 수 있습니다.

## 배경 미니 앱 만들기

배경 미니 앱은 다른 패키징된 미니 앱과 구조가 같습니다.

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json`은 미니 앱을 설명합니다. Layla는 미니 앱 목록에 `iconUri`를 표시하고, `backgroundImgUri`를 미니 앱의 미리 보기 이미지로 사용합니다.

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

그 옆에 직접 만든 `icon.png`(정사각형)와 `preview.png`(세로형)를 추가하세요. `app.json`에 적힌 모든 파일이 zip 안에 있어야 하며, 그렇지 않으면 가져오기에 실패합니다.

### `layla-sdk.js`

페이지는 Layla SDK를 통해 채팅 이벤트를 받습니다. Layla는 미니 앱 폴더를 웹사이트로 제공하므로, 평범한 `index.html`에서도 바로 옆에 있는 파일로부터 SDK를 ES 모듈로 임포트할 수 있습니다. 이 파일을 얻으려면 아무 폴더에서나 패키지를 설치하세요.

```sh
npm install @layla-network/sdk
```

그런 다음 `node_modules/@layla-network/sdk/dist/index.js`를 미니 앱 폴더에 복사하고 이름을 `layla-sdk.js`로 바꾸세요. Vite나 다른 번들러로 미니 앱을 빌드한다면 대신 평소처럼 `@layla-network/sdk`를 임포트하면 됩니다. 그 설정 방법은 [Layla 미니 앱 튜토리얼](/ko/how-to-build-a-layla-mini-app-with-the-layla-sdk/)에 나와 있습니다.

### `index.html`

이 페이지는 캔버스에 흐릿한 구체 여섯 개를 그립니다. 구체의 색은 캐릭터의 기분을 따르고, 캐릭터가 말하는 동안에는 맥동합니다.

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

핵심은 마지막 부분입니다.

- `chatContextSentimentUpdate`는 Layla의 온디바이스 분류기가 메시지의 감정을 읽은 뒤 발생합니다. `sentiment`는 `joy`, `sadness`, `curiosity`, `neutral` 같은 28개 레이블 중 하나입니다. 예제는 이 레이블을 여섯 가지 기분으로 묶습니다.
- `chatContextStartedSpeaking`과 `chatContextFinishedSpeaking`은 캐릭터의 텍스트 음성 변환 재생을 따라가므로, [캐릭터가 말하는 것을 들을](/ko/how-to-hear-your-characters-speak-in-layla/) 때 구체가 맥동합니다.

그 위의 나머지는 모두 평범한 캔버스 그리기 코드이므로, 보여 주고 싶은 것으로 얼마든지 바꿀 수 있습니다.

### 패키징하기

폴더 자체가 아니라 폴더의 **내용물**을 압축하세요. `app.json`과 `index.html`이 zip의 루트에 있어야 합니다.

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

zip 파일을 휴대폰의 다운로드 폴더 등에 복사하세요.

## 미니 앱을 캐릭터의 애니메이션 배경으로 설정하기

1. 캐릭터 편집기를 엽니다. [새 사용자 지정 AI 캐릭터를 만들려면](/ko/how-do-i-create-custom-characters/) 캐릭터 선택 화면에서 **+** 버튼을 누르세요. 기존 캐릭터를 바꾸려면 캐릭터를 열고 **Edit**를 누르세요.
2. **Appearance** 탭을 열고 **Animated Background**까지 아래로 스크롤한 다음 **Add**를 누르세요.

   ![Layla 캐릭터 편집기의 Appearance 탭. Add 버튼이 있는 빈 Animated Background 카드가 보인다.](./animated-background-card.jpg)

3. Layla가 사용할 애니메이션 배경 유형을 묻습니다. **Mini-app**을 선택하세요.

   ![Rive, Live2D, Mini-app 세 가지 선택지가 있는 Animated background 선택 창.](./animated-background-types.jpg)

4. 새 미니 앱을 추가하려면 **Import Custom Mini-app**을 누르고 `.zip` 파일을 고르세요. Layla가 파일을 가져와 바로 선택합니다. 이미 가져온 미니 앱은 그 아래에 나열되며, 하나를 눌러 선택할 수 있습니다.

   ![Choose a Custom Mini-app 창. Import Custom Mini-app 버튼 아래에 Mood Orbs를 포함한 설치된 미니 앱 목록이 있다.](./choose-custom-mini-app.jpg)

5. **Save**를 누르세요.

애니메이션 배경이 설정되면 **Expressions** 섹션 대신, 이제 배경이 캐릭터의 표정을 관리한다는 안내가 표시됩니다. 캐릭터의 기분에 반응하는 것은 배경의 몫입니다.

다른 미니 앱으로 바꾸려면 **Animated Background** 카드에서 **Add**를 다시 누르세요. 정적 배경으로 돌아가려면 **Remove**를 누르세요.

가져온 미니 앱은 미니 앱 목록에도 나타납니다. 배경을 업데이트하려면 `app.json`의 `title`이 같은 새 zip을 가져오세요. Layla는 설치된 사본을 덮어쓰기 전에 확인을 요청하며, 그 뒤로는 이 미니 앱을 사용하는 모든 캐릭터가 새 버전을 사용합니다.

## 채팅에서 확인하기

캐릭터와 채팅을 시작하세요. 배경은 채팅이 준비되는 즉시 로드되어 메시지 뒤에서 재생됩니다. 캐릭터가 답하면 Layla가 메시지의 감정을 분류하고 배경이 반응합니다. 이 가이드 맨 위의 스크린샷에서는 밝은 답변 하나로 Mood Orbs가 차분한 파란색과 보라색에서 주황색과 분홍색으로 바뀌었습니다.

채팅 오른쪽 위의 확장 버튼을 눌러 레이아웃을 바꿔 보세요. 메시지가 오른쪽 열로 이동하고, 배경이 어두운 덮개 없이 표시됩니다.

![전체 보기로 본 같은 채팅. 메시지는 오른쪽 열에 있고, 왼쪽에는 주황색과 분홍색 구체가 최대 밝기로 표시된다.](./mood-orbs-full-view.jpg)

## 디자인 팁

- **밝게 만드세요.** 일반 채팅 레이아웃에서 Layla는 메시지를 읽기 쉽도록 배경 위에 어두운 덮개를 그립니다. 덮개의 기본 불투명도는 75%이므로 은은한 애니메이션은 거의 보이지 않을 수 있습니다. 사용자는 각자 **UI Settings** 미니 앱의 **Chat Background Cover Opacity**에서 이 값을 바꿀 수 있습니다.
- **주요 대상은 중앙보다 왼쪽에 두세요.** 전체 보기에서 Layla는 메시지 공간을 만들기 위해 배경을 왼쪽으로 150포인트 옮깁니다.
- **만지는 화면이 아니라 보는 화면으로 생각하세요.** 채팅이 배경 위에 놓이므로 꼭 필요한 컨트롤은 배경에 넣지 마세요.
- **`index.html`로 제공하세요.** Layla는 미니 앱 자체 폴더에서 배경을 제공하므로 패키징된 `index.html`이 필요합니다. 호스팅 방식의 `index.url` 미니 앱은 배경으로 동작하지 않습니다.
- **애셋을 함께 넣으세요.** 미니 앱의 네트워크 요청은 해당 주소를 **Settings** → **Mini-app Settings**에서 허용하지 않으면 차단됩니다. 글꼴, 이미지, 라이브러리를 zip에 넣어 배경이 오프라인에서도 동작하게 하세요.
- **'생각 중' 상태에 의존하지 마세요.** SDK에는 `chatContextStartedThinking` 이벤트가 있지만, Layla는 현재 이 이벤트를 배경 미니 앱에 보내지 않습니다. 메시지가 전송될 때 반응하고 싶다면 `chatContextNewMessage`를 사용하세요.

## 자주 묻는 질문

### Layla 캐릭터에 애니메이션 배경을 넣을 수 있나요?

네. 캐릭터 편집기의 **Appearance** 탭에 있는 **Animated Background** 카드에는 Rive 애니메이션 파일, Live2D 모델, 사용자 지정 미니 앱을 넣을 수 있습니다.

### 캐릭터 애니메이션 배경은 오프라인에서도 작동하나요?

네. Layla는 기기의 로컬 서버에서 미니 앱을 제공하고, 채팅 이벤트는 기기 내 감정 분류기에서 나옵니다. 모든 파일이 zip 안에 들어 있는 배경은 완전히 오프라인으로 작동하며, 대화 내용은 어디로도 전송되지 않습니다.

### 미니 앱 배경은 Live2D의 대안인가요?

같은 자리에 넣을 수 있는 또 다른 선택지입니다. Live2D 모델은 표정과 립싱크를 갖춘 리깅된 캐릭터를 제공합니다. 미니 앱은 HTML, CSS, JavaScript로 만들 수 있는 어떤 시각 효과든 제공합니다. 캐릭터는 한 번에 하나의 애니메이션 배경만 가질 수 있으므로 둘 중 하나를 고르게 됩니다.

### 움직이는 AI 컴패니언은 어떤 감정에 반응할 수 있나요?

`chatContextSentimentUpdate`는 다음 28개 레이블 중 하나를 보고합니다. admiration, amusement, anger, annoyance, approval, caring, confusion, curiosity, desire, disappointment, disapproval, disgust, embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness, optimism, pride, realization, relief, remorse, sadness, surprise, neutral.

### 데스크톱 브라우저에서 배경을 테스트할 수 있나요?

네. 첫 SDK 호출 전에 SDK의 `installLaylaMock(...)`을 호출하세요. 이 함수는 `emitChatContextSentimentUpdate(...)`, `emitChatContextStartedSpeaking()` 같은 메서드가 있는 핸들을 반환하며, 이 메서드들은 Layla가 채팅에서 보내는 것과 같은 이벤트를 보냅니다. 자세한 내용은 [SDK 문서](https://github.com/l3utterfly/layla-sdk)를 참고하세요.

### 배경이 비어 있는 이유는 무엇인가요?

`app.json`과 `index.html`이 zip의 루트에 있는지, 그리고 두 파일이 참조하는 파일이 실제로 있는지 확인하세요. 또한 페이지가 미니 앱 허용 목록에 없는 웹사이트에서 스크립트나 이미지를 불러오지 않는지도 확인하세요.

---

미니 앱 배경을 사용하면 클라우드 서비스나 구독 없이도 어떤 Layla 캐릭터든 대화에 반응하는 움직이는 AI 컴패니언이 됩니다. 채팅 모델부터 감정 분류기, 애니메이션 자체까지 모든 것을 Android 휴대폰에서 실행할 수 있습니다.
