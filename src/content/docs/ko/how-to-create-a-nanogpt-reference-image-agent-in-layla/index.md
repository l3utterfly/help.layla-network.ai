---
title: "참조 사진으로 일관된 AI 캐릭터 이미지 만들기: Layla용 NanoGPT Agent"
description: 모든 AI 이미지에서 같은 얼굴을 유지하세요. Android에서 NanoGPT의 MiniMax H3 Image Edit 모델에 참조 사진을 보내는 Layla Agent를 만듭니다.
category: Image generation
order: 65
keywords:
  - 일관된 캐릭터 AI 이미지 생성기
  - 일관된 AI 캐릭터 이미지
  - 모든 AI 이미지에 같은 캐릭터
  - 참조 이미지로 AI 이미지 생성
  - 참조 이미지 API
  - 이미지-이미지 API
  - 이미지 편집 API
  - NanoGPT 참조 이미지
  - NanoGPT 이미지 편집
  - NanoGPT input_references
  - NanoGPT 이미지 생성 API
  - NanoGPT API 키
  - MiniMax H3 Image Edit
  - MiniMax 이미지 편집 API
  - 캐릭터 참조 AI 이미지
  - 얼굴 일관성 AI 이미지 생성기
  - 이미지 생성 AI 채팅
  - 사진을 보내는 AI 챗봇
  - AI 롤플레이 이미지 생성
  - AI 캐릭터 이미지 생성기
  - Android용 AI 이미지 생성기
  - 로컬 LLM과 클라우드 이미지 생성
  - JavaScript AI 에이전트
  - Layla Eval 도구
  - Layla JavaScript Agent
  - Layla 이미지 생성 Agent
  - Layla Agents
lastUpdated: 2026-12-08
translationKey: how-to-create-a-nanogpt-reference-image-agent-in-layla
ai_translated: true
---

**참조 이미지 Agent는 프롬프트마다 한 사람을 찍은 사진 한 장 이상을 이미지 모델에 함께 보내, AI 캐릭터가 보내는 모든 이미지에 같은 얼굴이 나오게 합니다.** 이 가이드에서는 NanoGPT의 MiniMax H3 Image Edit 모델을 사용해 Android용 AI 채팅 앱인 Layla에서 이 Agent를 만듭니다. 캐릭터가 응답에서 그림을 묘사하면 Agent가 참조 사진을 다운로드해 묘사와 함께 NanoGPT에 보내고, 돌려받은 이미지를 저장해 대화에 표시합니다.

텍스트만 받는 이미지 모델은 프롬프트가 같은 사람을 묘사해도 매번 처음 보는 사람을 새로 그립니다. 참조 이미지가 이 문제를 해결합니다. 모델은 사진 속 인물의 정체성을 유지하고 장면, 옷차림, 자세, 화풍만 바꿉니다.

이 글은 [Layla의 NanoGPT 이미지 생성](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/)과 같은 구성을 따릅니다. 첫 번째 부분에서는 _Agent_ 미니 앱에서 Agent를 단계별로 만듭니다. 두 번째 부분에서는 Agent의 JavaScript 코드를 한 줄씩 설명하며, 새로 추가된 부분인 참조 이미지를 준비해 NanoGPT로 보내는 과정에 초점을 맞춥니다. 직접 만들고 싶지 않다면 완성된 Agent 파일을 다운로드해 가져와도 됩니다.

이 Agent는 인터넷 연결이 필요합니다. 이미지 프롬프트와 참조 사진은 NanoGPT와 MiniMax로 전송되며, 이미지마다 NanoGPT 잔액에서 요금이 차감됩니다. 로컬 모델로 채팅하는 경우 나머지 대화는 기기에 남습니다.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent 파일</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">작동하려면 NanoGPT API 키가 필요하며, 키를 받는 방법은 아래에서 설명합니다.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>다운로드</a>
</div>

## AI 캐릭터 이미지에 참조 이미지를 쓰는 이유

- **모든 이미지에 같은 얼굴.** 프롬프트는 장면만 묘사하면 됩니다. 정체성은 참조 사진이 담당하므로, 캐릭터가 해변에 있든 도서관에 있든 수채화로 그려지든 같은 사람으로 보입니다.
- **캐릭터는 알 필요가 없습니다.** 참조 이미지에 대한 짧은 지시문은 Agent가 모든 프롬프트에 직접 추가합니다. 캐릭터의 언어 모델은 평범한 이미지 프롬프트를 쓰므로, 작은 로컬 모델로도 일관된 이미지를 얻을 수 있습니다.
- **참조 이미지 최대 9장.** MiniMax H3 Image Edit는 1장에서 9장까지의 이미지를 받습니다. 같은 사람을 여러 각도에서 찍은 사진이 여러 장 있으면 모델이 참고할 정보가 늘어나며, 장소나 옷차림 사진을 추가할 수도 있습니다.
- **이미지당 과금, 구독 없음.** 이 글을 쓰는 시점에서 NanoGPT에서 참조 이미지 한 장을 쓴 1K 이미지는 $0.03이며, 참조 이미지가 한 장 늘 때마다 $0.005가 추가됩니다.
- **어떤 채팅 모델과도 동작합니다.** Agent는 캐릭터의 응답에만 반응하므로, 대화에는 비공개 오프라인 LLM을 계속 쓸 수 있습니다. 휴대폰 밖으로 나가는 것은 이미지 프롬프트와 참조 사진뿐입니다.

## 참조 이미지 Agent 작동 방식 한눈에 보기

흐름은 Layla의 다른 이미지 생성 Agent와 같으며, 스크립트 안에 단계가 하나 더 있습니다.

```text
이미지를 요청한다
  -> 캐릭터가 태그로 감싼 이미지 프롬프트로 응답한다
  -> Agent의 트리거가 태그를 감지한다
  -> Eval 도구가 참조 이미지를 내려받아 프롬프트와 함께 NanoGPT에 보내고 이미지를 저장한다
  -> Display Image 도구가 채팅에 이미지를 표시한다
```

Agent는 늘 그렇듯 세 부분으로 이루어집니다.

1. **시스템 프롬프트**는 캐릭터의 언어 모델에게 이미지를 만들 수 있다는 것과, `<stable_diffusion_prompt></stable_diffusion_prompt>` 태그 안에 이미지 프롬프트를 써서 만든다는 것을 알려 줍니다.
2. **트리거**는 모델의 응답을 지켜봅니다. 응답에 태그가 있으면 트리거가 그 안의 텍스트를 가져와 Agent를 시작합니다.
3. **두 도구**가 차례로 실행됩니다. *Eval*은 참조 이미지를 준비하고, NanoGPT를 호출하고, 이미지를 파일로 저장하는 JavaScript 프로그램을 실행합니다. *Display Image*는 그 파일을 가져와 채팅에 표시합니다.

참조 이미지는 채팅이 아니라 Agent의 코드에서 설정합니다. 바꾸기 전까지는 모든 이미지에 같은 참조 이미지가 쓰이며, 이것이 캐릭터를 일관되게 유지하는 원리입니다.

## 준비물

- _Agent_ 미니 앱. Agent를 사용해 본 적이 없다면 먼저 [Layla에서 Agent, Function 및 Tool Calling을 활성화하는 방법](/ko/how-to-enable-agents-functions-and-tool-calling-in-layla/)을 읽어 보세요.
- 잔액이 있는 NanoGPT 계정과 NanoGPT API 키.
- 1장에서 9장까지의 참조 이미지. 각 이미지는 HTTPS 웹 주소로 열 수 있어야 합니다. 어떤 이미지가 알맞은지는 [참조 이미지 고르기와 호스팅하기](#참조-이미지-고르기와-호스팅하기)에서 설명합니다.
- 인터넷 연결.

## NanoGPT API 키를 받는 방법

이 키는 [NanoGPT 이미지 생성 Agent](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/#nanogpt-api-키를-받는-방법)가 사용하는 것과 같은 종류입니다. 이미 키가 있다면 여기서도 쓸 수 있습니다.

1. [nano-gpt.com](https://nano-gpt.com)에 로그인하고 [Balance 페이지](https://nano-gpt.com/balance)에서 잔액을 충전합니다. NanoGPT는 선불 방식이며, 이미지마다 잔액에서 요금이 차감됩니다.
2. 사이드바에서 **API**를 선택하거나 [nano-gpt.com/api](https://nano-gpt.com/api)로 이동합니다.
3. _API keys_ 섹션 오른쪽 위의 **Create API key**를 선택합니다.
4. 새 키 옆의 눈 아이콘을 선택하면 키가 표시되고, 복사 아이콘을 선택하면 키가 복사됩니다. NanoGPT 키는 `sk-nano-`로 시작합니다.

![사이드바에서 API가 선택된 NanoGPT의 API integration 페이지. API keys 목록에 sk-nano-...80ff 키 하나가 눈 아이콘, 복사 아이콘과 함께 표시되고 오른쪽 위에 Create API key 버튼이 있습니다.](./nano-gpt-api-key.png)

키는 비밀번호처럼 다루세요. 키를 가진 사람은 내 잔액으로 이미지를 생성할 수 있습니다.

## MiniMax H3 Image Edit: 제한과 가격

Agent는 `minimax-h3/image-edit`를 사용합니다. NanoGPT는 이 모델을 최대 9장의 참조 이미지로 정체성을 유지하면서 이미지를 편집하는 모델이라고 설명합니다. NanoGPT 모델 카탈로그(`https://api.nano-gpt.com/api/v1/images/models`)의 해당 항목에는 이 글을 쓰는 시점에 다음과 같은 정보가 나와 있습니다.

| 설정                  | 값                                                         |
| --------------------- | ---------------------------------------------------------- |
| 모델 ID               | `minimax-h3/image-edit`                                    |
| 해상도                | `1k`, `2k`                                                 |
| 화면 비율             | `auto`, 그리고 `9:16`을 포함해 `1:1`부터 `21:9`까지의 비율 |
| 참조 이미지           | 1장에서 9장                                                |
| 참조 이미지 형식      | PNG, JPEG, WebP                                            |
| 참조 이미지 크기 제한 | 30MB, 각 변 8픽셀 이상 16,384픽셀 이하                     |
| 이미지당 가격         | `1k`는 $0.03, `2k`는 $0.09이며 참조 이미지 한 장 포함      |
| 추가 참조 이미지      | 첫 번째 이후 참조 이미지 한 장마다, 이미지당 $0.005        |
| 성인용 콘텐츠         | 허용되지 않음. 카탈로그에 모델이 `nsfw: false`로 표시됨    |

예를 들어 `1k`에서 참조 이미지 세 장을 쓰면 이미지당 $0.03 + 2 × $0.005 = $0.04입니다.

다른 NanoGPT 모델도 참조 이미지를 받으며, 그중 많은 모델에서 같은 요청 형식이 작동합니다. 다음은 이 글을 쓰는 시점에 목록에 있는 모델 중 일부입니다.

| 모델                 | 모델 ID                | 이미지당 가격             | 참조 이미지 |
| -------------------- | ---------------------- | ------------------------- | ----------- |
| Nano Banana Edit     | `nano-banana-edit`     | $0.039                    | 최대 4장    |
| GPT Image 2          | `gpt-image-2`          | `1024x1024`에서 약 $0.066 | 최대 4장    |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | $0.07                     | 최대 6장    |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | `1k`와 `2k` 모두 $0.14    | 최대 10장   |

모델마다 크기와 제한이 다르며, 카탈로그의 `supported_parameters`에 나와 있습니다. 무엇을 바꿔야 하는지는 아래의 [다른 모델 사용하기](#agent-사용자-지정)에서 설명합니다.

## 참조 이미지 고르기와 호스팅하기

참조 사진이 모든 이미지의 품질을 좌우하므로 신중하게 고를 가치가 있습니다.

- **선명하게 찍힌 한 사람.** 조명이 좋고 대체로 카메라를 향한 얼굴 하나가 가장 좋습니다. 단체 사진이면 모델이 어느 사람을 유지해야 할지 추측해야 합니다.
- **여러 각도가 도움이 됩니다.** 인물 사진과 상반신 사진처럼 같은 사람을 찍은 사진 두세 장이 있으면 모델이 참고할 정보가 늘어납니다. 사진이 한 장 늘 때마다 모든 이미지의 가격에 $0.005가 추가됩니다.
- **이미지 파일로 바로 연결되는 링크를 쓰세요.** 주소는 `https://`로 시작해야 하며, 이미지를 보여 주는 웹 페이지가 아니라 이미지 자체를 열어야 합니다. `.jpg`, `.png`, `.webp`로 끝나는 링크는 대개 직접 링크입니다. 대부분의 이미지 호스팅 서비스에서는 이미지만 따로 연 다음 그 주소를 복사하면 직접 링크를 얻을 수 있습니다.
- **PNG, JPEG, WebP만 가능합니다.** 일부 휴대폰의 HEIC 사진 같은 다른 형식은 거부됩니다.
- **사용할 권리가 있는 사진을 쓰세요.** 본인 사진, 동의한 사람의 사진, 재사용이 허락된 라이선스의 이미지만 사용하세요. 보내는 모든 참조 이미지에는 NanoGPT와 MiniMax의 약관이 적용됩니다.

Agent 파일에는 참조 이미지 한 장이 이미 설정되어 있으므로 바로 테스트해 볼 수 있습니다. Allef Vinicius의 *Smiling in a cornfield*로, [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>)에 있는 퍼블릭 도메인(CC0 1.0) 사진입니다. Agent가 작동하는 것을 확인한 뒤 내 이미지로 바꾸세요.

## 1단계: Layla의 기본 이미지 생성 끄기

*추론 설정*을 열고 _이미지 생성_ 섹션까지 스크롤한 다음 이미지 생성 모델을 선택합니다. _Select Model_ 목록에서 **No Image Generation**(이미지 생성 안 함)을 선택하세요.

![Select Model 목록이 열려 있고 No Image Generation이 선택된 추론 설정 화면.](./no-img-gen-settings.jpg)

Layla에 내장된 이미지 생성도 캐릭터의 응답에서 같은 `<stable_diffusion_prompt>` 태그를 읽습니다. 모델이 여전히 선택되어 있으면 Layla가 그 태그로 자체 이미지를 생성해서 이미지가 두 장 나옵니다. *No Image Generation*을 선택하면 태그는 Agent에게 남겨집니다.

추론 설정의 모델은 기본값일 뿐입니다. 사용자 지정 캐릭터는 자체 이미지 생성 모델을 가질 수 있으며, 그 모델이 기본값 대신 쓰입니다. 채팅할 캐릭터에 자체 모델이 있다면 캐릭터 편집기에서 **고급** 탭으로 이동해 **Image generation**을 누르고, 거기서도 **No Image Generation**을 선택하세요. [캐릭터별 이미지 생성 설정](/ko/how-to-enable-image-generation-in-layla/#캐릭터별-이미지-생성-설정)에서 위치를 확인할 수 있습니다.

[NanoGPT 이미지 생성 Agent](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter Agent](/ko/how-to-use-the-openrouter-image-generation-agent/), [Nano Banana Agent](/ko/how-to-use-the-google-nano-banana-image-generation-agent/) 또는 `<stable_diffusion_prompt>`에 반응하는 다른 Agent도 사용 중이라면, 같은 이유로 [9단계](#9단계-캐릭터에-agent-연결하기)에서 설명하는 방법으로 그 Agent를 캐릭터에서 연결 해제하세요.

## 2단계: 새 Agent 만들기

_Agent_ 미니 앱을 엽니다. 새 Agent를 가장 빠르게 시작하는 방법은 기존 Agent를 복제한 뒤 내용을 바꾸는 것입니다.

1. 아무 Agent 카드에서 **More**를 선택한 다음 **Duplicate**를 선택합니다.
2. 복사본에서 **Edit**를 선택합니다. Agent의 세부 정보, 트리거, 도구 흐름이 있는 _Edit Agent_ 화면이 열립니다.
3. 복사본의 기존 트리거는 각 트리거의 휴지통 아이콘으로, 각 도구는 **Remove tool**로 삭제해 빈 Agent에서 시작합니다.

만드는 단계를 건너뛰고 싶다면 이 글의 Agent 파일을 다운로드하고 _Agent_ 미니 앱 위쪽의 **Import** 버튼으로 가져오세요. 그런 다음 [7단계](#7단계-api-키와-참조-이미지-추가하기)부터 진행합니다.

## 3단계: Agent 이름 정하고 시스템 프롬프트 추가하기

_Edit Agent_ 화면 맨 위의 세 필드를 채웁니다.

- **Name**: `NanoGPT Reference Image` 또는 알아보기 쉬운 이름.
- **Description**: 직접 참고할 한 문장. 예를 들어 "NanoGPT의 MiniMax H3 Image Edit로 이미지를 생성하며, 참조 사진 속 인물을 일관되게 유지합니다."
- **System Prompt**: 아래 텍스트를 붙여 넣습니다.

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

이 프롬프트가 첫 번째 NanoGPT Agent의 프롬프트보다 짧은 이유는 아래의 [시스템 프롬프트 작동 방식](#1-시스템-프롬프트)에서 설명합니다.

## 4단계: 트리거 추가하기

_Triggers_ 아래에서 트리거를 추가하고 트리거 종류 목록에서 **Regex**를 선택합니다. 다음과 같이 설정합니다.

- **Regex**: 이 패턴을 붙여 넣습니다.

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output**: 켭니다. 그러면 트리거가 내 메시지 대신 캐릭터의 응답을 확인합니다.
- **Group**: 트리거가 하나뿐이면 그룹은 아무 차이가 없습니다. Agent 파일은 *AND*를 사용합니다.

## 5단계: Eval 도구 추가하기

_Tools flow_ 아래에서 **Add tool**을 선택하고 **Eval**을 고릅니다. *Input mode*는 **Fixed inputs**로 두고, `code` 필드에 이 코드를 붙여 넣습니다.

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

*Fixed inputs*는 코드가 적힌 그대로 실행된다는 뜻입니다. 다른 모드인 *AI decides*는 언어 모델에게 도구의 입력을 직접 쓰게 하는데, 이 Agent에는 필요하지 않습니다.

## 6단계: Display Image 도구 추가하기

**Add tool**을 다시 선택하고 **Display Image**를 고릅니다. 도구 흐름에서 _Eval_ 아래에 나타나므로 두 번째로 실행됩니다. `imagePath` 필드를 다음과 같이 설정합니다.

```text
{{input}}
```

**Save changes**를 선택합니다.

## 7단계: API 키와 참조 이미지 추가하기

**Edit**로 Agent를 열고 _Eval_ 코드 맨 위의 설정 블록을 찾습니다.

1. `YOUR_NANOGPT_API_KEY`를 내 키로 바꾸고 따옴표는 그대로 둡니다.
2. `REFERENCE_IMAGES` 안의 주소를 내 참조 이미지의 주소로 바꿉니다. 여러 장을 쓰려면 각 주소를 따옴표로 감싸고 쉼표로 구분합니다.

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. 참조 이미지에 사람 한 명이 아니라 반려동물이나 물건 같은 다른 대상이 있다면 `PROMPT_PREFIX`도 그에 맞게 바꿉니다. 예를 들면 `"Keep the cat in the reference image consistent."`입니다.
4. Agent를 저장합니다.

첫 테스트에서는 기본 참조 이미지를 그대로 두고, Agent가 작동한 뒤 바꿔도 됩니다.

이제 키가 Agent 안에 저장되었습니다. Agent를 공유하거나 **Share**로 내보내기 전에 키를 원래의 자리표시자로 되돌리세요.

## 8단계: Agent 테스트하기

Agent 카드에서 **Test**를 선택합니다. 테스트 화면에서 다음을 진행합니다.

1. **Test as output**을 켭니다. Agent의 트리거는 캐릭터의 응답만 보므로, 테스트 입력도 응답으로 취급되어야 합니다.
2. 태그가 들어 있는 응답을 입력합니다. 예를 들면 다음과 같습니다.

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. 테스트를 실행합니다.

_Activity_ 목록에 각 도구가 실행되는 동안의 상태와 함께, 스크립트의 진행 메시지인 "Preparing reference images..."와 "Generating image with NanoGPT..."가 표시됩니다. 테스트가 성공하면 NanoGPT에 실제 요청이 한 번 전송되어 이미지 한 장의 요금이 들며, 두 도구 모두 오류 없이 끝납니다. 스크립트가 오류로 멈추면 오류 메시지가 _Eval_ 단계에 표시됩니다. 흔한 오류는 [문제 해결](#문제-해결)에 정리되어 있습니다.

테스트는 이미지를 채팅에 넣지 않습니다. 테스트가 통과하면 실제 대화에서 Agent를 사용해 보세요.

## 9단계: 캐릭터에 Agent 연결하기

Layla에서 Agent는 캐릭터마다 따로 연결합니다.

1. 캐릭터 편집기에서 **고급** 탭으로 이동합니다.
2. **에이전트**를 눌러 **에이전트 선택**을 열고 NanoGPT Reference Image Agent를 선택합니다.
3. **저장**을 누릅니다.

기본 제공 캐릭터인 Layla는 활성화된 모든 Agent를 사용하므로, Layla에서는 대신 _Agent_ 미니 앱에서 Agent 카드의 스위치를 켜세요. 가져온 Agent는 꺼진 상태로 시작합니다.

## 10단계: 채팅에서 이미지 요청하기

채팅을 시작하고 이미지를 요청합니다. 예를 들어 "해 질 녘 해변을 걷는 네 사진을 보여 줘"라고 보내 보세요. 캐릭터가 메시지 끝에 이미지 프롬프트를 넣어 응답하고 Agent가 실행되며, 잠시 후 이미지가 채팅에 나타납니다. 이미지 속 인물은 참조 이미지 속 인물과 같아야 합니다.

## 참조 이미지 Agent 코드 작동 방식

이 섹션에서는 Agent의 각 부분을 설명합니다. 파일 저장이나 _Display Image_ 도구처럼 첫 번째 NanoGPT Agent와 공통된 부분은 [NanoGPT 이미지 Agent 코드 작동 방식](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/#nanogpt-이미지-agent-코드-작동-방식)에서 더 자세히 다룹니다.

### 1. 시스템 프롬프트

Agent의 시스템 프롬프트는 Agent가 해당 캐릭터에 연결되어 있는 동안 매 턴 캐릭터의 시스템 프롬프트에 추가됩니다. 프롬프트가 모델에 전달되기 전에 Layla는 `{{user}}`를 내 이름으로 바꿉니다.

참조 이미지가 일의 일부를 맡기 때문에, 이 프롬프트는 첫 번째 NanoGPT Agent의 프롬프트보다 짧습니다.

- **"You can create images."**(너는 이미지를 만들 수 있다)는 모델이 이미지를 만들 수 없다고 말하지 않게 합니다.
- **"When {{user}} asks to see, draw, paint, picture or imagine something"**({{user}}가 무언가를 보여 달라거나 그려 달라거나 상상해 달라고 할 때)는 요청할 때만 이미지가 나타나게 합니다. 이미지마다 요금이 들므로, 캐릭터가 스스로 이미지를 보내지 않습니다.
- **"Describe the scene, setting, pose, clothing, lighting, framing and style"**(장면, 배경, 자세, 옷차림, 조명, 구도, 화풍을 묘사한다)에는 인물의 외모가 빠져 있습니다. 참조 이미지가 얼굴을 제공하므로 모델이 얼굴을 묘사할 필요가 없습니다. 다른 얼굴을 묘사하는 프롬프트는 오히려 참조 이미지와 충돌할 수도 있습니다.
- **"Do not use backticks, dollar signs, backslashes or other tags"**(백틱, 달러 기호, 백슬래시, 다른 태그를 쓰지 않는다)는 [트리거](#2-트리거)에서 설명하듯 스크립트를 보호합니다.
- **"At most one tag per reply"**(응답당 태그는 최대 하나)가 중요한 이유는 트리거가 첫 번째 태그만 읽기 때문입니다.
- **"If generating an image fails, tell {{user}} and retry at most once."**(이미지 생성에 실패하면 {{user}}에게 알리고 최대 한 번만 다시 시도한다): 스크립트가 실패하면 Layla는 오류 메시지를 모델에 다시 보내고 재시도를 제안합니다. 제한이 없으면 모델이 계속 새 태그를 쓸 수 있고, NanoGPT에 도달한 시도마다 요금이 들 수 있습니다.

### 2. 트리거

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

이 패턴은 첫 번째 NanoGPT Agent의 트리거와 한 가지가 다릅니다. 어떤 텍스트든 캡처하는 `(.*?)` 대신, 캡처 그룹이 ``([^`$\\]*?)``입니다.

- `[^…]`는 나열된 문자를 제외한 모든 문자와 일치합니다. 나열된 문자는 백틱, 달러 기호, 백슬래시입니다(정규식에서는 백슬래시 하나가 이스케이프를 시작하므로 `\\`로 씁니다).
- `*?`는 이를 가능한 한 적게 반복하므로, 캡처가 첫 번째 닫는 태그에서 멈춥니다.
- "이 문자들이 아닌 것"을 뜻하는 그룹은 줄바꿈과도 일치하므로, 첫 번째 Agent가 쓴 `s` 플래그가 필요하지 않습니다.

모델의 프롬프트에 이 세 문자 중 하나라도 있으면 트리거가 일치하지 않고 Agent가 실행되지 않습니다. 의도된 동작입니다. Layla는 캡처한 텍스트를 그대로 스크립트에 붙여 넣고, 스크립트는 이를 JavaScript 템플릿 리터럴 안에 둡니다. 백틱은 그 리터럴을 일찍 끝내고, `${`는 코드 조각을 시작합니다. 트리거 자체에서 이 문자들을 거부하므로, 프롬프트는 언제나 텍스트일 수밖에 없습니다. 백슬래시를 제외하는 이유도 비슷합니다. 프롬프트 끝에 있으면 닫는 백틱을 이스케이프할 수 있기 때문입니다.

그룹이 캡처한 텍스트가 `{{match$1}}`이 되며, 스크립트는 이를 프롬프트로 사용합니다.

### 3. Eval 도구: NanoGPT에 참조 이미지 보내기

*Eval*은 Layla 내부의 샌드박스 QuickJS 런타임에서 JavaScript를 실행하며, 웹 요청용 `fetch`, 바이트 배열의 `toBase64()`, 진행 메시지용 `console`, Layla 기능에 접근하는 `layla` 객체를 제공합니다. 스크립트의 마지막 식의 값을 반환하며, 그 값이 Promise라면 완료될 때까지 기다립니다.

#### 스크립트 구조

첫 번째 NanoGPT Agent는 코드를 자기 자신을 호출하는 async 함수로 감쌉니다. 이 Agent는 대신 `mimeFromBase64`, `toReference`, `generate`라는 이름 있는 함수를 정의하고, 다음 한 줄로 끝납니다.

```js
generate();
```

`generate()`는 Promise를 반환하며, 이 호출이 스크립트의 마지막 식이므로 *Eval*은 이를 기다린 뒤 그 결과인 파일 이름을 도구의 출력으로 사용합니다. 두 방식은 똑같이 작동합니다. 이름 있는 함수를 쓰면 긴 스크립트를 읽기 쉽습니다.

#### 맨 위의 설정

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

바꾸고 싶을 만한 것은 모두 두 줄의 점선 주석 사이에 있습니다.

- `API_KEY`는 내 NanoGPT 키입니다.
- `MODEL`은 NanoGPT 카탈로그에 있는 모델의 `id`입니다.
- `RESOLUTION`은 모델의 해상도 중 하나이며, MiniMax H3에서는 `1k` 또는 `2k`입니다. `2k`는 가격이 세 배입니다.
- `OUTPUT_FORMAT`은 JPEG, PNG, WebP 중 어떤 파일을 받을지 정합니다. JPEG 파일이 가장 작습니다. 스크립트는 어차피 돌아온 이미지의 형식을 감지하므로 파일 이름은 항상 올바릅니다.
- `REFERENCE_IMAGES`는 참조 이미지 주소 목록입니다.
- `PROMPT_PREFIX`는 모든 프롬프트 앞에 붙는 문장입니다. 캐릭터의 프롬프트를 그대로 보내려면 `""`로 설정하세요.

#### 엔드포인트와 프롬프트

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT`는 NanoGPT의 현재 이미지 API 주소입니다. 첫 번째 NanoGPT Agent는 예전의 OpenAI 호환 주소인 `images/generations`를 사용하며, 이 주소도 여전히 작동합니다. NanoGPT의 [이미지 생성 문서](https://docs.nano-gpt.com/api-reference/image-generation)는 새 코드에 `/api/v1/images`를 권장하며, 이 주소는 `input_references` 필드로 참조 이미지를 받습니다.

`PROMPT`에는 트리거가 캡처한 텍스트가 들어갑니다. 코드가 실행되기 전에 Layla가 `{{match$1}}`을 그 텍스트로 바꿉니다. `String.raw`는 텍스트를 적힌 그대로 유지하고, `.trim()`은 앞뒤의 공백과 줄바꿈을 제거합니다. [트리거](#2-트리거)에서 설명했듯이 트리거는 백틱, 달러 기호, 백슬래시가 없는 프롬프트만 일치하므로, 이 줄은 언제나 올바른 JavaScript입니다.

#### 이미지 형식 알아내기

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

모든 이미지 형식은 고정된 시그니처로 시작하며, 그 시그니처는 항상 같은 base64 문자로 인코딩됩니다. 이 함수는 처음 몇 글자를 읽고 이미지의 MIME 타입을 반환합니다. MIME 타입은 `image/jpeg`처럼 파일 형식을 나타내는 표준 이름입니다. 그 밖의 경우에는 `null`을 반환합니다.

스크립트는 이 함수를 두 번 사용합니다. 각 참조 이미지가 정말 PNG, JPEG, WebP 이미지인지 확인할 때와, 생성된 파일의 이름을 정할 때입니다.

#### 각 참조 이미지 준비하기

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

NanoGPT는 참조 이미지를 두 가지 형태로 받습니다. NanoGPT가 직접 다운로드하는 HTTPS 주소, 또는 이미지 자체를 `data:image/jpeg;base64,…` 형태의 텍스트로 담은 data URL입니다. 이 함수는 먼저 data URL을 만들려고 시도합니다.

1. `fetch`가 휴대폰에서 이미지를 다운로드합니다. `User-Agent` 헤더는 Agent의 이름을 알립니다. Wikimedia를 비롯한 일부 호스트는 설명이 담긴 User-Agent를 보내지 않는 요청을 느리게 처리하거나 거부합니다.
2. 다운로드가 HTTP 오류로 실패하면 함수는 시도를 멈춥니다.
3. `.bytes()`는 이미지를 원시 바이트로 읽고, `.toBase64()`는 이를 base64 텍스트로 바꿉니다.
4. `mimeFromBase64`가 형식을 확인합니다. 웹 페이지나 HEIC 같은 지원되지 않는 형식은 비용이 들기 전에 여기서 걸러집니다.
5. 함수가 data URL을 반환합니다.

어느 단계든 실패하면 `catch` 블록이 메시지를 기록하고 대신 원래 주소를 반환하므로, NanoGPT가 직접 다운로드를 시도할 수 있습니다. 참조 이미지가 빠지는 것은 휴대폰과 NanoGPT 모두 이미지를 가져오지 못할 때뿐이며, 그 경우 NanoGPT의 오류 메시지에 그렇게 나옵니다.

먼저 휴대폰에서 다운로드하므로, 참조 이미지는 호스트가 NanoGPT 서버의 다운로드를 허용하는지에 좌우되지 않습니다. 대신 이미지를 만들 때마다 참조 이미지 한 장당 몇 초와 약간의 모바일 데이터가 듭니다.

#### 입력 확인하기

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

태그가 비어 있거나, 키가 설정되지 않았거나, 참조 이미지 목록이 비어 있거나 모델이 허용하는 것보다 길면 스크립트는 읽기 쉬운 메시지와 함께 일찍 멈춥니다. 이런 요청은 성공할 수 없으므로 보낼 이유가 없습니다.

_Eval_ 스크립트가 오류를 던지면 Agent가 멈추고 *Display Image*는 실행되지 않습니다. Layla는 오류를 언어 모델에 다시 전달하며, 그래서 시스템 프롬프트가 캐릭터에게 이를 알리고 최대 한 번만 다시 시도하라고 요청합니다.

#### 참조 이미지 모으기

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

반복문은 나열한 순서대로 참조 이미지를 한 장씩 준비합니다. `console.log` 줄은 Layla에 진행 메시지로 표시되며, 언어 모델에는 전달되지 않습니다.

#### 요청 보내기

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

요청은 `Authorization` 헤더에 키를 bearer 토큰으로 담고, 다음과 같은 JSON 본문을 보냅니다.

- `prompt`는 접두사 뒤에 캐릭터의 프롬프트를 붙인 것입니다. 예를 들면 "Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe…"입니다. `PROMPT_PREFIX`가 비어 있으면 캐릭터의 프롬프트만 전송됩니다.
- `input_references`는 반복문이 준비한 data URL과 주소의 목록입니다. 이 필드가 있어야 참조 이미지 요청이 됩니다. 이 필드가 없으면 일반적인 텍스트-이미지 생성 요청이 됩니다.
- `resolution`과 `output_format`은 설정에서 가져옵니다.
- `response_format: "b64_json"`은 이미지 링크 대신 이미지 자체를 base64 텍스트로 보내 달라고 NanoGPT에 요청합니다.
- `n: 1`은 이미지 한 장을 요청합니다.

스크립트는 응답을 먼저 텍스트로 읽습니다. 문제가 생겼을 때 그 내용을 오류 메시지에 포함하기 위해서입니다.

#### 응답 확인하고 이미지 찾기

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

HTTP 상태가 200번대가 아니면 스크립트가 멈추고, 상태 코드와 함께 문제를 설명하는 NanoGPT 응답의 처음 500자를 보여 줍니다. 그렇지 않으면 응답을 파싱해 `data` 목록의 첫 번째 항목을 가져옵니다. `try` 블록은 오류 페이지처럼 JSON이 아닌 응답이 왔을 때 스크립트가 중단되지 않고 읽기 쉬운 메시지를 내도록 합니다.

#### base64로 이미지 받고 저장하기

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

이 부분은 첫 번째 NanoGPT Agent와 같은 방식으로 작동합니다.

- 응답에 `b64_json`이 있으면 스크립트는 `data:…;base64,` 접두사가 있을 경우 이를 제거하고 base64 텍스트를 남깁니다. 대신 `url`이 있으면 이미지를 다운로드해 base64로 변환합니다.
- `mimeFromBase64`가 형식을 알아내고, 확장자는 그에 따라 `jpg`, `png`, `webp` 중 하나로 정해집니다. `Date.now()`는 이미지마다 고유한 파일 이름을 만들어 줍니다.
- `layla.utils.saveFile`은 base64 텍스트를 디코딩해 캐릭터의 워크스페이스에 파일을 씁니다. 워크스페이스는 채팅 중인 캐릭터에 속한 비공개 폴더입니다.
- 스크립트는 파일 이름을 반환하며, 이 이름이 _Eval_ 도구의 출력이 됩니다.

### 4. Display Image 도구

*Display Image*는 `{{input}}`으로 파일 이름을 받아 캐릭터의 워크스페이스에서 파일을 찾고, Layla의 채팅 이미지 저장소로 복사해 캐릭터의 응답에 첨부합니다. 텍스트를 반환하지 않으므로, 이미지가 표시되면 Agent가 끝납니다.

## Agent 사용자 지정

- **여러 참조 이미지 사용하기.** `REFERENCE_IMAGES`에 주소를 최대 9개까지 추가하세요. 사진 한 장보다 같은 사람을 여러 각도에서 찍은 사진이 대개 더 도움이 됩니다.
- **장소나 옷차림 추가하기.** 참조 이미지가 꼭 사람일 필요는 없습니다. 방이나 옷 사진을 추가하고, `PROMPT_PREFIX`를 바꿔 각 이미지가 무엇인지 알려 주세요. 예를 들면 "Keep the person in the first reference image consistent. The second reference image shows their apartment."입니다.
- **휴대폰 화면에 맞는 세로로 긴 이미지 만들기.** MiniMax H3는 `aspect_ratio` 필드를 받습니다. 세로 이미지를 원하면 `JSON.stringify` 안의 객체에 `aspect_ratio: "9:16",`을 추가하세요. 이 필드가 없으면 NanoGPT는 모델의 기본값을 사용합니다.
- **더 선명한 이미지.** `RESOLUTION`을 `"2k"`로 설정하세요. 그러면 이미지당 가격이 $0.03에서 $0.09로 바뀝니다.
- **다른 모델 사용하기.** `MODEL`을 참조 이미지를 받는 다른 모델로, `RESOLUTION`을 카탈로그의 `supported_parameters`에 있는 값으로 바꾸세요. `1024x1024` 같은 크기 이름을 쓰는 모델도 있고, 참조 이미지를 9장보다 적게 받는 모델도 있으므로 둘 다 확인하세요. 새 모델이 받는 참조 이미지 수가 더 적다면, 참조 이미지 확인 코드의 `9`도 그에 맞게 바꾸세요.
- **캐릭터마다 다른 참조 이미지.** 참조 이미지는 Agent의 일부이므로, 이 Agent를 쓰는 모든 캐릭터가 같은 얼굴을 갖게 됩니다. 두 번째 캐릭터용으로는 Agent를 복제해 복사본에 별도의 참조 이미지를 넣고, 각 복사본을 해당 캐릭터에 연결하세요.
- **메시지마다 이미지 생성하기.** [이미지 생성 AI 롤플레이: Layla에서 장면마다 그림 받기](/ko/creating-an-image-generation-agent/)처럼, 모든 응답 끝에 현재 장면의 이미지 프롬프트를 쓰라고 시스템 프롬프트를 바꾸세요. AI 롤플레이에 잘 맞지만, 그러면 응답마다 이미지 한 장의 요금이 듭니다.

한 캐릭터에는 이미지 Agent를 한 번에 하나만 연결하세요. 모두 같은 태그에 반응하기 때문입니다.

## 문제 해결

### 이미지가 두 장 나온 이유는 무엇인가요?

Layla에 내장된 이미지 생성이 아직 켜져 있거나, `<stable_diffusion_prompt>`에 반응하는 다른 Agent가 캐릭터에 연결되어 있습니다. 추론 설정과 캐릭터 자체의 이미지 생성 설정에서 *No Image Generation*을 선택하고, 다른 이미지 Agent를 연결 해제하세요.

### Agent가 "Set API_KEY in the NanoGPT Reference Image agent."라고 표시합니다

키 자리표시자가 코드에 그대로 남아 있습니다. Agent를 열고 _Eval_ 코드를 편집해 `YOUR_NANOGPT_API_KEY`를 내 키로 바꾸세요.

### 캐릭터가 태그를 전혀 쓰지 않습니다

캐릭터의 **에이전트** 목록에서 Agent가 선택되어 있는지, 기본 제공 캐릭터인 Layla라면 Agent의 스위치가 켜져 있는지 확인하세요. 그렇지 않으면 Agent의 시스템 프롬프트가 채팅에 추가되지 않아, 캐릭터는 이미지를 보낼 수 있다는 것을 모릅니다.

### 캐릭터가 태그를 썼는데 아무 일도 일어나지 않습니다

태그 안의 프롬프트에 백틱, 달러 기호, 백슬래시가 있는지 확인하세요. [트리거](#2-트리거)에서 설명했듯이, 트리거는 이 문자 중 하나라도 들어 있는 프롬프트를 무시합니다. 이미지를 다시 요청하거나, 캐릭터에게 이 문자들을 쓰지 말라고 알려 주세요. 프롬프트에 문제가 없어 보인다면, 캐릭터의 응답을 그대로 넣어 Agent의 **Test**를 실행해 어느 단계에서 실패하는지 확인하세요.

### Activity 목록에 "Reference download failed"가 표시됩니다

휴대폰이 참조 이미지 중 하나를 다운로드하지 못해, 스크립트가 대신 그 주소를 NanoGPT에 전달했습니다. 괄호 안의 메시지가 이유를 알려 줍니다.

- **`HTTP 403`이나 `HTTP 404` 같은 HTTP 상태.** 주소가 잘못되었거나, 이미지가 삭제되었거나, 호스트가 다운로드를 거부합니다. 브라우저에서 주소를 열어 확인하세요.
- **"not a PNG, JPEG or WebP image".** 주소가 웹 페이지나 다른 형식의 이미지로 연결됩니다. PNG, JPEG, WebP 파일로 바로 연결되는 링크를 쓰세요.

NanoGPT가 이미지를 다운로드할 수 있으면 이미지는 그대로 생성됩니다. NanoGPT도 다운로드하지 못하면 NanoGPT의 오류와 함께 요청이 실패합니다.

### NanoGPT 요청이 실패하는 이유는 무엇인가요?

NanoGPT가 요청을 거부하면 Agent는 "NanoGPT returned HTTP"로 시작하고 상태 코드와 NanoGPT의 설명이 이어지는 오류와 함께 멈춥니다. 흔한 원인은 잘못되었거나 삭제된 키, 잔액 부족, 너무 크거나 지원되지 않는 형식의 참조 이미지, 모델이 받아들이지 않는 해상도나 참조 이미지 수입니다.

### 이미지 속 인물이 참조 이미지와 닮지 않았습니다

더 선명한 참조 이미지를 쓰세요. 한 사람만 있고, 얼굴에 조명이 잘 들고, 선글라스나 짙은 그림자가 없는 사진이 좋습니다. 다른 각도에서 찍은 두 번째 사진을 추가하면 대개 도움이 됩니다. 캐릭터의 프롬프트도 확인하세요. 프롬프트가 다른 머리 색처럼 참조 이미지와 다른 얼굴을 묘사하면, 모델이 참조 이미지 대신 프롬프트를 따를 수 있습니다.

### 이미지가 거부되었거나 빈 결과가 왔습니다

MiniMax H3 Image Edit는 성인용 콘텐츠를 허용하지 않으며, MiniMax는 프롬프트와 참조 이미지에 자체 콘텐츠 정책을 적용합니다. 스크립트는 NanoGPT가 보낸 응답을 보고하므로, 테스트 화면에 이유가 표시됩니다.

## 자주 묻는 질문

### 모든 AI 이미지에서 같은 캐릭터를 유지하려면 어떻게 하나요?

프롬프트마다 캐릭터의 참조 사진을 이미지 모델에 함께 주세요. 이 Agent는 이를 자동으로 처리합니다. 코드에서 참조 이미지를 한 번 설정하면 캐릭터가 보내는 모든 이미지가 그 참조 이미지로 생성되므로, 장면이 바뀌어도 얼굴은 그대로입니다.

### 비용은 얼마인가요?

이 글을 쓰는 시점에서 NanoGPT의 MiniMax H3 Image Edit는 참조 이미지 한 장을 포함해 `1k`에서 이미지당 $0.03, `2k`에서 $0.09입니다. 참조 이미지가 한 장 늘 때마다 이미지당 $0.005가 추가됩니다. 지출한 금액은 NanoGPT 잔액에서 확인할 수 있습니다.

### 참조 이미지는 몇 장까지 쓸 수 있나요?

MiniMax H3 Image Edit는 1장에서 9장까지 받습니다. 다른 NanoGPT 모델은 각자 제한이 있으며, 모델 카탈로그에 나와 있습니다.

### 휴대폰에 있는 사진을 참조 이미지로 쓸 수 있나요?

Agent가 쓰려면 각 참조 이미지가 HTTPS 웹 주소에 있어야 합니다. 파일로 바로 연결되는 링크를 제공하는 이미지 호스팅 서비스에 사진을 올리고, 그 링크를 `REFERENCE_IMAGES`에 붙여 넣으세요. 사진이 PNG, JPEG, WebP 형식인지 확인하세요.

### 실제 인물의 사진을 써도 되나요?

본인 사진, 동의한 사람의 사진, 재사용이 허락된 라이선스의 이미지만 사용하세요. 보내는 모든 참조 이미지에는 NanoGPT와 MiniMax의 서비스 약관이 적용됩니다.

### 첫 번째 NanoGPT 이미지 Agent와 함께 쓸 수 있나요?

두 Agent는 같은 태그에 반응하는 별개의 Agent이므로, 한 캐릭터에는 한 번에 하나만 연결하세요. 같은 NanoGPT API 키는 둘 다 쓸 수 있습니다. [첫 번째 NanoGPT Agent](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/)는 텍스트만으로 이미지를 생성하고 더 저렴한 모델을 제공하며, 이 Agent는 인물을 일관되게 유지합니다.

### 참조 이미지는 비공개인가요?

참조 이미지와 이미지 프롬프트는 이미지마다 NanoGPT와 MiniMax로 전송됩니다. NanoGPT의 [개인정보처리방침](https://nano-gpt.com/legal/privacy-policy)에 요청을 처리하는 방식이 나와 있으며, 모델을 운영하는 회사는 자체 정책에 따라 데이터를 보관할 수 있습니다. 로컬 모델로 채팅한다면 나머지 대화는 기기에 남습니다.

### Python 인터프리터 미니 앱이 필요한가요?

아니요. Agent는 Layla 자체에서 JavaScript를 실행하는 _Eval_ 도구를 사용합니다.

### 인터넷 연결 없이 이 Agent를 사용할 수 있나요?

아니요. Agent는 참조 이미지를 다운로드하고 NanoGPT 서버를 호출합니다. 전적으로 휴대폰에서 실행되는 이미지 생성에는 [Layla에서 이미지 생성을 활성화하는 방법](/ko/how-to-enable-image-generation-in-layla/)에 설명된 로컬 모델 중 하나를 사용하세요.

## 마치며

참조 이미지 Agent는 Layla의 모든 이미지 생성 Agent와 같은 네 가지 요소를 사용합니다. 태그로 감싼 이미지 프롬프트를 요청하는 시스템 프롬프트, 그것을 잡아내는 정규식 트리거, 프롬프트를 이미지로 바꾸는 스크립트, 그리고 결과를 표시하는 *Display Image*입니다. 여기에 더해지는 것은 짧은 참조 이미지 목록과 이를 보내는 요청 필드 하나이며, 이것만으로 MiniMax H3 Image Edit가 캐릭터가 보내는 모든 이미지에서 같은 인물을 유지할 수 있습니다.

완전히 비공개인 오프라인 채팅과 이미지 생성에는 여전히 Layla의 로컬 모델이 알맞은 선택입니다. 이 Agent는 이미지를 기기에 두는 것보다 일관된 얼굴이 더 중요하고, 연결과 이미지당 비용을 감수할 수 있을 때의 선택지입니다.

## Agent 다운로드

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent 파일</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Agent 미니 앱의 <em>Import</em> 버튼으로 가져오고 API 키와 참조 이미지를 추가한 다음 캐릭터에 연결하세요.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>다운로드</a>
</div>
