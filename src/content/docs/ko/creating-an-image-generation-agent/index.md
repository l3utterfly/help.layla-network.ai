---
title: "이미지 생성 AI 롤플레이: Layla에서 장면마다 그림 받기"
description: AI 캐릭터가 메시지마다 장면 그림을 보내게 하세요. Layla Agent가 응답마다 Stable Diffusion 프롬프트를 추가하며, Android에서 오프라인으로 작동합니다.
category: Image generation
order: 30
keywords:
  - 이미지 생성 AI 롤플레이
  - 이미지를 생성하는 AI 채팅
  - 메시지마다 그림을 보내는 AI 채팅
  - 사진을 보내는 AI 챗봇
  - 채팅 자동 이미지 생성
  - AI 컴패니언 이미지
  - AI 캐릭터 이미지 생성기
  - 오프라인 AI 롤플레이 이미지
  - Android 오프라인 AI 이미지 생성
  - Stable Diffusion 프롬프트
  - stable_diffusion_prompt 태그
  - SillyTavern 이미지 생성 대안
  - GBNF 문법
  - llama.cpp 문법
  - Structure Output 도구
  - Layla 이미지 생성 Agent
  - Layla Agents
lastUpdated: 2026-12-08
translationKey: creating-an-image-generation-agent
ai_translated: true
---

**이미지 생성 Agent는 AI 캐릭터가 모든 응답 끝에 현재 장면을 묘사하는 짧은 Stable Diffusion 프롬프트를 쓰게 하고, Layla가 그 프롬프트로 그림을 만들어 메시지 아래에 붙입니다.** 이 가이드에서는 Android용 AI 채팅 앱인 Layla에서 이 Agent를 만들어, 롤플레이나 컴패니언 채팅의 순간마다 그 장면의 이미지가 함께 나오게 합니다.

Agent가 직접 그림을 그리지는 않습니다. Agent는 모든 응답이 정해진 형식의 이미지 프롬프트로 끝나도록 할 뿐이며, 나머지는 Layla 자체의 이미지 생성이 처리합니다. 휴대폰에 로컬 채팅 모델과 이미지 모델이 있으면 대화 전체와 모든 그림이 인터넷 연결 없이 기기 안에 남습니다.

이 글의 첫 번째 부분에서는 Agent를 단계별로 설정합니다. 두 번째 부분에서는 각 응답의 형태를 정하는 문법, 이 방식이 작동하는 채팅 모델, 그리고 턴마다 그림을 받을 수 있을 만큼 이미지 생성을 빠르게 유지하는 방법을 설명합니다. 직접 만들고 싶지 않다면 완성된 파일을 다운로드해 가져와도 됩니다.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent 파일</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">파일에는 시스템 프롬프트, 트리거, 문법이 들어 있습니다. 캐릭터에 쓸 이미지 생성 모델은 따로 준비해야 합니다.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>다운로드</a>
</div>

다음은 채팅에서 Agent가 작동하는 모습입니다. 캐릭터의 응답이 산길을 묘사하고, 그 아래 그림이 같은 장면을 보여 줍니다.

![폭포가 있는 산 장면의 생성 이미지가 표시된 채팅.](./image-agent-in-action.jpg)

## 메시지마다 이미지를 생성하는 이유

- **이야기에 그림이 생깁니다.** AI 롤플레이에서는 응답마다 장면이 새로운 곳으로 이동합니다. 장면마다 그림이 있으면 채팅이 글자만 가득한 화면이 아니라 삽화가 들어간 이야기처럼 읽힙니다.
- **그림이 대화를 따라갑니다.** 캐릭터가 방금 일어난 일을 바탕으로 이미지 프롬프트를 쓰므로, 이미지가 해당 응답과 맞아떨어집니다. 따로 요청하거나 장면을 직접 묘사할 필요가 없습니다.
- **완전히 오프라인으로 실행할 수 있습니다.** 로컬 채팅 모델과 기기 내 이미지 모델을 함께 쓰면 메시지와 그림이 휴대폰 밖으로 나가지 않습니다. 기기에서 생성하는 이미지에는 이미지당 요금이 없습니다.
- **Layla가 지원하는 모든 이미지 모델과 작동합니다.** Agent는 프롬프트만 만들므로, [Layla에서 오프라인 AI 이미지 생성 활성화하기](/ko/how-to-enable-image-generation-in-layla/)에 나오는 Stable Diffusion, SDXL, FLUX 등의 모델이나 Layla Cloud 모델을 쓸 수 있습니다.
- **구성이 작습니다.** Agent는 시스템 프롬프트, 트리거 하나, 도구 하나로 이루어지며, 관리할 코드가 없습니다.
- **어떤 캐릭터와도 작동합니다.** 지시가 Agent 안에 있으므로 Agent를 연결하기만 하면 됩니다. 캐릭터마다 설명을 편집할 필요가 없습니다.

## 이미지 생성 Agent 작동 방식

메시지마다 세 가지 요소가 함께 작동합니다.

```text
메시지를 보낸다
  -> Agent의 트리거가 메시지와 일치한다
  -> Structure Output 도구가 캐릭터의 응답에 문법을 설정한다
  -> 캐릭터가 <stable_diffusion_prompt> 태그로 끝나는 응답을 쓴다
  -> Layla의 이미지 생성이 태그를 그림으로 바꾼다
```

1. **Agent의 시스템 프롬프트**는 언어 모델에게 각 응답 끝에 장면 묘사를 `<stable_diffusion_prompt></stable_diffusion_prompt>` 태그 안에 쓰라고 알려 주고, 그 묘사에 무엇이 들어가야 하는지도 알려 줍니다. Layla는 이 내용을 Agent가 연결된 모든 캐릭터의 시스템 프롬프트에 추가합니다.
2. **Agent의 트리거**는 내가 보내는 모든 메시지에서 실행됩니다. 유일한 도구인 *Structure Output*은 캐릭터의 다음 응답에 문법을 붙입니다. 문법은 응답을 시스템 프롬프트가 요구하는 형태, 즉 텍스트 한 문단, 빈 줄, 그리고 태그로 강제합니다. 이렇게 하면 태그가 항상 존재하고 항상 올바른 형태가 됩니다.
3. **Layla에 내장된 이미지 생성**은 모든 응답에서 `<stable_diffusion_prompt>` 태그를 찾습니다. 태그를 찾으면 캐릭터의 이미지 모델로 이미지를 생성해 메시지에 첨부합니다.

시스템 프롬프트와 문법은 서로를 보완합니다. 시스템 프롬프트는 모든 모델이 이해할 수 있는 말로 작업을 설명합니다. 문법은 형식을 강제하지만, [문법이 적용되는 채팅 모델](#문법이-적용되는-채팅-모델)에서 설명하듯이 문법을 지원하는 모델에서만 작동합니다.

## 준비물

- _Agent_ 미니 앱. Agent를 사용해 본 적이 없다면 먼저 [Layla에서 Agent, Function 및 Tool Calling을 활성화하는 방법](/ko/how-to-enable-agents-functions-and-tool-calling-in-layla/)을 읽어 보세요.
- Local Dream 미니 앱에서 다운로드했거나 Layla Cloud에서 제공하는 이미지 생성 모델.
- 편집할 수 있는 캐릭터. 캐릭터의 설명은 바꾸지 않고 이미지 모델과 에이전트 목록만 바꿉니다. 캐릭터 편집기는 [Layla에서 사용자 지정 AI 캐릭터를 만드는 방법](/ko/how-do-i-create-custom-characters/)에서 설명합니다.
- 가능하면 로컬 GGUF 채팅 모델. 그래야 문법이 적용됩니다.

## 1단계: 이미지 생성 모델 선택하기

Layla는 캐릭터에 이미지 생성 모델이 있을 때만 태그로 이미지를 생성합니다.

1. 캐릭터 편집기를 열고 **고급** 탭으로 이동합니다.
2. **출력** 아래에서 **이미지 생성**을 누르고 **모델 선택** 목록에서 모델을 고릅니다.
3. **저장**을 누릅니다.

자체 이미지 모델이 없는 캐릭터는 **설정** → **추론 설정** → **이미지 생성**의 기본 모델을 사용합니다. 어느 쪽이든 모델을 먼저 Local Dream에서 다운로드해야 하며, 클라우드 모델이라면 Layla Cloud에 로그인되어 있어야 합니다. 이 화면의 모든 옵션은 [캐릭터별 이미지 생성 설정](/ko/how-to-enable-image-generation-in-layla/#캐릭터별-이미지-생성-설정)에서 설명합니다.

휴대폰에 지원되는 Snapdragon 칩이 있다면 NPU 모델을 고르세요. 메시지마다 그림을 받는다는 것은 턴마다 이미지를 한 장씩 만든다는 뜻이며, NPU 모델은 대개 CPU보다 훨씬 빠릅니다. 여기서 속도가 평소보다 더 중요한 이유는 [이미지 생성 속도 유지하기](#이미지-생성-속도-유지하기)에서 설명합니다.

## 2단계: 새 Agent 만들기

_Agent_ 미니 앱을 엽니다. 새 Agent를 가장 빠르게 시작하는 방법은 기존 Agent를 복제한 뒤 내용을 바꾸는 것입니다.

1. 아무 Agent 카드에서 **더 보기**를 선택한 다음 **복제**를 선택합니다.
2. 복사본에서 **편집**을 선택합니다. Agent의 세부 정보, 트리거, 도구 흐름이 있는 _에이전트 편집_ 화면이 열립니다.
3. 복사본의 기존 트리거는 각 트리거의 휴지통 아이콘으로, 각 도구는 **도구 제거**로 삭제해 빈 Agent에서 시작합니다.
4. **이름**에 `Generate image for each scene` 같은 이름을, **설명**에 직접 참고할 설명을 입력합니다.

만드는 단계를 건너뛰고 싶다면 이 글의 Agent 파일을 다운로드하고 _Agent_ 미니 앱 위쪽의 **가져오기** 버튼으로 가져오세요. 그런 다음 [6단계](#6단계-캐릭터에-agent-연결하기)부터 진행합니다. 가져온 Agent는 꺼진 상태로 시작하므로 카드의 스위치를 켜세요.

## 3단계: 시스템 프롬프트 작성하기

**시스템 프롬프트** 필드에는 캐릭터에게 이미지 프롬프트를 쓰라고 알려 주는 지시가 들어갑니다. Layla는 이 내용을 Agent가 연결된 모든 캐릭터의 시스템 프롬프트 끝에 추가하므로, 한 번만 쓰면 어떤 캐릭터와도 작동합니다. 필드에 다음을 붙여 넣습니다.

```text
End every reply with an image prompt that describes the current scene. After your reply, leave a blank line and write one tag:

<stable_diffusion_prompt>image prompt</stable_diffusion_prompt>

Write the image prompt in English on one line, as comma-separated keywords, under 50 words. Describe only what can be seen at this moment: the characters in the scene, their appearance, pose, expression and clothing, the setting, the lighting, the camera framing and the art style. Write your reply itself as one paragraph, and write nothing after the closing tag.
```

각 부분에는 이유가 있습니다.

- **태그와 빈 줄**은 [5단계](#5단계-structure-output-도구-추가하기)의 문법이 강제하는 형태를 정확히 묘사합니다. 문법이 기대하는 것과 같은 형식을 안내받은 모델은 문장 중간에 억지로 형식에 맞춰지는 대신 자연스럽게 그 형식으로 씁니다.
- **영어로 쓴 쉼표 구분 키워드**는 Stable Diffusion 1.5와 SDXL 모델에 알맞습니다. 이 모델들은 영어 캡션으로 학습되었으며 짧은 키워드 목록에 가장 잘 반응합니다.
- **한 줄, 한 문단, 태그 뒤에는 아무것도 쓰지 않기**는 문법과 맞춘 것입니다. 문법은 응답이나 프롬프트 안의 줄바꿈을 허용하지 않으며, 닫는 태그에서 응답을 끝냅니다.
- **50단어 미만**으로 하면 프롬프트가 이미지 모델이 읽는 범위 안에 들어갑니다. Stable Diffusion 1.5와 SDXL의 텍스트 인코더는 최대 77토큰까지 읽는데, 이는 쉼표를 포함해 키워드 약 50개에 해당하며 나머지는 무시될 수 있습니다.
- **보이는 것만** 묘사하게 하면 생각, 소리, 대사가 프롬프트에 들어가지 않습니다. 이미지 모델은 이런 것을 그릴 수 없기 때문입니다.

시스템 프롬프트는 [문법이 적용되는 채팅 모델](#문법이-적용되는-채팅-모델)에서 설명하는, 문법을 무시하는 모델에서도 중요합니다. 그런 모델에서는 시스템 프롬프트만이 캐릭터가 태그를 추가하게 만듭니다.

## 4단계: 트리거 추가하기

_Triggers_ 아래에서 트리거를 추가하고 트리거 종류 목록에서 **정규식**을 선택합니다. 다음과 같이 설정합니다.

- **정규식**: 마침표 하나.

  ```text
  .
  ```

- **에이전트 출력과 일치**: 끈 상태로 둡니다. 그러면 트리거가 내 메시지를 확인하므로, 캐릭터가 응답하기 전에 Agent가 실행됩니다. 문법은 바로 이때 적용되어 있어야 합니다.
- **그룹**: 트리거가 하나뿐이면 그룹은 아무 차이가 없습니다. Agent 파일은 *OR*를 사용합니다.

정규식에서 `.`은 아무 문자 하나와 일치합니다. 문자가 하나 이상 들어 있는 모든 메시지가 이 패턴과 일치하므로, 내가 보내는 모든 메시지에서 Agent가 실행됩니다.

## 5단계: Structure Output 도구 추가하기

_도구 흐름_ 아래에서 **도구 추가**를 선택하고 **Structure Output**을 고릅니다. *입력 모드*는 **고정 입력**으로 두고, `grammar` 필드에 다음을 붙여 넣습니다.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

백슬래시를 포함해 표시된 그대로 입력하세요. `\n`은 문법에서 줄바꿈을 나타내는 표기이므로 두 글자 그대로 두어야 합니다. 각 부분은 [문법이 응답의 형태를 정하는 방식](#문법이-응답의-형태를-정하는-방식)에서 설명합니다.

*고정 입력*은 문법이 적힌 그대로 사용된다는 뜻입니다. 다른 모드인 *AI가 결정*은 언어 모델에게 도구의 입력을 직접 쓰게 하는데, 이 Agent에는 필요하지 않습니다.

**변경 사항 저장**을 선택합니다. Agent 목록으로 돌아가 Agent 카드의 스위치가 켜져 있는지 확인하세요.

## 6단계: 캐릭터에 Agent 연결하기

Layla에서 Agent는 캐릭터마다 따로 연결하며, 시스템 프롬프트는 Agent가 연결된 캐릭터에만 전달됩니다.

1. 캐릭터 편집기에서 **고급** 탭으로 이동합니다.
2. **에이전트**를 눌러 **에이전트 선택**을 열고 이미지 생성 Agent를 선택합니다.
3. **저장**을 누릅니다.

기본 제공 캐릭터인 Layla는 활성화된 모든 Agent를 사용하므로, Layla에서는 Agent 카드의 스위치만 켜면 됩니다. 이는 Agent가 켜져 있는 동안 Layla도 시스템 프롬프트를 받으며, Layla의 응답마다 그림이 붙는다는 뜻이기도 합니다. 그림 없이 Layla와 채팅하고 싶을 때는 Agent를 끄세요.

## 7단계: 채팅하기

캐릭터와 채팅을 시작하고 메시지를 보냅니다. 응답은 평소처럼 도착하며, 응답이 끝나면 Layla가 이미지를 생성해 메시지 아래에 첨부합니다. 이후 보내는 모든 메시지에서 똑같이 동작합니다.

## 문법이 응답의 형태를 정하는 방식

문법은 언어 모델이 쓸 수 있는 내용을 제한하는 규칙의 모음입니다. Layla는 llama.cpp의 [GBNF 형식](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)을 사용합니다. 문법이 활성화되어 있는 동안 모델은 규칙에 맞는 응답을 유지하는 단어만 고를 수 있으므로, 응답은 항상 문법이 묘사하는 형태가 됩니다.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root`는 응답 전체입니다. 응답은 `fragment`, 빈 줄과 여는 태그, 또 하나의 `fragment`, 닫는 태그 순서여야 합니다. 따옴표 안의 텍스트는 적힌 그대로 나와야 합니다.
- `fragment`는 줄바꿈이 아닌 문자 하나 이상입니다. `[^\r\n]`은 "캐리지 리턴이나 라인 피드를 제외한 모든 문자"를, `+`는 "하나 이상"을 뜻합니다.
- `root`가 닫는 태그로 끝나므로 응답도 거기서 끝납니다. 모델은 이미지 프롬프트 뒤에 아무것도 덧붙일 수 없습니다.

결과는 한 문단 뒤에 태그가 오는 응답입니다. 예를 들면 다음과 같습니다.

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

문법은 형식을 정할 뿐 내용을 정하지는 않습니다. 태그 안에 들어갈 내용은 Agent의 시스템 프롬프트에서 나오며, 그래서 둘 다 필요합니다.

`fragment` 때문에 응답 자체에 줄바꿈을 넣을 수 없다는 부작용이 있어, 모든 응답이 한 문단이 됩니다. 여러 문단을 허용하는 문법은 [Agent 사용자 지정](#agent-사용자-지정)에 있습니다.

## 문법이 적용되는 채팅 모델

Layla는 llama.cpp에서 실행되는 로컬 GGUF 모델에만 문법을 적용합니다. 그 경우에도 도구가 포함된 요청에서는 문법이 빠집니다. 캐릭터에 모델이 도구로 호출할 수 있는 Agent가 함께 연결되어 있으면 이런 요청이 됩니다.

| 채팅 모델                                   | 문법 적용 | 결과                                                             |
| ------------------------------------------- | --------- | ---------------------------------------------------------------- |
| 로컬 GGUF 모델                              | 예        | 모든 응답이 태그로 끝납니다.                                     |
| 로컬 GGUF 모델, 도구 호출 Agent 사용 시     | 아니요    | 모델이 Agent의 시스템 프롬프트를 따르며, 대개 태그를 추가합니다. |
| Layla Cloud, 온라인 API 또는 LiteRT-LM 모델 | 아니요    | 모델이 Agent의 시스템 프롬프트를 따르며, 대개 태그를 추가합니다. |

문법이 없어도 성능이 좋은 모델은 대부분 시스템 프롬프트가 요청하는 대로 태그를 추가하지만, 작은 모델은 가끔 태그를 빠뜨릴 수 있습니다. 응답에 태그가 없으면 Layla는 그 메시지에 이미지를 생성하지 않습니다.

## 이미지 생성 속도 유지하기

Layla는 이미지 모델에 메모리를 내주기 위해 이미지를 생성하는 동안 채팅 모델을 내리고, 다음 메시지를 보낼 때 다시 불러옵니다. 응답마다 그림을 받으면 턴마다 이 두 과정이 일어나므로, 메시지 사이의 시간은 이미지 생성 시간에 채팅 모델을 불러오는 시간을 더한 만큼이 됩니다.

- **NPU를 사용하세요.** 지원되는 Snapdragon 칩이 있는 휴대폰에서 NPU 이미지 모델은 대개 이미지 한 장에 몇 초가 걸리며, 같은 모델을 CPU에서 실행할 때보다 훨씬 빠릅니다.
- **더 작은 채팅 모델을 사용하세요.** 작은 GGUF 모델은 이미지를 만든 뒤 더 빨리 다시 불러옵니다.
- **단계 수를 줄이거나 크기를 줄이세요.** 그 장단점은 [Layla에서 오프라인 AI 이미지 생성 활성화하기](/ko/how-to-enable-image-generation-in-layla/#생성-설정-프롬프트-단계-cfg-시드)의 이미지 생성 설정에서 설명합니다.
- **Layla Cloud를 사용하세요.** 클라우드 이미지 모델을 쓰면 휴대폰이 그 작업을 하지 않아도 됩니다. 이미지마다 요금제의 월간 사용량에서 차감되며, 메시지마다 이미지를 만들면 사용량이 더 빨리 소진됩니다.

## Agent 사용자 지정

- **여러 문단 허용하기.** 문법을 다음 버전으로 바꾸고, 시스템 프롬프트에서 "Write your reply itself as one paragraph"를 삭제하세요. 응답에 줄바꿈을 넣을 수 있지만 `<` 문자는 쓸 수 없으며, 이미지 프롬프트는 한 줄이어야 합니다.

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **캐릭터의 외모를 일관되게 유지하기.** 언어 모델은 프롬프트를 매번 처음부터 쓰므로, 이미지마다 캐릭터가 다르게 보일 수 있습니다. **Core Info** 탭에 있는 캐릭터의 **시나리오**에 캐릭터의 고정된 특징을 적으세요. 예를 들면 "Always begin the image prompt with: a woman in her late twenties, short red hair, green eyes, freckles"(이미지 프롬프트를 항상 이렇게 시작한다: 20대 후반 여성, 짧은 빨간 머리, 초록 눈, 주근깨)입니다. Agent의 시스템 프롬프트는 모든 캐릭터에 적용되므로, 한 캐릭터에만 해당하는 특징은 Agent가 아니라 그 캐릭터에 적으세요. **고급** 탭에서 **캐릭터 프로필 이미지를 기반으로 이미지 생성**을 켤 수도 있습니다. 이미지-이미지 생성을 지원하는 모델에서는 모든 이미지가 프로필 사진에서 시작됩니다.
- **화풍 고정하기.** 시스템 프롬프트에서 "and the art style"을 고정된 스타일로 바꾸세요. 예를 들어 "and always end with: watercolor illustration, soft colors"(항상 끝에 수채화 일러스트, 부드러운 색감을 붙인다)로 바꾸면 모든 그림의 화풍이 맞춰집니다. 캐릭터마다 다른 화풍을 쓰려면 대신 캐릭터의 **시나리오**에 스타일을 적으세요.
- **최신 이미지 모델에는 문장으로 쓰기.** FLUX와 Z-Image는 키워드 목록보다 완전한 문장을 더 잘 따릅니다. 이런 모델에는 "as comma-separated keywords, under 50 words"를 "as two or three plain sentences"(평범한 문장 두세 개로)로 바꾸세요.
- **풍경 대신 캐릭터에 집중하기.** 시스템 프롬프트에서 "Describe only what can be seen"으로 시작하는 문장을 "Describe what {{char}} looks like right now: pose, expression, clothing and surroundings."(지금 {{char}}의 모습을 묘사한다: 자세, 표정, 옷차림, 주변 환경) 같은 문장으로 바꾸세요. Layla는 `{{char}}`를 캐릭터의 이름으로 바꿉니다.
- **일부 메시지에만 적용하기.** 요청할 때만 그림을 받으려면 `.` 트리거를 내가 쓰는 단어와 일치하는 정규식으로 바꾸세요. 예를 들면 `/picture|photo|show me/i`입니다. 그러면 문법은 그 메시지에만 적용되지만, 시스템 프롬프트는 여전히 모든 메시지와 함께 전송됩니다. 시스템 프롬프트의 첫 문장을 "When {{user}} asks for a picture, end your reply with an image prompt that describes the scene."({{user}}이(가) 그림을 요청하면 응답 끝에 장면을 묘사하는 이미지 프롬프트를 쓴다)로 바꾸세요. 그렇지 않으면 캐릭터가 여전히 모든 응답에 태그를 추가합니다.
- **클라우드 이미지 Agent 사용하기.** [NanoGPT](/ko/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/ko/how-to-use-the-openrouter-image-generation-agent/), [Nano Banana](/ko/how-to-use-the-google-nano-banana-image-generation-agent/) Agent는 같은 `<stable_diffusion_prompt>` 태그를 읽어 온라인 이미지 서비스로 보냅니다. 그중 하나를 이 Agent와 함께 연결하고 이미지 모델을 **이미지 생성 없음**으로 설정하면 이미지가 두 장 나오지 않습니다. 이 경우 그림마다 해당 서비스의 잔액에서 요금이 차감됩니다.

## 문제 해결

### 캐릭터는 응답하는데 이미지가 나타나지 않습니다

캐릭터에 이미지 생성 모델이 있는지 또는 추론 설정에 기본 모델이 설정되어 있는지, 그리고 그 모델을 Local Dream에서 다운로드했는지 확인하세요. Layla Cloud 모델이라면 로그인되어 있는지 확인하세요. 응답에 `<stable_diffusion_prompt>` 태그가 아예 없다면 다음 질문을 참고하세요.

### 응답에 이미지 프롬프트 태그가 없습니다

Agent가 실행되지 않았거나 문법이 적용되지 않았습니다. Agent의 스위치가 켜져 있는지, 캐릭터의 **에이전트** 목록에서 Agent가 선택되어 있는지 확인하세요. 클라우드 모델, LiteRT-LM 모델, 또는 도구 호출 Agent가 연결된 로컬 모델로 채팅하고 있다면 문법이 적용되지 않으므로, 태그가 나올지는 시스템 프롬프트에만 달려 있습니다. Agent의 **시스템 프롬프트** 필드에 [3단계](#3단계-시스템-프롬프트-작성하기)의 텍스트가 들어 있는지 확인하세요. 이 가이드의 이전 버전으로 Agent를 만들었다면 이 필드는 비어 있고, 지시는 대신 캐릭터의 **시나리오**에 들어 있습니다. 시스템 프롬프트를 Agent에 붙여 넣으세요. 그러면 캐릭터에서 이전 지시를 삭제해도 됩니다.

### 모든 응답이 한 문단입니다

줄바꿈을 허용하지 않는 `fragment ::= [^\r\n]+`의 효과입니다. [Agent 사용자 지정](#agent-사용자-지정)에 있는 여러 문단용 문법을 사용하세요.

### 메시지마다 이미지가 두 장 나옵니다

NanoGPT나 OpenRouter Agent처럼 `<stable_diffusion_prompt>`에 반응하는 다른 Agent가 캐릭터에 연결되어 있는데, Layla 자체의 이미지 생성도 켜져 있는 상태입니다. 둘 중 하나만 남기세요.

### 응답을 기다리는 시간이 깁니다

Layla는 이미지를 만들 때마다 채팅 모델을 다시 불러옵니다. [이미지 생성 속도 유지하기](#이미지-생성-속도-유지하기)를 참고하세요.

## 자주 묻는 질문

### AI 캐릭터가 메시지마다 그림을 보내게 하려면 어떻게 하나요?

캐릭터에 이미지 생성 모델을 지정하고 이 Agent를 연결하세요. Agent의 시스템 프롬프트는 캐릭터에게 각 응답 끝에 `<stable_diffusion_prompt>` 태그 안에 장면 묘사를 쓰라고 요청하고, 문법은 태그가 반드시 들어가게 하며, Layla는 그 태그로 이미지를 생성합니다.

### 이미지 생성 AI 롤플레이는 오프라인에서도 되나요?

예. 로컬 GGUF 채팅 모델과 Local Dream에서 다운로드한 이미지 모델을 쓰면 응답과 그림 모두 인터넷 연결 없이 휴대폰에서 생성됩니다.

### Layla Cloud나 온라인 API 모델에서도 작동하나요?

예. 다만 이런 모델에는 문법이 적용되지 않으므로, 태그가 나올지는 모델이 Agent의 시스템 프롬프트를 따르는지에 달려 있습니다. 성능이 좋은 모델은 대부분 이를 따릅니다.

### 비용이 드나요?

휴대폰에서 생성하는 이미지에는 이미지당 비용이 없습니다. Layla Cloud 이미지 모델은 요금제의 월간 사용량에서 차감되며, 메시지 하나에 이미지 한 장이 쓰입니다.

### 몇 메시지마다 한 번씩만 그림을 받을 수 있나요?

메시지 수로는 할 수 없습니다. [Agent 사용자 지정](#agent-사용자-지정)에서 설명하듯이, 메시지에 특정 단어가 있을 때만 Agent가 실행되도록 트리거를 바꿀 수 있습니다. 캐릭터의 **무작위로 이미지 보내기** 옵션을 쓰면 이 Agent 없이도 가끔씩 그림을 받을 수 있습니다.

### SillyTavern의 이미지 생성과 비슷한가요?

비슷한 일을 합니다. SillyTavern의 Image Generation 확장 기능은 언어 모델에게 이미지 프롬프트를 요청한 뒤 이미지 백엔드로 보냅니다. Layla에서는 캐릭터가 응답의 일부로 프롬프트를 쓰며, 이미지는 휴대폰이나 Layla Cloud에서 생성되므로 따로 실행할 서버가 없습니다.

### 어떤 이미지 모델을 써야 하나요?

메시지마다 그림을 받으려면 속도가 가장 중요합니다. 휴대폰에 지원되는 Snapdragon NPU가 있다면 NPU 모델을 쓰세요. 그렇지 않다면 SD 1.5 모델이 다운로드 크기가 가장 작고 대부분의 최신 휴대폰에서 실행됩니다. 모델 비교는 [지원 모델: Stable Diffusion, SDXL, FLUX, Z-Image 등](/ko/how-to-enable-image-generation-in-layla/#지원-모델-stable-diffusion-sdxl-flux-z-image-등)에 있습니다.

### 문법을 다른 형식에도 쓸 수 있나요?

예. *Structure Output*은 모든 GBNF 문법을 받으므로, 같은 방법으로 [역할극 Agent를 만드는 방법](/ko/how-to-create-a-roleplay-agent/)에 나오는 행동과 대사 형식 같은 다른 형식도 강제할 수 있습니다.

## 마치며

이미지 생성 Agent는 시스템 프롬프트, 트리거 하나, 문법 하나로 이루어집니다. 시스템 프롬프트가 연결된 모든 캐릭터에게 장면 묘사를 요청하고, 문법은 모든 응답이 그 묘사를 담은 `<stable_diffusion_prompt>` 태그로 끝나게 하며, Layla의 이미지 생성이 그것을 그림으로 바꿉니다. 로컬 채팅 모델과 기기 내 이미지 모델을 함께 쓰면, 장면마다 그림이 붙는 AI 롤플레이를 전적으로 Android 휴대폰에서 즐길 수 있습니다.

## Agent 다운로드

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent 파일</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Agent 미니 앱의 <em>가져오기</em> 버튼으로 가져온 다음 캐릭터에 연결하세요.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>다운로드</a>
</div>
