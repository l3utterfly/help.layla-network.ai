---
title: "Consistent AI character images with reference photos: a NanoGPT Agent for Layla"
description: Keep the same face in every AI picture. Build a Layla Agent that sends reference photos to NanoGPT's MiniMax H3 Image Edit model on Android.
category: Image generation
order: 65
keywords:
  - consistent character AI image generator
  - consistent AI character images
  - same character in every AI image
  - AI image generation with reference image
  - reference image API
  - image to image API
  - image edit API
  - NanoGPT reference images
  - NanoGPT image edit
  - NanoGPT input_references
  - NanoGPT image generation API
  - NanoGPT API key
  - MiniMax H3 Image Edit
  - MiniMax image edit API
  - character reference AI image
  - face consistency AI image generator
  - AI chat with image generation
  - AI chatbot that can send pictures
  - AI roleplay with image generation
  - AI character image generator
  - AI image generator for Android
  - local LLM with cloud image generation
  - JavaScript AI agent
  - Layla Eval tool
  - Layla JavaScript Agent
  - Layla image generation Agent
  - Layla Agents
lastUpdated: 2026-12-08
---

**A reference image Agent sends one or more photos of a person to an image model together with each prompt, so the same face appears in every picture your AI character sends.** This guide builds that Agent in Layla, an AI chat app for Android, using NanoGPT's MiniMax H3 Image Edit model. When your character describes a picture in its reply, the Agent downloads your reference photos, sends them to NanoGPT with the description, saves the image it gets back, and shows it in the conversation.

Text-only image models draw a new stranger every time, even when the prompt describes the same person. A reference image solves that: the model keeps the identity from the photo and changes only the scene, the clothing, the pose or the style.

This article follows the same layout as [NanoGPT image generation in Layla](/how-to-create-a-nanogpt-image-generation-agent-in-layla/). The first part builds the Agent step by step in the _Agents_ mini-app. The second part explains its JavaScript code, line by line, with the focus on what is new: preparing the reference images and sending them to NanoGPT. If you would rather not build it yourself, download the finished Agent file and import it instead.

The Agent needs an internet connection. Your image prompt and your reference photos are sent to NanoGPT and to MiniMax, and each image is paid for from your NanoGPT balance. If you chat with a local model, the rest of your conversation stays on your device.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent file</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">You will need a NanoGPT API key before it works, which the article explains below.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Download</a>
</div>

## Why use reference images for AI character pictures?

- **The same face in every picture.** The prompt only has to describe the scene. The reference photo carries the identity, so your character looks like the same person whether it is at the beach, in a library or drawn as a watercolour.
- **The character does not need to know.** The Agent adds a short instruction about the reference image to every prompt itself. Your character's language model writes an ordinary image prompt, so even a small local model gets consistent pictures.
- **Up to nine references.** MiniMax H3 Image Edit accepts between one and nine images. Several photos of the same person from different angles give the model more to work from, and you can also add a photo of a place or an outfit.
- **Pay per image, with no subscription.** At the time of writing, a 1K image with one reference costs $0.03 on NanoGPT, and each extra reference adds $0.005.
- **Works with any chat model.** The Agent only reacts to the character's reply, so you can keep a private, offline LLM for the conversation. Only the image prompt and the reference photos leave your phone.

## How the reference image Agent works at a glance

The flow is the same as in the other image generation Agents in Layla, with one extra step inside the script:

```text
You ask for an image
  -> the character replies with a tagged image prompt
  -> the Agent's trigger spots the tag
  -> the Eval tool downloads the reference images, sends them and the prompt to NanoGPT, and saves the picture
  -> the Display Image tool shows it in the chat
```

The Agent has the usual three parts:

1. **A system prompt** tells your character's language model that it can create images, and that it does so by writing an image prompt inside `<stable_diffusion_prompt></stable_diffusion_prompt>` tags.
2. **A trigger** watches the model's replies. When a reply contains the tag, the trigger captures the text inside it and starts the Agent.
3. **Two tools** run one after the other. _Eval_ runs a JavaScript program that prepares the reference images, calls NanoGPT and saves the image as a file. _Display Image_ takes that file and shows it in the chat.

The reference images are set in the Agent's code, not in the chat. They stay the same for every picture until you change them, which is what keeps the character consistent.

## What you need

- The _Agents_ mini-app. If you have not used Agents before, read [How to enable Agents, Functions, and Tool-calling in Layla](/how-to-enable-agents-functions-and-tool-calling-in-layla/) first.
- A NanoGPT account with a balance, and a NanoGPT API key.
- One to nine reference images, each available at an HTTPS web address. [Choosing and hosting reference images](#choosing-and-hosting-reference-images) explains what works.
- An internet connection.

## How to get a NanoGPT API key

The key is the same kind of key the [NanoGPT image generation Agent](/how-to-create-a-nanogpt-image-generation-agent-in-layla/#how-to-get-a-nanogpt-api-key) uses. If you already have one, you can use it here too.

1. Sign in at [nano-gpt.com](https://nano-gpt.com) and add funds on the [Balance page](https://nano-gpt.com/balance). NanoGPT is prepaid, and each image is deducted from your balance.
2. Select **API** in the sidebar, or go to [nano-gpt.com/api](https://nano-gpt.com/api).
3. Select **Create API key** at the top right of the _API keys_ section.
4. Select the eye icon next to the new key to show it, or the copy icon to copy it. NanoGPT keys start with `sk-nano-`.

![The NanoGPT API integration page, with API selected in the sidebar and an API keys list showing one key, sk-nano-...80ff, with eye and copy icons next to it and a Create API key button at the top right.](./nano-gpt-api-key.png)

Treat the key like a password. Anyone who has it can generate images that are paid for from your balance.

## MiniMax H3 Image Edit: limits and pricing

The Agent uses `minimax-h3/image-edit`, which NanoGPT describes as a model that edits images from up to nine references while preserving identity. Its entry in NanoGPT's model catalog, at `https://api.nano-gpt.com/api/v1/images/models`, lists these details at the time of writing:

| Setting              | Value                                                      |
| -------------------- | ---------------------------------------------------------- |
| Model ID             | `minimax-h3/image-edit`                                    |
| Resolutions          | `1k`, `2k`                                                 |
| Aspect ratios        | `auto`, plus ratios from `1:1` to `21:9`, including `9:16` |
| Reference images     | 1 to 9                                                     |
| Reference formats    | PNG, JPEG, WebP                                            |
| Reference size limit | 30 MB, and between 8 and 16,384 pixels on each side        |
| Price per image      | $0.03 at `1k`, $0.09 at `2k`, with one reference included  |
| Extra references     | $0.005 for each reference after the first, for every image |
| Mature content       | Not allowed: the catalog marks the model `nsfw: false`     |

With three references at `1k`, for example, each image costs $0.03 + 2 × $0.005 = $0.04.

Other NanoGPT models also accept reference images, and the same request format works with many of them. These are some of the ones listed at the time of writing:

| Model                | Model ID               | Price per image             | References |
| -------------------- | ---------------------- | --------------------------- | ---------- |
| Nano Banana Edit     | `nano-banana-edit`     | $0.039                      | up to 4    |
| GPT Image 2          | `gpt-image-2`          | about $0.066 at `1024x1024` | up to 4    |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | $0.07                       | up to 6    |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | $0.14 at `1k` and `2k`      | up to 10   |

Each model has its own sizes and limits, listed in its `supported_parameters` in the catalog. [Use a different model](#customise-the-agent) below explains what to change.

## Choosing and hosting reference images

The reference photo decides how good every picture will be, so it is worth choosing carefully:

- **One clear person.** A single face, well lit, looking roughly towards the camera, works best. A group photo leaves the model guessing which person to keep.
- **More than one angle helps.** Two or three photos of the same person, such as a portrait and a half-body shot, give the model more to work from. Each extra photo adds $0.005 to the price of every image.
- **Use a direct link to the image file.** The address must start with `https://` and open the image itself, not a web page that shows it. A link that ends in `.jpg`, `.png` or `.webp` is usually a direct link. On most image hosts you can get one by opening the image on its own and copying its address.
- **Only PNG, JPEG or WebP.** Other formats, such as HEIC photos from some phones, are rejected.
- **Use photos you have the right to use.** Only use pictures of yourself, of people who have agreed to it, or images that are licensed for reuse. NanoGPT's and MiniMax's terms apply to every reference you send.

The Agent file comes with one reference image already set, so you can test it straight away: _Smiling in a cornfield_ by Allef Vinicius, a public-domain (CC0 1.0) photo on [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>). Replace it with your own images once you know the Agent works.

## Step 1: Turn off Layla's default image generation

Open your _Inference Settings_, scroll to the _Image Generation_ section, and select the image generation model. In the _Select Model_ list, choose **No Image Generation**.

![The Inference Settings screen with the Select Model list open and No Image Generation selected.](./no-img-gen-settings.jpg)

Layla's built-in image generation reads the same `<stable_diffusion_prompt>` tag from a character's reply. If a model is still selected, Layla generates its own image from the tag and you receive two pictures. With _No Image Generation_ selected, the tag is left for the Agent.

The model in Inference Settings is only the default. A custom character can have its own image generation model, which takes its place. If the character you will chat with has one, open the character editor, go to the **Advanced** tab, tap **Image generation** and choose **No Image Generation** there too. [Configure image generation for each character](/how-to-enable-image-generation-in-layla/#configure-image-generation-for-each-character) shows where this is.

If you also use the [NanoGPT image generation Agent](/how-to-create-a-nanogpt-image-generation-agent-in-layla/), the [OpenRouter Agent](/how-to-use-the-openrouter-image-generation-agent/), the [Nano Banana Agent](/how-to-use-the-google-nano-banana-image-generation-agent/) or another Agent that reacts to `<stable_diffusion_prompt>`, detach it from your character for the same reason, as described in [Step 9](#step-9-attach-the-agent-to-your-character).

## Step 2: Create a new Agent

Open the _Agents_ mini-app. The quickest way to start a new Agent is to copy an existing one and replace its contents:

1. On any Agent's card, select **More**, then **Duplicate**.
2. On the copy, select **Edit**. The _Edit Agent_ screen opens with the Agent's details, its triggers and its tool flow.
3. Remove the copy's existing triggers with the trash icon on each one, and remove each of its tools with **Remove tool**, so you start with an empty Agent.

If you would rather skip the building steps, download the Agent file from this article and use the **Import** button at the top of the _Agents_ mini-app instead. Then continue at [Step 7](#step-7-add-your-api-key-and-reference-images).

## Step 3: Name the Agent and add the system prompt

Fill in the three fields at the top of the _Edit Agent_ screen:

- **Name**: `NanoGPT Reference Image`, or any name you will recognise.
- **Description**: a sentence for your own reference, such as "Generates images with NanoGPT's MiniMax H3 Image Edit, keeping the person in a reference photo consistent."
- **System Prompt**: paste the text below.

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

[How the system prompt works](#1-the-system-prompt) below explains why it is shorter than the one in the first NanoGPT Agent.

## Step 4: Add the trigger

Under _Triggers_, add a trigger and choose **Regex** from the list of trigger types. Configure it like this:

- **Regex**: paste this pattern.

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output**: turn this on. The trigger then checks your character's replies instead of your messages.
- **Group**: with only one trigger, the group makes no difference. The Agent file uses _AND_.

## Step 5: Add the Eval tool

Under _Tools flow_, select **Add tool** and choose **Eval**. Leave _Input mode_ on **Fixed inputs**, and paste this code into the `code` field:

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

_Fixed inputs_ means the code runs exactly as written. The other mode, _AI decides_, would ask the language model to write the tool's input itself, which is not what this Agent needs.

## Step 6: Add the Display Image tool

Select **Add tool** again and choose **Display Image**. It appears below _Eval_ in the tool flow, so it runs second. Set its `imagePath` field to:

```text
{{input}}
```

Select **Save changes**.

## Step 7: Add your API key and reference images

Open the Agent with **Edit** and find the settings block at the top of the _Eval_ code.

1. Replace `YOUR_NANOGPT_API_KEY` with your key, and keep the quotation marks.
2. Replace the address inside `REFERENCE_IMAGES` with the address of your own reference image. To use more than one, put each address in quotation marks and separate them with commas:

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. If your references show something other than one person, such as a pet or an object, change `PROMPT_PREFIX` to match, for example `"Keep the cat in the reference image consistent."`
4. Save the Agent.

You can leave the default reference image in place for your first test, and change it once the Agent works.

Your key is now stored inside the Agent. Before you share the Agent, or export it with **Share**, replace the key with the placeholder again.

## Step 8: Test the Agent

Select **Test** on the Agent's card. In the test screen:

1. Turn on **Test as output**. The Agent's trigger only looks at the character's replies, so the test input has to be treated as a reply too.
2. Enter a reply that contains the tag, for example:

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. Run the test.

The _Activity_ list shows each tool's status as it runs, along with the script's progress messages, "Preparing reference images..." and "Generating image with NanoGPT...". A successful test sends one real request to NanoGPT, which costs one picture, and both tools finish without an error. If the script stops with an error, the message appears on the _Eval_ step. [Troubleshooting](#troubleshooting) lists the common ones.

The test does not put the picture in a chat. Once the test passes, try the Agent in a real conversation.

## Step 9: Attach the Agent to your character

Agents in Layla are attached to each character separately:

1. In the character editor, go to the **Advanced** tab.
2. Tap **Agents** to open **Select Agents**, and select the NanoGPT Reference Image Agent.
3. Tap **Save**.

The built-in Layla character uses every enabled Agent, so for Layla, turn on the switch on the Agent's card in the _Agents_ mini-app instead. An imported Agent starts switched off.

## Step 10: Ask for an image in chat

Start a chat and ask for a picture, for example "show me a picture of you walking on the beach at sunset". The character replies with an image prompt at the end of its message, the Agent runs, and the picture appears in the chat a little later. The person in the picture should be the person from your reference image.

## How the reference image Agent's code works

This section explains each part of the Agent. The parts it shares with the first NanoGPT Agent, such as saving the file and the _Display Image_ tool, are covered in more detail in [How the NanoGPT image Agent's code works](/how-to-create-a-nanogpt-image-generation-agent-in-layla/#how-the-nanogpt-image-agents-code-works).

### 1. The system prompt

An Agent's system prompt is added to your character's system prompt on every turn while the Agent is attached to that character. Layla replaces `{{user}}` with your name before the prompt reaches the model.

This prompt is shorter than the one in the first NanoGPT Agent, because the reference image does part of the work:

- **"You can create images."** stops the model from saying it cannot make pictures.
- **"When {{user}} asks to see, draw, paint, picture or imagine something"** means pictures only appear when you ask for them. Each picture costs money, so the character does not send them on its own.
- **"Describe the scene, setting, pose, clothing, lighting, framing and style"** leaves out the person's appearance. The model does not need to describe the face, because the reference image supplies it. A prompt that described a different face could even work against the reference.
- **"Do not use backticks, dollar signs, backslashes or other tags"** protects the script, as explained in [The trigger](#2-the-trigger).
- **"At most one tag per reply"** matters because the trigger only reads the first tag.
- **"If generating an image fails, tell {{user}} and retry at most once."** When the script fails, Layla sends the error message back to the model and suggests a retry. Without a limit, a model could keep writing new tags, and each attempt that reaches NanoGPT could cost money.

### 2. The trigger

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

The pattern has one difference from the first NanoGPT Agent's trigger. Instead of `(.*?)`, which captures any text, the capture group is ``([^`$\\]*?)``:

- `[^…]` matches any character except the ones listed. The listed characters are a backtick, a dollar sign and a backslash (written `\\` because a single backslash starts an escape in a regex).
- `*?` repeats it as few times as possible, so the capture stops at the first closing tag.
- A "not these characters" group also matches line breaks, so the `s` flag the first Agent used is not needed.

If the model's prompt contains any of those three characters, the trigger does not match and the Agent does not run. That is deliberate. Layla pastes the captured text into the script exactly as it is, and the script places it inside a JavaScript template literal. A backtick would end that literal early, and `${` would start a piece of code. By refusing those characters in the trigger itself, the Agent makes sure the prompt can only ever be text. A backslash is excluded for a similar reason: at the end of the prompt, it could escape the closing backtick.

The text captured by the group becomes `{{match$1}}`, which the script uses as the prompt.

### 3. The Eval tool: sending reference images to NanoGPT

_Eval_ runs JavaScript in a sandboxed QuickJS runtime inside Layla, with `fetch` for web requests, `toBase64()` on byte arrays, a `console` for progress messages, and the `layla` object for Layla's features. It returns the value of the script's last expression and waits for it if it is a promise.

#### The script's structure

The first NanoGPT Agent wraps its code in an async function that calls itself. This one defines named functions instead, `mimeFromBase64`, `toReference` and `generate`, and ends with one line:

```js
generate();
```

`generate()` returns a promise, and because that call is the script's last expression, _Eval_ waits for it and uses its result, the file name, as the tool's output. Both styles work the same way. Named functions keep a longer script easier to read.

#### Settings at the top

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

Everything you might want to change sits between the two dashed comment lines:

- `API_KEY` is your NanoGPT key.
- `MODEL` is the model's `id` from NanoGPT's catalog.
- `RESOLUTION` is one of the model's resolutions, `1k` or `2k` for MiniMax H3. `2k` costs three times as much.
- `OUTPUT_FORMAT` asks for a JPEG, PNG or WebP file. JPEG files are the smallest. The script detects the format of whatever comes back anyway, so the file name is always correct.
- `REFERENCE_IMAGES` is the list of reference image addresses.
- `PROMPT_PREFIX` is a sentence added in front of every prompt. Set it to `""` to send the character's prompt unchanged.

#### The endpoint and the prompt

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT` is NanoGPT's current image API address. The first NanoGPT Agent uses the older OpenAI-compatible `images/generations` address, which still works. NanoGPT's [image generation documentation](https://docs.nano-gpt.com/api-reference/image-generation) recommends `/api/v1/images` for new code, and it accepts reference images through the `input_references` field.

`PROMPT` holds the text the trigger captured. Before the code runs, Layla replaces `{{match$1}}` with that text. `String.raw` keeps it exactly as written, and `.trim()` removes spaces and line breaks from both ends. As explained in [The trigger](#2-the-trigger), the trigger only matches prompts without backticks, dollar signs or backslashes, so this line is always valid JavaScript.

#### Recognise the image format

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

Every image format begins with a fixed signature, and that signature always encodes to the same base64 characters. This function reads the first few characters and returns the image's MIME type, the standard name for a file format such as `image/jpeg`. It returns `null` for anything else.

The script uses it twice: to check that each reference really is a PNG, JPEG or WebP image, and to name the generated file.

#### Prepare each reference image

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

NanoGPT accepts a reference in two forms: an HTTPS address that NanoGPT downloads itself, or a data URL, which contains the image itself as text in the form `data:image/jpeg;base64,…`. This function tries to build a data URL first:

1. `fetch` downloads the image on your phone. The `User-Agent` header names the Agent. Some hosts, Wikimedia among them, slow down or refuse requests that do not send a descriptive one.
2. If the download fails with an HTTP error, the function stops trying.
3. `.bytes()` reads the image as raw bytes, and `.toBase64()` turns them into base64 text.
4. `mimeFromBase64` checks the format. A web page or an unsupported format, such as HEIC, is caught here, before it costs anything.
5. The function returns the data URL.

If any step fails, the `catch` block logs a message and returns the original address instead, so NanoGPT can try to download it. A reference is only lost if neither your phone nor NanoGPT can get it, and in that case NanoGPT's error message says so.

Downloading on the phone first means the reference does not depend on whether a host allows NanoGPT's servers to fetch from it. The cost is a few seconds and some mobile data for each reference on every picture.

#### Check the inputs

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

The script stops early, with a readable message, when the tag was empty, the key has not been set, or the reference list is empty or longer than the model allows. None of these requests could succeed, so there is no point sending them.

When an _Eval_ script throws an error, the Agent stops and _Display Image_ does not run. Layla passes the error back to the language model, which is why the system prompt asks the character to tell you and to retry at most once.

#### Collect the references

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

The loop prepares the references one at a time, in the order you listed them. `console.log` lines appear as progress messages in Layla. They are not passed to the language model.

#### Send the request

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

The request carries the key as a bearer token in the `Authorization` header, and a JSON body:

- `prompt` is the prefix followed by the character's prompt, for example "Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe…". When `PROMPT_PREFIX` is empty, only the character's prompt is sent.
- `input_references` is the list of data URLs and addresses the loop prepared. This is the field that makes it a reference image request. Without it, the request would be ordinary text-to-image generation.
- `resolution` and `output_format` come from the settings.
- `response_format: "b64_json"` asks NanoGPT to send the picture itself as base64 text, instead of a link to it.
- `n: 1` asks for one image.

The script reads the answer as text first, so that it can include it in an error message if something goes wrong.

#### Check the response and find the image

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

If the HTTP status is not in the 200s, the script stops and shows the status code with the first 500 characters of NanoGPT's answer, which explains the problem. Otherwise it parses the answer and takes the first entry of its `data` list. The `try` block turns an answer that is not JSON, such as an error page, into a readable message instead of a crash.

#### Get the image as base64 and save it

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

This part works the same way as in the first NanoGPT Agent:

- If the answer contains `b64_json`, the script removes any `data:…;base64,` prefix and keeps the base64 text. If it contains a `url` instead, the script downloads the image and converts it to base64.
- `mimeFromBase64` works out the format, and the extension follows from it: `jpg`, `png` or `webp`. `Date.now()` gives each picture its own file name.
- `layla.utils.saveFile` decodes the base64 text and writes the file into the character's workspace, a private folder that belongs to the character you are chatting with.
- The script returns the file name, which becomes the output of the _Eval_ tool.

### 4. The Display Image tool

_Display Image_ receives the file name through `{{input}}`, finds the file in the character's workspace, copies it into Layla's chat image storage and attaches it to the character's reply. It returns no text, so the Agent finishes once the picture is shown.

## Customise the Agent

- **Use several references.** Add more addresses to `REFERENCE_IMAGES`, up to nine. Photos of the same person from different angles usually help more than one photo.
- **Add a place or an outfit.** A reference does not have to be a person. Add a photo of a room or a piece of clothing, and change `PROMPT_PREFIX` to say what each one is, for example "Keep the person in the first reference image consistent. The second reference image shows their apartment."
- **Make tall pictures for your phone screen.** MiniMax H3 accepts an `aspect_ratio` field. Add `aspect_ratio: "9:16",` to the object inside `JSON.stringify` for portrait pictures. Without it, NanoGPT uses the model's default.
- **Sharper pictures.** Set `RESOLUTION` to `"2k"`. Each image then costs $0.09 instead of $0.03.
- **Use a different model.** Change `MODEL` to another model that accepts reference images, and `RESOLUTION` to a value from its `supported_parameters` in the catalog. Some models use size names such as `1024x1024`, and some accept fewer than nine references, so check both. If the new model takes fewer references, change the `9` in the reference check to match.
- **A different reference for each character.** The references are part of the Agent, so every character that uses it gets the same face. For a second character, duplicate the Agent, give the copy its own references, and turn on only the Agent for the character you are chatting with.
- **Generate an image after every message.** Change the system prompt to ask for an image prompt of the current scene at the end of every reply, as in [AI roleplay with image generation](/creating-an-image-generation-agent/). This suits AI roleplay, but every reply then costs one picture.

Attach only one image Agent to a character at a time, because they all react to the same tag.

## Troubleshooting

### Why did I get two images?

Either Layla's built-in image generation is still enabled, or another Agent that reacts to `<stable_diffusion_prompt>` is attached to the character. Select _No Image Generation_ in the Inference Settings and in the character's own image generation setting, and detach other image Agents.

### The Agent says "Set API_KEY in the NanoGPT Reference Image agent."

The key placeholder is still in the code. Open the Agent, edit the _Eval_ code, and replace `YOUR_NANOGPT_API_KEY` with your key.

### The character never writes the tag

Check that the Agent is selected in the character's **Agents** list, or, for the built-in Layla character, that its switch is on. Otherwise its system prompt is not added to the chat, and the character does not know it can send pictures.

### The character writes the tag but nothing happens

Check the prompt inside the tag for a backtick, a dollar sign or a backslash. The trigger ignores prompts that contain any of them, as explained in [The trigger](#2-the-trigger). Ask for the picture again, or remind the character not to use those characters. If the prompt looks fine, run the Agent's **Test** with the character's exact reply to see which step fails.

### The Activity list says "Reference download failed"

Your phone could not download one of the reference images, so the script passed its address to NanoGPT instead. The message in brackets gives the reason:

- **An HTTP status, such as `HTTP 403` or `HTTP 404`.** The address is wrong, the image has been removed, or the host refuses the download. Open the address in your browser to check it.
- **"not a PNG, JPEG or WebP image".** The address leads to a web page or to an image in another format. Use a direct link to a PNG, JPEG or WebP file.

If NanoGPT can download the image, the picture is still generated. If it cannot either, the request fails with an error from NanoGPT.

### Why is my NanoGPT request failing?

When NanoGPT rejects a request, the Agent stops with an error that starts with "NanoGPT returned HTTP", followed by the status code and NanoGPT's explanation. The usual causes are a wrong or deleted key, an empty balance, a reference image that is too large or in an unsupported format, or a resolution or reference count the model does not accept.

### The person in the picture does not look like the reference

Use a clearer reference: one person, a well-lit face, no sunglasses or heavy shadows. Adding a second photo from another angle often helps. Also check the character's prompt. If it describes a face that differs from the reference, such as a different hair colour, the model may follow the prompt instead.

### A picture was refused or came back empty

MiniMax H3 Image Edit does not allow mature content, and MiniMax applies its own content policy to prompts and references. The script reports the answer NanoGPT sent, so the test screen shows the reason.

## Frequently asked questions

### How do I keep the same character in every AI image?

Give the image model a reference photo of the character with every prompt. This Agent does that automatically: you set the reference images once in its code, and every picture the character sends is generated from them, so the face stays the same while the scene changes.

### How much does it cost?

At the time of writing, MiniMax H3 Image Edit on NanoGPT costs $0.03 per image at `1k` and $0.09 at `2k`, including one reference image. Each additional reference adds $0.005 per image. Your NanoGPT balance shows what you have spent.

### How many reference images can I use?

MiniMax H3 Image Edit accepts one to nine. Other NanoGPT models have their own limits, listed in the model catalog.

### Can I use a photo from my phone as a reference?

The Agent needs each reference at an HTTPS web address. Upload the photo to an image host that gives you a direct link to the file, and paste that link into `REFERENCE_IMAGES`. Make sure the photo is PNG, JPEG or WebP.

### Can I use a picture of a real person?

Only use photos of yourself, of people who have agreed to it, or images licensed for reuse. NanoGPT's and MiniMax's terms of service apply to every reference you send.

### Does this work with the first NanoGPT image Agent?

They are separate Agents that react to the same tag, so attach only one of them to a character at a time. Both can use the same NanoGPT API key. The [first NanoGPT Agent](/how-to-create-a-nanogpt-image-generation-agent-in-layla/) generates images from text alone and offers cheaper models, while this one keeps a person consistent.

### Are my reference images private?

The reference images and the image prompt are sent to NanoGPT and to MiniMax with every picture. NanoGPT's [privacy policy](https://nano-gpt.com/legal/privacy-policy) describes how it handles requests, and the companies that run the models may keep data under their own policies. If you chat with a local model, the rest of your conversation stays on your device.

### Do I need the Python Interpreter mini-app?

No. The Agent uses the _Eval_ tool, which runs JavaScript inside Layla itself.

### Can I use this Agent without an internet connection?

No. The Agent downloads the reference images and calls NanoGPT's servers. For image generation that runs entirely on your phone, use one of the local models described in [How to enable image generation in Layla](/how-to-enable-image-generation-in-layla/).

## Conclusion

The reference image Agent uses the same four pieces as every image generation Agent in Layla: a system prompt that asks for a tagged image prompt, a regex trigger that catches it, a script that exchanges the prompt for an image, and _Display Image_ to show it. What it adds is a short list of reference images and a field in the request that sends them, which is enough for MiniMax H3 Image Edit to keep the same person in every picture your character sends.

Layla's local models remain the choice for fully private, offline chat and image generation. This Agent is an option for when a consistent face matters more to you than keeping the picture on your device, and you accept the connection and the cost per image.

## Download the Agent

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent file</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Use the <em>Import</em> button in the Agents mini-app to import it, add your API key and reference images, then attach it to your character.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Download</a>
</div>
