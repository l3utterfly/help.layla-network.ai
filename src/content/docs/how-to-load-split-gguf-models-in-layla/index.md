---
title: How to load split (multi-part) GGUF models in Layla
description: Run large split GGUF models offline in Layla on Android, iOS, or Windows. No merging needed. Select the 00001-of part and Layla loads the rest.
category: Models & performance
order: 35
keywords:
  - split GGUF
  - multi-part GGUF
  - sharded GGUF
  - GGUF shards
  - merge GGUF files
  - llama-gguf-split
  - 00001-of-00002
  - large local LLM
  - offline AI
  - run LLM locally on Android
  - local LLM on Windows
  - Hugging Face GGUF
  - uncensored local model
lastUpdated: 2026-12-10
---

**Layla loads split GGUF models directly: select the first part, and Layla finds the other parts in the same folder, so you do not need to merge the files first.** This lets you run large language models that are published as several files, such as `-00001-of-00002.gguf` downloads from Hugging Face, fully offline on your own device.

This guide explains what a split, or multi-part, GGUF model is, how to download every part, and how to add the model to Layla on Android, iOS, and Windows. Like any local model in Layla, a split model runs on-device without an internet connection, so your conversations stay private.

## What is a split GGUF model?

A split GGUF model, also called a sharded or multi-part GGUF, is a single model stored across several `.gguf` files. Hugging Face does not accept single files larger than 50 GB, so large quants of big models are split into numbered parts. Each part ends in a suffix that gives its position and the total number of parts:

```text
model-name-Q8_0-00001-of-00002.gguf
model-name-Q8_0-00002-of-00002.gguf
```

The first part, ending in `-00001-of-0000N.gguf`, tells Layla how many parts the model has. When Layla loads the first part, it looks for the remaining parts in the same folder by these names. Layla's inference engine is built on [llama.cpp](https://github.com/ggml-org/llama.cpp), which reads split GGUF files natively, so you do not need to combine the shards with `llama-gguf-split --merge` or any other tool.

For an introduction to GGUF files and quantization, see [What is GGUF? A plain-English guide to GGUF models](/what-are-gguf-models-what-are-model-quants/).

## Example: Qwen4-35B-A3B-Unbound GGUF

This guide uses [bartowski/nokeepai_Qwen4-35B-A3B-Unbound-GGUF](https://huggingface.co/bartowski/nokeepai_Qwen4-35B-A3B-Unbound-GGUF) as an example. According to its model card, it is a fine-tune of Qwen4-35B-A3B for roleplay, creative writing, and general chat, with refusals removed. Models like this are a common reason to run a local LLM instead of a cloud chatbot: an [uncensored, no-filter AI model](https://www.layla-network.ai/no-filter-ai) running offline in Layla answers without a provider's content filter and without sending your chats to a server.

Most quants in this Hugging Face repository are single GGUF files, but three larger quants are split into parts. Hugging Face marks them with a ✂ symbol, and each one is stored in its own folder:

| Quant  | Folder                                   | Parts                                                                                                                      |
| ------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Q6_K_L | `nokeepai_Qwen4-35B-A3B-Unbound-Q6_K_L/` | `nokeepai_Qwen4-35B-A3B-Unbound-Q6_K_L-00001-of-00002.gguf`<br>`nokeepai_Qwen4-35B-A3B-Unbound-Q6_K_L-00002-of-00002.gguf` |
| Q8_0   | `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0/`   | `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0-00001-of-00002.gguf`<br>`nokeepai_Qwen4-35B-A3B-Unbound-Q8_0-00002-of-00002.gguf`     |
| bf16   | `nokeepai_Qwen4-35B-A3B-Unbound-bf16/`   | Four parts, from `-00001-of-00004.gguf` to `-00004-of-00004.gguf`                                                          |

The examples below use the Q8_0 quant. Its two parts are about 39.8 GB and 20.2 GB, so the complete model needs about 60 GB of storage. Check that your phone or PC has enough free storage and memory before downloading a quant this large. If it does not, a smaller single-file quant of the same model, such as Q4_K_M at 36.1 GB, needs less.

## Step 1: Download every part from Hugging Face

Open the model's **Files and versions** tab on Hugging Face, open the folder of the quant you want, and download every part file in it. Layla cannot load the model if any part is missing.

You can also download all parts of a split GGUF at once with the Hugging Face command-line tool:

```sh
pip install -U "huggingface_hub[cli]"
hf download bartowski/nokeepai_Qwen4-35B-A3B-Unbound-GGUF --include "nokeepai_Qwen4-35B-A3B-Unbound-Q8_0/*" --local-dir ./
```

Do not rename the part files. Layla finds the other parts by their original names.

## Step 2: Add the split model to Layla

The steps depend on your platform.

### Android

On Android, **Add Custom Model** copies each file into Layla's private storage. Add every part this way so that all parts end up in the same folder:

1. Open **Inference Settings** and tap **Add Custom Model** in the **My Models** section.
2. Choose **Internal storage**.
3. Select the first part, for example `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0-00001-of-00002.gguf`, and wait for Layla to finish copying it.
4. Repeat steps 1 to 3 for each remaining part, such as `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0-00002-of-00002.gguf`.
5. In **My Models**, select the first part, the file ending in `-00001-of-00002.gguf`.

Each part appears in **My Models** after it is copied, and Layla selects the most recently added file. If you added the parts in order, the last part is selected at this point, so remember to select the first part in step 5.

Use **Internal storage** rather than **SD card** for split models. The **SD card** option gives Layla access only to the file you select, so Layla cannot find the other parts.

Copying leaves the original files in place, so the model uses its storage twice until you delete the downloaded copies. For a 60 GB model, you need about 120 GB of free storage during the import. See [How to add a custom AI model to Layla](/how-to-add-custom-models-to-layla/) for more about the two storage options.

### iOS and Windows

On iOS and Windows, **Add Custom Model** does not copy the model. Layla stores the path to the file you select and loads it from that location. Layla therefore looks for the other parts in the folder that contains the file you selected.

1. Put all parts of the model in the same folder. If you downloaded them with the command above, they are already together in the `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0` folder.
2. Open **Inference Settings** and tap **Add Custom Model** in the **My Models** section.
3. Select only the first part, for example `nokeepai_Qwen4-35B-A3B-Unbound-Q8_0-00001-of-00002.gguf`.

You do not need to add the other parts. Do not move, rename, or delete any part after adding the model, because Layla continues to read all parts from that folder.

## Step 3: Set the prompt template and start chatting

Start a chat as usual. Layla loads the first part and the remaining parts together as a single model, and the model runs locally on your device.

As with any custom GGUF model, check that Layla uses the prompt template the model expects. See [How to set up custom prompt templates for models in Layla](/how-to-set-up-custom-prompt-templates-for-models/).

## Troubleshooting split GGUF models

If a split GGUF model fails to load, check the following:

- **The first part is selected.** In **My Models**, the selected file should end in `-00001-of-0000N.gguf`. Layla cannot load a split model from any other part.
- **Every part is present.** A model ending in `-of-00004.gguf` needs all four files. Compare the file sizes with the sizes shown on Hugging Face to make sure no download was cut short.
- **All parts are in the same folder.** On Android, add every part through **Add Custom Model** with **Internal storage**. On iOS and Windows, keep all parts in the folder you selected the first part from.
- **The file names are unchanged.** Renamed parts cannot be found. Download the part again or restore its original name.
- **The parts belong to the same quant.** Do not mix parts from different quants, such as a Q8_0 first part with a Q6_K_L second part.

## Frequently asked questions

### Do I need to merge split GGUF files before using them in Layla?

No. Layla loads split GGUF files as they are, so there is no need to merge them with `llama-gguf-split` first. Select the first part, and Layla loads the remaining parts from the same folder.

### Which part of a multi-part GGUF should I select?

Select the first part, the file whose name ends in `-00001-of-` followed by the total number of parts.

### Why are some GGUF models split into multiple files?

Hugging Face limits single files to 50 GB, so quants larger than that are uploaded as several shards. Smaller quants of the same model are usually a single file.

### Can I run a split GGUF model offline on Android?

Yes. After all parts are copied into Layla with **Internal storage**, the model runs locally on your Android device without an internet connection. Large split models need a device with enough storage and memory to hold them.

### Why does Layla show every part in My Models on Android?

On Android, each part is copied into Layla's private storage separately, so each one is listed. Only select the first part. The other parts must stay in **My Models** because Layla needs them to load the model.

### Can I delete the original downloads after importing on Android?

Yes. Once all parts have been copied with **Internal storage**, Layla loads them from its own storage, so you can delete the downloaded files to free space. Do not delete any part from **My Models**.

Split GGUF support means the size of a model's files on Hugging Face no longer decides whether you can use it in Layla. If your device can hold the model, Layla can run it as a private, offline AI on Android, iOS, or Windows.
