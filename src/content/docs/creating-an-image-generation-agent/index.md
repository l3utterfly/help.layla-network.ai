---
title: "AI roleplay with image generation: a picture of every scene in Layla"
description: Make your AI character send a picture of the scene after every message. A Layla Agent adds a Stable Diffusion prompt to each reply, offline on Android.
category: Image generation
order: 30
keywords:
  - AI roleplay with image generation
  - AI chat that generates images
  - AI chat with a picture after every message
  - AI chatbot that can send pictures
  - automatic image generation in chat
  - AI companion images
  - AI character image generator
  - offline AI roleplay with images
  - offline AI image generation on Android
  - Stable Diffusion prompt
  - stable_diffusion_prompt tag
  - SillyTavern image generation alternative
  - GBNF grammar
  - llama.cpp grammar
  - Structure Output tool
  - Layla image generation Agent
  - Layla Agents
lastUpdated: 2026-12-08
---

**An image generation Agent makes your AI character end every reply with a short Stable Diffusion prompt that describes the current scene, and Layla turns that prompt into a picture below the message.** This guide builds that Agent in Layla, an AI chat app for Android, so a roleplay or companion chat comes with an image of each moment as it happens.

The Agent does not draw anything itself. It makes sure every reply ends with an image prompt in a fixed format, and Layla's own image generation does the rest. With a local chat model and an image model on your phone, the whole conversation and every picture stay on your device, with no internet connection.

The first part of this article sets the Agent up step by step. The second part explains the grammar that shapes each reply, which chat models it works with, and how to keep image generation fast enough for a picture on every turn. If you would rather not build the Agent yourself, download the finished file and import it.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent file</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">The file includes the system prompt, trigger and grammar. You will still need an image generation model for your character.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Download</a>
</div>

Here is the Agent in a chat. The character's reply describes a mountain path, and the picture below it shows the same scene:

![Chat showing a generated image of a mountain scene with a waterfall.](./image-agent-in-action.jpg)

## Why generate an image after every message?

- **The story has pictures.** In AI roleplay, each reply moves the scene somewhere new. A picture of every scene makes the chat read more like an illustrated story than a wall of text.
- **The picture follows the conversation.** The character writes the image prompt from what has just happened, so the image matches the reply it belongs to. You do not have to ask for it or describe the scene yourself.
- **It can run fully offline.** Pair a local chat model with an on-device image model, and no message or picture leaves your phone. There is no per-image charge for images generated on your device.
- **It works with any image model Layla supports.** The Agent only produces the prompt, so you can use any Stable Diffusion, SDXL, FLUX or other model from [How to enable offline AI image generation in Layla](/how-to-enable-image-generation-in-layla/), or a Layla Cloud model.
- **It is small.** The Agent has a system prompt, one trigger and one tool, with no code to maintain.
- **It works with any character.** The instruction lives in the Agent, so attaching the Agent is enough. You do not have to edit each character's description.

## How the image generation Agent works

Three pieces work together on every message:

```text
You send a message
  -> the Agent's trigger matches it
  -> the Structure Output tool sets a grammar for the character's reply
  -> the character replies, ending with a <stable_diffusion_prompt> tag
  -> Layla's image generation turns the tag into a picture
```

1. **The Agent's system prompt** tells the language model to finish each reply with a description of the scene inside `<stable_diffusion_prompt></stable_diffusion_prompt>` tags, and what that description should contain. Layla adds it to the system prompt of every character the Agent is attached to.
2. **The Agent's trigger** runs on every message you send. Its only tool, _Structure Output_, attaches a grammar to the character's next reply. The grammar forces the reply into the shape the system prompt asks for: one paragraph of text, a blank line, then the tag. This makes sure the tag is always there and always well formed.
3. **Layla's built-in image generation** watches every reply for a `<stable_diffusion_prompt>` tag. When it finds one, it generates the image with the character's image model and attaches it to the message.

The system prompt and the grammar back each other up. The system prompt explains the task in words, which every model understands. The grammar enforces the format, but only on models that support grammars, as explained in [Which chat models the grammar works with](#which-chat-models-the-grammar-works-with).

## What you need

- The _Agents_ mini-app. If you have not used Agents before, read [How to enable Agents, Functions, and Tool-calling in Layla](/how-to-enable-agents-functions-and-tool-calling-in-layla/) first.
- An image generation model, either downloaded in the Local Dream mini-app or from Layla Cloud.
- A character you can edit. You only change its image model and its Agents list, not its description. [How to create custom characters](/how-do-i-create-custom-characters/) covers the character editor.
- Ideally, a local GGUF chat model, so the grammar is enforced.

## Step 1: Choose an image generation model

Layla only generates an image from the tag if the character has an image generation model.

1. Open the character editor and go to the **Advanced** tab.
2. Under **OUTPUT**, tap **Image generation** and choose a model from the **Select Model** list.
3. Tap **Save**.

A character without its own image model uses the default from **Settings** → **Inference Settings** → **Image Generation**. Either way, the model must be downloaded in Local Dream first, or you must be signed in to Layla Cloud for a cloud model. [Configure image generation for each character](/how-to-enable-image-generation-in-layla/#configure-image-generation-for-each-character) explains every option on that screen.

If your phone has a supported Snapdragon chip, choose an NPU model. A picture after every message means one image per turn, and NPU models are usually much faster than the CPU. [Keep image generation fast](#keep-image-generation-fast) explains why speed matters more here than usual.

## Step 2: Create a new Agent

Open the _Agents_ mini-app. The quickest way to start a new Agent is to copy an existing one and replace its contents:

1. On any Agent's card, select **More**, then **Duplicate**.
2. On the copy, select **Edit**. The _Edit Agent_ screen opens with the Agent's details, its triggers and its tool flow.
3. Remove the copy's existing triggers with the trash icon on each one, and remove each of its tools with **Remove tool**, so you start with an empty Agent.
4. Fill in the **Name**, such as `Generate image for each scene`, and a **Description** for your own reference.

If you would rather skip the building steps, download the Agent file from this article and use the **Import** button at the top of the _Agents_ mini-app instead. Then continue at [Step 6](#step-6-attach-the-agent-to-your-character). An imported Agent starts switched off, so turn on the switch on its card.

## Step 3: Write the system prompt

The **System Prompt** field holds the instruction that tells the character to write the image prompt. Layla adds it to the end of the system prompt of every character the Agent is attached to, so you write it once and it works with any character. Paste this into the field:

```text
End every reply with an image prompt that describes the current scene. After your reply, leave a blank line and write one tag:

<stable_diffusion_prompt>image prompt</stable_diffusion_prompt>

Write the image prompt in English on one line, as comma-separated keywords, under 50 words. Describe only what can be seen at this moment: the characters in the scene, their appearance, pose, expression and clothing, the setting, the lighting, the camera framing and the art style. Write your reply itself as one paragraph, and write nothing after the closing tag.
```

Each part of it has a reason:

- **The tag and the blank line** describe exactly the shape that the grammar in [Step 5](#step-5-add-the-structure-output-tool) enforces. A model that is told the same format the grammar expects writes it naturally, instead of being forced into it mid-sentence.
- **English, comma-separated keywords** suit Stable Diffusion 1.5 and SDXL models, which were trained on English captions and respond best to short keyword lists.
- **One line, one paragraph and nothing after the tag** match the grammar, which does not allow line breaks inside the reply or the prompt, and ends the reply at the closing tag.
- **Under 50 words** keeps the prompt inside what the image model reads. The text encoder of Stable Diffusion 1.5 and SDXL reads at most 77 tokens, which is about 50 keywords with their commas, and may ignore the rest.
- **Only what can be seen** keeps thoughts, sounds and dialogue out of the prompt, since the image model cannot draw them.

The system prompt also matters on models that ignore the grammar, described in [Which chat models the grammar works with](#which-chat-models-the-grammar-works-with). There it is the only thing that makes the character add the tag.

## Step 4: Add the trigger

Under _Triggers_, add a trigger and choose **Regex** from the list of trigger types. Configure it like this:

- **Regex**: a single full stop.

  ```text
  .
  ```

- **Match on agent output**: leave this off. The trigger then checks your messages, so the Agent runs before the character replies, which is when the grammar has to be in place.
- **Group**: with only one trigger, the group makes no difference. The Agent file uses _OR_.

In a regular expression, `.` matches any single character. Every message that contains at least one character matches it, so the Agent runs on every message you send.

## Step 5: Add the Structure Output tool

Under _Tools flow_, select **Add tool** and choose **Structure Output**. Leave _Input mode_ on **Fixed inputs**, and paste this into the `grammar` field:

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

Type it exactly as shown, including the backslashes. `\n` is how the grammar writes a line break, so it must stay as two characters. [How the grammar shapes each reply](#how-the-grammar-shapes-each-reply) explains each part.

_Fixed inputs_ means the grammar is used exactly as written. The other mode, _AI decides_, would ask the language model to write the tool's input itself, which is not what this Agent needs.

Select **Save changes**. Back in the Agent list, make sure the switch on the Agent's card is on.

## Step 6: Attach the Agent to your character

Agents in Layla are attached to each character separately, and the system prompt only reaches the characters the Agent is attached to:

1. In the character editor, go to the **Advanced** tab.
2. Tap **Agents** to open **Select Agents**, and select the image generation Agent.
3. Tap **Save**.

The built-in Layla character uses every enabled Agent, so for Layla the switch on the Agent's card is enough. This also means Layla gets the system prompt and a picture after every reply while the Agent is switched on. Switch it off when you want to chat with Layla without images.

## Step 7: Chat

Start a chat with the character and send a message. The reply arrives as usual, and once it is finished Layla generates the image and attaches it below the message. Every message you send afterwards does the same.

## How the grammar shapes each reply

A grammar is a set of rules that limits what a language model can write. Layla uses llama.cpp's [GBNF format](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md). While a grammar is active, the model can only pick words that keep its reply valid under the rules, so the reply always has the shape the grammar describes.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root` is the whole reply. It must be a `fragment`, then a blank line and the opening tag, then another `fragment`, then the closing tag. Text in quotation marks must appear exactly as written.
- `fragment` is one or more characters that are not line breaks. `[^\r\n]` means "any character except a carriage return or a line feed", and `+` means "one or more".
- Because `root` ends with the closing tag, the reply ends there too. The model cannot add anything after the image prompt.

The result is a reply of one paragraph followed by the tag, for example:

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

The grammar decides the format, not the content. What goes inside the tag comes from the Agent's system prompt, which is why both are needed.

A side effect of `fragment` is that the reply itself cannot contain line breaks, so every reply is a single paragraph. [Customise the Agent](#customise-the-agent) has a version of the grammar that allows several paragraphs.

## Which chat models the grammar works with

Layla enforces grammars only for local GGUF models, which run on llama.cpp. Even then, the grammar is dropped from a request that carries tools, which happens when the character also has an Agent that the model can call as a tool.

| Chat model                                       | Grammar enforced | What happens                                                           |
| ------------------------------------------------ | ---------------- | ---------------------------------------------------------------------- |
| Local GGUF model                                 | Yes              | Every reply ends with the tag.                                         |
| Local GGUF model, with tool-calling Agents       | No               | The model follows the Agent's system prompt, and usually adds the tag. |
| Layla Cloud, an online API, or a LiteRT-LM model | No               | The model follows the Agent's system prompt, and usually adds the tag. |

Without the grammar, most capable models still add the tag because the system prompt asks for it, but a small model may forget it from time to time. When a reply has no tag, Layla generates no image for that message.

## Keep image generation fast

Layla unloads the chat model while it generates an image, to free memory for the image model, and loads it again when you send your next message. With a picture after every reply, both happen on every turn, so the time between messages is the image generation time plus the time it takes to load your chat model.

- **Use the NPU.** On a phone with a supported Snapdragon chip, NPU image models usually take a few seconds per image, much less than the same model on the CPU.
- **Use a smaller chat model.** A smaller GGUF model loads faster after each image.
- **Use fewer steps or a smaller size.** The image generation settings in [How to enable offline AI image generation in Layla](/how-to-enable-image-generation-in-layla/#configure-image-generation-settings-prompt-steps-cfg-scale-and-seed) explain the trade-off.
- **Use Layla Cloud.** A cloud image model takes the work off your phone. Each image counts against your plan's monthly allowance, which runs out faster with an image on every message.

## Customise the Agent

- **Allow several paragraphs.** Replace the grammar with this version, and remove "Write your reply itself as one paragraph" from the system prompt. The reply can contain line breaks, but not the `<` character, and the image prompt must stay on one line:

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **Keep the character's appearance consistent.** A language model writes each prompt from scratch, so a character can look different from one image to the next. Describe the character's fixed features in the character's **Scenario** on the **Core Info** tab, such as "Always begin the image prompt with: a woman in her late twenties, short red hair, green eyes, freckles". The Agent's system prompt applies to every character, so features that belong to one character go in that character, not in the Agent. In the **Advanced** tab you can also turn on **Generate Images based on your character's profile image**, which starts every image from the profile picture, on models that support image-to-image.
- **Fix the art style.** In the system prompt, replace "and the art style" with a fixed style, for example "and always end with: watercolor illustration, soft colors", so every picture matches. To give each character its own style, put the style in the character's **Scenario** instead.
- **Write sentences for newer image models.** FLUX and Z-Image follow full sentences better than keyword lists. For those, replace "as comma-separated keywords, under 50 words" with "as two or three plain sentences".
- **Focus on the character instead of the scenery.** In the system prompt, replace the sentence that begins "Describe only what can be seen" with something like "Describe what {{char}} looks like right now: pose, expression, clothing and surroundings." Layla replaces `{{char}}` with the character's name.
- **Only some messages.** To get a picture only when you ask for one, replace the `.` trigger with a regular expression that matches words you use, such as `/picture|photo|show me/i`. The grammar then applies only to those messages, but the system prompt is still sent with every message. Change its first sentence to "When {{user}} asks for a picture, end your reply with an image prompt that describes the scene.", or the character will still add the tag to every reply.
- **Use a cloud image Agent instead.** The [NanoGPT](/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/how-to-use-the-openrouter-image-generation-agent/) and [Nano Banana](/how-to-use-the-google-nano-banana-image-generation-agent/) Agents read the same `<stable_diffusion_prompt>` tag and send it to an online image service. Attach one of them together with this Agent, and set the image model to **No Image Generation**, so you do not receive two images. Each picture is then paid for from that service's balance.

## Troubleshooting

### The character replies but no image appears

Check that the character has an image generation model, or that a default is set in Inference Settings, and that the model is downloaded in Local Dream. For a Layla Cloud model, check that you are signed in. If the reply has no `<stable_diffusion_prompt>` tag at all, see the next question.

### The reply has no image prompt tag

Either the Agent did not run, or the grammar was not enforced. Check that the Agent's switch is on and that it is selected in the character's **Agents** list. If you chat with a cloud model, a LiteRT-LM model, or a local model with tool-calling Agents attached, the grammar is not applied, so the tag depends on the system prompt alone. Check that the Agent's **System Prompt** field contains the text from [Step 3](#step-3-write-the-system-prompt). If you built the Agent from an earlier version of this guide, the field is empty and the instruction is in the character's **Scenario** instead. Paste the system prompt into the Agent, and you can then remove the old instruction from the character.

### Every reply is one paragraph

That is the effect of `fragment ::= [^\r\n]+`, which does not allow line breaks. Use the multi-paragraph grammar in [Customise the Agent](#customise-the-agent).

### I get two images for every message

Another Agent that reacts to `<stable_diffusion_prompt>`, such as the NanoGPT or OpenRouter Agent, is attached to the character while Layla's own image generation is also on. Keep one of the two.

### Waiting for each reply takes a long time

Layla reloads the chat model after every image. See [Keep image generation fast](#keep-image-generation-fast).

## Frequently asked questions

### How do I make my AI character send a picture with every message?

Give the character an image generation model and attach this Agent. The Agent's system prompt asks the character to end each reply with a scene description in `<stable_diffusion_prompt>` tags, its grammar makes sure the tag is there, and Layla generates an image from it.

### Does AI roleplay with image generation work offline?

Yes. With a local GGUF chat model and an image model downloaded in Local Dream, both the replies and the pictures are generated on your phone without an internet connection.

### Does it work with Layla Cloud or an online API model?

Yes, but the grammar is not enforced for those models, so the tag depends on the model following the Agent's system prompt. Most capable models do.

### Does it cost anything?

Images generated on your phone have no per-image cost. Layla Cloud image models count against your plan's monthly allowance, and each message uses one image.

### Can I get a picture only every few messages?

Not by count. You can change the trigger so the Agent only runs when your message contains certain words, as described in [Customise the Agent](#customise-the-agent). A character's **Send images randomly** option is another way to get occasional pictures without this Agent.

### Is this like SillyTavern's image generation?

It does a similar job. SillyTavern's Image Generation extension asks the language model for an image prompt and sends it to an image backend. In Layla, the character writes the prompt as part of its reply, and the image is generated on your phone or with Layla Cloud, with no separate server to run.

### Which image model should I use?

For a picture on every message, speed matters most. If your phone has a supported Snapdragon NPU, use an NPU model. Otherwise, an SD 1.5 model is the smallest download and runs on most recent phones. [Supported AI image models](/how-to-enable-image-generation-in-layla/#supported-ai-image-models-stable-diffusion-sdxl-flux-z-image-and-more) compares them.

### Can I use the grammar for other formats?

Yes. _Structure Output_ accepts any GBNF grammar, so the same method can force other formats, such as the action and dialogue format in [How to create a Roleplay Agent](/how-to-create-a-roleplay-agent/).

## Conclusion

The image generation Agent is a system prompt, one trigger and one grammar. The system prompt asks every attached character for a description of the scene, the grammar makes sure every reply ends with it in a `<stable_diffusion_prompt>` tag, and Layla's image generation turns it into a picture. With a local chat model and an on-device image model, that gives you AI roleplay with an image of every scene, generated entirely on your Android phone.

## Download the Agent

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent file</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Use the <em>Import</em> button in the Agents mini-app to import it, then attach it to your character.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Download</a>
</div>
