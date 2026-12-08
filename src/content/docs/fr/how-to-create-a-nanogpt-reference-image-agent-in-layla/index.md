---
title: "Images cohérentes de personnages IA avec des photos de référence : un Agent NanoGPT pour Layla"
description: Gardez le même visage sur chaque image IA. Créez un Agent Layla qui envoie des photos de référence au modèle MiniMax H3 Image Edit de NanoGPT sur Android.
category: Image generation
order: 65
keywords:
  - générateur d'images IA avec personnage cohérent
  - images de personnages IA cohérentes
  - même personnage sur chaque image IA
  - génération d'images IA avec image de référence
  - API d'images de référence
  - API image vers image
  - API d'édition d'images
  - images de référence NanoGPT
  - édition d'images NanoGPT
  - NanoGPT input_references
  - API de génération d'images NanoGPT
  - clé API NanoGPT
  - MiniMax H3 Image Edit
  - API d'édition d'images MiniMax
  - image IA avec référence de personnage
  - générateur d'images IA avec visage cohérent
  - chat IA avec génération d'images
  - chatbot IA qui envoie des images
  - jeu de rôle IA avec génération d'images
  - générateur d'images de personnages IA
  - générateur d'images IA pour Android
  - LLM local avec génération d'images dans le cloud
  - agent IA en JavaScript
  - outil Eval de Layla
  - Agent JavaScript Layla
  - Agent de génération d'images Layla
  - Agents Layla
lastUpdated: 2026-12-08
translationKey: how-to-create-a-nanogpt-reference-image-agent-in-layla
ai_translated: true
---

**Un Agent d'images de référence envoie une ou plusieurs photos d'une personne à un modèle d'images avec chaque prompt, de sorte que le même visage apparaît sur chaque image envoyée par votre personnage IA.** Ce guide construit cet Agent dans Layla, une application de chat IA pour Android, avec le modèle MiniMax H3 Image Edit de NanoGPT. Lorsque votre personnage décrit une image dans sa réponse, l'Agent télécharge vos photos de référence, les envoie à NanoGPT avec la description, enregistre l'image reçue en retour et l'affiche dans la conversation.

Les modèles d'images qui ne reçoivent que du texte dessinent un nouvel inconnu à chaque fois, même lorsque le prompt décrit la même personne. Une image de référence résout ce problème : le modèle conserve l'identité de la photo et ne change que la scène, les vêtements, la pose ou le style.

Cet article suit la même structure que [Génération d'images NanoGPT dans Layla](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/). La première partie construit l'Agent pas à pas dans la mini-app _Agents_. La seconde explique son code JavaScript ligne par ligne, en se concentrant sur ce qui est nouveau : la préparation des images de référence et leur envoi à NanoGPT. Si vous préférez ne pas le construire vous-même, téléchargez le fichier de l'Agent terminé et importez-le.

L'Agent nécessite une connexion Internet. Votre prompt d'image et vos photos de référence sont envoyés à NanoGPT et à MiniMax, et chaque image est payée sur votre solde NanoGPT. Si vous discutez avec un modèle local, le reste de votre conversation reste sur votre appareil.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Fichier de l&#x27;Agent</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Il ne fonctionnera pas sans clé API NanoGPT, que l'article explique plus bas.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Télécharger</a>
</div>

## Pourquoi utiliser des images de référence pour les images de personnages IA ?

- **Le même visage sur chaque image.** Le prompt n'a qu'à décrire la scène. La photo de référence porte l'identité, de sorte que votre personnage ressemble à la même personne, qu'il soit à la plage, dans une bibliothèque ou dessiné à l'aquarelle.
- **Le personnage n'a pas besoin de le savoir.** L'Agent ajoute lui-même une courte instruction sur l'image de référence à chaque prompt. Le modèle de langage de votre personnage écrit un prompt d'image ordinaire, si bien que même un petit modèle local obtient des images cohérentes.
- **Jusqu'à neuf références.** MiniMax H3 Image Edit accepte entre une et neuf images. Plusieurs photos de la même personne sous différents angles donnent davantage d'informations au modèle, et vous pouvez aussi ajouter la photo d'un lieu ou d'une tenue.
- **Un paiement à l'image, sans abonnement.** Au moment de la rédaction, une image 1K avec une référence coûte 0,03 $ sur NanoGPT, et chaque référence supplémentaire ajoute 0,005 $.
- **Compatible avec n'importe quel modèle de chat.** L'Agent ne réagit qu'à la réponse du personnage, vous pouvez donc garder un LLM privé et hors ligne pour la conversation. Seuls le prompt d'image et les photos de référence quittent votre téléphone.

## Fonctionnement de l'Agent d'images de référence en bref

Le déroulement est le même que pour les autres Agents de génération d'images de Layla, avec une étape supplémentaire dans le script :

```text
You ask for an image
  -> the character replies with a tagged image prompt
  -> the Agent's trigger spots the tag
  -> the Eval tool downloads the reference images, sends them and the prompt to NanoGPT, and saves the picture
  -> the Display Image tool shows it in the chat
```

L'Agent comporte les trois parties habituelles :

1. **Un prompt système** indique au modèle de langage de votre personnage qu'il peut créer des images, et qu'il le fait en écrivant un prompt d'image entre les balises `<stable_diffusion_prompt></stable_diffusion_prompt>`.
2. **Un déclencheur** surveille les réponses du modèle. Lorsqu'une réponse contient la balise, le déclencheur capture le texte qu'elle contient et démarre l'Agent.
3. **Deux outils** s'exécutent l'un après l'autre. _Eval_ exécute un programme JavaScript qui prépare les images de référence, appelle NanoGPT et enregistre l'image dans un fichier. _Display Image_ prend ce fichier et l'affiche dans le chat.

Les images de référence sont définies dans le code de l'Agent, pas dans le chat. Elles restent les mêmes pour chaque image jusqu'à ce que vous les changiez, et c'est ce qui garde le personnage cohérent.

## Ce dont vous avez besoin

- La mini-app _Agents_. Si vous n'avez jamais utilisé les Agents, lisez d'abord [Comment activer les Agents, les fonctions et l'appel d'outils dans Layla](/fr/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Un compte NanoGPT approvisionné et une clé API NanoGPT.
- Une à neuf images de référence, chacune accessible à une adresse web HTTPS. [Choisir et héberger les images de référence](#choisir-et-héberger-les-images-de-référence) explique ce qui fonctionne.
- Une connexion Internet.

## Comment obtenir une clé API NanoGPT

La clé est du même type que celle qu'utilise l'[Agent de génération d'images NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/#comment-obtenir-une-clé-api-nanogpt). Si vous en avez déjà une, vous pouvez aussi l'utiliser ici.

1. Connectez-vous sur [nano-gpt.com](https://nano-gpt.com) et ajoutez des fonds sur la [page Balance](https://nano-gpt.com/balance). NanoGPT fonctionne en prépaiement, et chaque image est déduite de votre solde.
2. Sélectionnez **API** dans la barre latérale, ou allez sur [nano-gpt.com/api](https://nano-gpt.com/api).
3. Sélectionnez **Create API key** en haut à droite de la section _API keys_.
4. Sélectionnez l'icône en forme d'œil à côté de la nouvelle clé pour l'afficher, ou l'icône de copie pour la copier. Les clés NanoGPT commencent par `sk-nano-`.

![La page API integration de NanoGPT, avec API sélectionné dans la barre latérale et une liste API keys contenant une clé, sk-nano-...80ff, avec les icônes d'œil et de copie à côté et un bouton Create API key en haut à droite.](./nano-gpt-api-key.png)

Traitez la clé comme un mot de passe. Toute personne qui la possède peut générer des images payées sur votre solde.

## MiniMax H3 Image Edit : limites et tarifs

L'Agent utilise `minimax-h3/image-edit`, que NanoGPT décrit comme un modèle qui modifie des images à partir de neuf références au maximum tout en préservant l'identité. Son entrée dans le catalogue des modèles de NanoGPT, à l'adresse `https://api.nano-gpt.com/api/v1/images/models`, indique ces informations au moment de la rédaction :

| Réglage                        | Valeur                                                             |
| ------------------------------ | ------------------------------------------------------------------ |
| ID du modèle                   | `minimax-h3/image-edit`                                            |
| Résolutions                    | `1k`, `2k`                                                         |
| Formats d'image (ratios)       | `auto`, ainsi que des ratios de `1:1` à `21:9`, dont `9:16`        |
| Images de référence            | 1 à 9                                                              |
| Formats des références         | PNG, JPEG, WebP                                                    |
| Taille maximale des références | 30 Mo, et entre 8 et 16 384 pixels de côté                         |
| Prix par image                 | 0,03 $ en `1k`, 0,09 $ en `2k`, une référence comprise             |
| Références supplémentaires     | 0,005 $ pour chaque référence après la première, pour chaque image |
| Contenus pour adultes          | Non autorisés : le catalogue marque le modèle `nsfw: false`        |

Avec trois références en `1k`, par exemple, chaque image coûte 0,03 $ + 2 × 0,005 $ = 0,04 $.

D'autres modèles NanoGPT acceptent aussi des images de référence, et le même format de requête fonctionne avec beaucoup d'entre eux. En voici quelques-uns, listés au moment de la rédaction :

| Modèle               | ID du modèle           | Prix par image                 | Références |
| -------------------- | ---------------------- | ------------------------------ | ---------- |
| Nano Banana Edit     | `nano-banana-edit`     | 0,039 $                        | jusqu'à 4  |
| GPT Image 2          | `gpt-image-2`          | environ 0,066 $ en `1024x1024` | jusqu'à 4  |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | 0,07 $                         | jusqu'à 6  |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | 0,14 $ en `1k` et `2k`         | jusqu'à 10 |

Chaque modèle a ses propres tailles et limites, listées dans ses `supported_parameters` du catalogue. [Utiliser un autre modèle](#personnaliser-lagent), plus bas, explique ce qu'il faut modifier.

## Choisir et héberger les images de référence

La photo de référence détermine la qualité de chaque image, il vaut donc la peine de la choisir avec soin :

- **Une seule personne, bien visible.** Un seul visage, bien éclairé, tourné à peu près vers l'appareil photo, donne les meilleurs résultats. Avec une photo de groupe, le modèle doit deviner quelle personne conserver.
- **Plusieurs angles aident.** Deux ou trois photos de la même personne, comme un portrait et un plan à mi-corps, donnent davantage d'informations au modèle. Chaque photo supplémentaire ajoute 0,005 $ au prix de chaque image.
- **Utilisez un lien direct vers le fichier image.** L'adresse doit commencer par `https://` et ouvrir l'image elle-même, pas une page web qui l'affiche. Un lien qui se termine par `.jpg`, `.png` ou `.webp` est généralement un lien direct. Sur la plupart des hébergeurs d'images, vous pouvez en obtenir un en ouvrant l'image seule et en copiant son adresse.
- **Uniquement du PNG, du JPEG ou du WebP.** Les autres formats, comme les photos HEIC de certains téléphones, sont refusés.
- **Utilisez des photos que vous avez le droit d'utiliser.** N'utilisez que des photos de vous-même, de personnes qui ont donné leur accord, ou des images sous licence permettant leur réutilisation. Les conditions de NanoGPT et de MiniMax s'appliquent à chaque référence que vous envoyez.

Le fichier de l'Agent est fourni avec une image de référence déjà définie, ce qui vous permet de le tester tout de suite : _Smiling in a cornfield_ d'Allef Vinicius, une photo du domaine public (CC0 1.0) sur [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>). Remplacez-la par vos propres images une fois que vous savez que l'Agent fonctionne.

## Étape 1 : désactiver la génération d'images par défaut de Layla

Ouvrez vos _Paramètres d'inférence_, faites défiler jusqu'à la section _Génération d'images_ et sélectionnez le modèle de génération d'images. Dans la liste _Select Model_, choisissez **No Image Generation** (aucune génération d'images).

![L'écran Paramètres d'inférence avec la liste Select Model ouverte et No Image Generation sélectionné.](./no-img-gen-settings.jpg)

La génération d'images intégrée de Layla lit la même balise `<stable_diffusion_prompt>` dans la réponse d'un personnage. Si un modèle est encore sélectionné, Layla génère sa propre image à partir de la balise et vous recevez deux images. Avec _No Image Generation_ sélectionné, la balise est laissée à l'Agent.

Le modèle défini dans les Paramètres d'inférence n'est que le modèle par défaut. Un personnage personnalisé peut avoir son propre modèle de génération d'images, qui le remplace. Si le personnage avec lequel vous allez discuter en a un, ouvrez l'éditeur de personnage, allez dans l'onglet **Avancé**, appuyez sur **Génération d'images** et choisissez là aussi **No Image Generation**. [Configurer la génération pour chaque personnage](/fr/how-to-enable-image-generation-in-layla/#configurer-la-génération-pour-chaque-personnage) montre où cela se trouve.

Si vous utilisez aussi l'[Agent de génération d'images NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/), l'[Agent OpenRouter](/fr/how-to-use-the-openrouter-image-generation-agent/), l'[Agent Nano Banana](/fr/how-to-use-the-google-nano-banana-image-generation-agent/) ou un autre Agent qui réagit à `<stable_diffusion_prompt>`, dissociez-le de votre personnage pour la même raison, comme décrit à l'[Étape 9](#étape-9--associer-lagent-à-votre-personnage).

## Étape 2 : créer un nouvel Agent

Ouvrez la mini-app _Agents_. Le moyen le plus rapide de commencer un nouvel Agent est de copier un Agent existant et de remplacer son contenu :

1. Sur la carte de n'importe quel Agent, sélectionnez **More**, puis **Duplicate**.
2. Sur la copie, sélectionnez **Edit**. L'écran _Edit Agent_ s'ouvre avec les informations de l'Agent, ses déclencheurs et son enchaînement d'outils.
3. Supprimez les déclencheurs existants de la copie avec l'icône de corbeille de chacun, et retirez chacun de ses outils avec **Remove tool**, afin de partir d'un Agent vide.

Si vous préférez sauter les étapes de construction, téléchargez le fichier de l'Agent depuis cet article et utilisez plutôt le bouton **Import** en haut de la mini-app _Agents_. Passez ensuite à l'[Étape 7](#étape-7--ajouter-votre-clé-api-et-vos-images-de-référence).

## Étape 3 : nommer l'Agent et ajouter le prompt système

Remplissez les trois champs en haut de l'écran _Edit Agent_ :

- **Name** : `NanoGPT Reference Image`, ou tout nom que vous reconnaîtrez.
- **Description** : une phrase pour votre propre référence, par exemple « Génère des images avec MiniMax H3 Image Edit de NanoGPT, en gardant cohérente la personne d'une photo de référence. »
- **System Prompt** : collez le texte ci-dessous. Il est rédigé en anglais, comme dans le fichier de l'Agent.

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

[Le prompt système](#1-le-prompt-système), plus bas, explique pourquoi il est plus court que celui du premier Agent NanoGPT.

## Étape 4 : ajouter le déclencheur

Sous _Triggers_, ajoutez un déclencheur et choisissez **Regex** dans la liste des types de déclencheurs. Configurez-le ainsi :

- **Regex** : collez ce motif.

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output** : activez cette option. Le déclencheur vérifie alors les réponses de votre personnage au lieu de vos messages.
- **Group** : avec un seul déclencheur, le groupe ne change rien. Le fichier de l'Agent utilise _AND_ (ET).

## Étape 5 : ajouter l'outil Eval

Sous _Tools flow_, sélectionnez **Add tool** et choisissez **Eval**. Laissez _Input mode_ sur **Fixed inputs**, et collez ce code dans le champ `code` :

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

_Fixed inputs_ signifie que le code s'exécute exactement tel qu'il est écrit. L'autre mode, _AI decides_, demanderait au modèle de langage d'écrire lui-même l'entrée de l'outil, ce dont cet Agent n'a pas besoin.

## Étape 6 : ajouter l'outil Display Image

Sélectionnez à nouveau **Add tool** et choisissez **Display Image**. Il apparaît sous _Eval_ dans l'enchaînement d'outils, il s'exécute donc en second. Définissez son champ `imagePath` sur :

```text
{{input}}
```

Sélectionnez **Save changes**.

## Étape 7 : ajouter votre clé API et vos images de référence

Ouvrez l'Agent avec **Edit** et repérez le bloc de réglages en haut du code d'_Eval_.

1. Remplacez `YOUR_NANOGPT_API_KEY` par votre clé, en conservant les guillemets.
2. Remplacez l'adresse contenue dans `REFERENCE_IMAGES` par l'adresse de votre propre image de référence. Pour en utiliser plusieurs, placez chaque adresse entre guillemets et séparez-les par des virgules :

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. Si vos références montrent autre chose qu'une personne, comme un animal ou un objet, adaptez `PROMPT_PREFIX` en conséquence, par exemple `"Keep the cat in the reference image consistent."`
4. Enregistrez l'Agent.

Vous pouvez garder l'image de référence par défaut pour votre premier test, et la changer une fois que l'Agent fonctionne.

Votre clé est désormais stockée dans l'Agent. Avant de partager l'Agent, ou de l'exporter avec **Share**, remettez le texte de remplacement à la place de la clé.

## Étape 8 : tester l'Agent

Sélectionnez **Test** sur la carte de l'Agent. Dans l'écran de test :

1. Activez **Test as output**. Le déclencheur de l'Agent ne regarde que les réponses du personnage, l'entrée de test doit donc elle aussi être traitée comme une réponse.
2. Saisissez une réponse qui contient la balise, par exemple :

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. Lancez le test.

La liste _Activity_ affiche l'état de chaque outil pendant son exécution, ainsi que les messages de progression du script, « Preparing reference images... » et « Generating image with NanoGPT... ». Un test réussi envoie une vraie requête à NanoGPT, qui coûte une image, et les deux outils se terminent sans erreur. Si le script s'arrête sur une erreur, le message d'erreur apparaît sur l'étape _Eval_. La section [Dépannage](#dépannage) liste les erreurs courantes.

Le test ne place pas l'image dans un chat. Une fois le test réussi, essayez l'Agent dans une vraie conversation.

## Étape 9 : associer l'Agent à votre personnage

Dans Layla, les Agents sont associés à chaque personnage séparément :

1. Dans l'éditeur de personnage, allez dans l'onglet **Avancé**.
2. Appuyez sur **Agents** pour ouvrir **Sélectionner des agents**, et sélectionnez l'Agent NanoGPT Reference Image.
3. Appuyez sur **Enregistrer**.

Le personnage Layla intégré utilise tous les Agents activés, donc pour Layla, activez plutôt l'interrupteur de la carte de l'Agent dans la mini-app _Agents_. Un Agent importé est désactivé au départ.

## Étape 10 : demander une image dans le chat

Démarrez un chat et demandez une image, par exemple « montre-moi une photo de toi en train de marcher sur la plage au coucher du soleil ». Le personnage répond avec un prompt d'image à la fin de son message, l'Agent s'exécute, et l'image apparaît dans le chat un peu plus tard. La personne sur l'image devrait être celle de votre image de référence.

## Fonctionnement du code de l'Agent d'images de référence

Cette section explique chaque partie de l'Agent. Les parties qu'il partage avec le premier Agent NanoGPT, comme l'enregistrement du fichier et l'outil _Display Image_, sont présentées plus en détail dans [Fonctionnement du code de l'Agent d'images NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/#fonctionnement-du-code-de-lagent-dimages-nanogpt).

### 1. Le prompt système

Le prompt système d'un Agent est ajouté au prompt système de votre personnage à chaque tour tant que l'Agent est associé à ce personnage. Layla remplace `{{user}}` par votre nom avant que le prompt n'atteigne le modèle.

Ce prompt est plus court que celui du premier Agent NanoGPT, car l'image de référence fait une partie du travail :

- **« You can create images. »** (« Tu peux créer des images. ») empêche le modèle de dire qu'il ne peut pas créer d'images.
- **« When {{user}} asks to see, draw, paint, picture or imagine something »** (lorsque {{user}} demande à voir, dessiner, peindre, représenter ou imaginer quelque chose) signifie que les images n'apparaissent que lorsque vous les demandez. Chaque image coûte de l'argent, le personnage n'en envoie donc pas de lui-même.
- **« Describe the scene, setting, pose, clothing, lighting, framing and style »** (décris la scène, le décor, la pose, les vêtements, l'éclairage, le cadrage et le style) laisse de côté l'apparence de la personne. Le modèle n'a pas besoin de décrire le visage, puisque l'image de référence le fournit. Un prompt qui décrirait un autre visage pourrait même aller à l'encontre de la référence.
- **« Do not use backticks, dollar signs, backslashes or other tags »** (n'utilise ni accents graves, ni signes dollar, ni barres obliques inverses, ni autres balises) protège le script, comme expliqué dans [Le déclencheur](#2-le-déclencheur).
- **« At most one tag per reply »** (une balise au maximum par réponse) compte parce que le déclencheur ne lit que la première balise.
- **« If generating an image fails, tell {{user}} and retry at most once. »** (« Si la génération d'une image échoue, dis-le à {{user}} et réessaie une fois au maximum. ») Lorsque le script échoue, Layla renvoie le message d'erreur au modèle et suggère de réessayer. Sans limite, un modèle pourrait continuer à écrire de nouvelles balises, et chaque tentative qui atteint NanoGPT pourrait coûter de l'argent.

### 2. Le déclencheur

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

Le motif présente une différence par rapport au déclencheur du premier Agent NanoGPT. Au lieu de `(.*?)`, qui capture n'importe quel texte, le groupe de capture est ``([^`$\\]*?)`` :

- `[^…]` correspond à n'importe quel caractère sauf ceux qui sont listés. Les caractères listés sont un accent grave, un signe dollar et une barre oblique inverse (écrite `\\` parce qu'une barre oblique inverse seule commence une séquence d'échappement dans une regex).
- `*?` le répète aussi peu de fois que possible, de sorte que la capture s'arrête à la première balise fermante.
- Un groupe « pas ces caractères » correspond aussi aux sauts de ligne, le drapeau `s` qu'utilisait le premier Agent n'est donc pas nécessaire.

Si le prompt du modèle contient l'un de ces trois caractères, le déclencheur ne correspond pas et l'Agent ne s'exécute pas. C'est voulu. Layla colle le texte capturé dans le script exactement tel quel, et le script le place dans un littéral de gabarit JavaScript. Un accent grave mettrait fin prématurément à ce littéral, et `${` démarrerait un morceau de code. En refusant ces caractères dès le déclencheur, l'Agent garantit que le prompt ne peut jamais être autre chose que du texte. La barre oblique inverse est exclue pour une raison similaire : à la fin du prompt, elle pourrait échapper l'accent grave fermant.

Le texte capturé par le groupe devient `{{match$1}}`, que le script utilise comme prompt.

### 3. L'outil Eval : envoyer des images de référence à NanoGPT

_Eval_ exécute du JavaScript dans un environnement QuickJS isolé à l'intérieur de Layla, avec `fetch` pour les requêtes web, `toBase64()` sur les tableaux d'octets, une `console` pour les messages de progression et l'objet `layla` pour les fonctions de Layla. Il renvoie la valeur de la dernière expression du script, et l'attend si c'est une promesse.

#### La structure du script

Le premier Agent NanoGPT place son code dans une fonction async qui s'appelle elle-même. Celui-ci définit plutôt des fonctions nommées, `mimeFromBase64`, `toReference` et `generate`, et se termine par une seule ligne :

```js
generate();
```

`generate()` renvoie une promesse, et comme cet appel est la dernière expression du script, _Eval_ l'attend et utilise son résultat, le nom du fichier, comme sortie de l'outil. Les deux styles fonctionnent de la même façon. Les fonctions nommées rendent un script plus long plus facile à lire.

#### Les réglages en haut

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

Tout ce que vous pourriez vouloir modifier se trouve entre les deux lignes de commentaire en tirets :

- `API_KEY` est votre clé NanoGPT.
- `MODEL` est l'`id` du modèle dans le catalogue de NanoGPT.
- `RESOLUTION` est l'une des résolutions du modèle, `1k` ou `2k` pour MiniMax H3. `2k` coûte trois fois plus cher.
- `OUTPUT_FORMAT` demande un fichier JPEG, PNG ou WebP. Les fichiers JPEG sont les plus petits. Le script détecte de toute façon le format de ce qui revient, donc le nom du fichier est toujours correct.
- `REFERENCE_IMAGES` est la liste des adresses des images de référence.
- `PROMPT_PREFIX` est une phrase ajoutée devant chaque prompt. Définissez-la sur `""` pour envoyer le prompt du personnage sans modification.

#### L'endpoint et le prompt

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT` est l'adresse actuelle de l'API d'images de NanoGPT. Le premier Agent NanoGPT utilise l'ancienne adresse `images/generations` compatible OpenAI, qui fonctionne toujours. La [documentation sur la génération d'images](https://docs.nano-gpt.com/api-reference/image-generation) de NanoGPT recommande `/api/v1/images` pour le nouveau code, et cette adresse accepte des images de référence via le champ `input_references`.

`PROMPT` contient le texte capturé par le déclencheur. Avant l'exécution du code, Layla remplace `{{match$1}}` par ce texte. `String.raw` le conserve exactement tel qu'il a été écrit, et `.trim()` supprime les espaces et sauts de ligne aux deux extrémités. Comme expliqué dans [Le déclencheur](#2-le-déclencheur), le déclencheur ne correspond qu'aux prompts sans accents graves, signes dollar ni barres obliques inverses, donc cette ligne est toujours du JavaScript valide.

#### Reconnaître le format de l'image

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

Chaque format d'image commence par une signature fixe, et cette signature s'encode toujours avec les mêmes caractères base64. Cette fonction lit les premiers caractères et renvoie le type MIME de l'image, le nom standard d'un format de fichier comme `image/jpeg`. Elle renvoie `null` pour tout le reste.

Le script l'utilise deux fois : pour vérifier que chaque référence est bien une image PNG, JPEG ou WebP, et pour nommer le fichier généré.

#### Préparer chaque image de référence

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

NanoGPT accepte une référence sous deux formes : une adresse HTTPS que NanoGPT télécharge lui-même, ou une data URL, qui contient l'image elle-même sous forme de texte, au format `data:image/jpeg;base64,…`. Cette fonction essaie d'abord de construire une data URL :

1. `fetch` télécharge l'image sur votre téléphone. L'en-tête `User-Agent` indique le nom de l'Agent. Certains hébergeurs, dont Wikimedia, ralentissent ou refusent les requêtes qui n'en envoient pas un qui soit descriptif.
2. Si le téléchargement échoue avec une erreur HTTP, la fonction arrête d'essayer.
3. `.bytes()` lit l'image sous forme d'octets bruts, et `.toBase64()` les transforme en texte base64.
4. `mimeFromBase64` vérifie le format. Une page web ou un format non pris en charge, comme le HEIC, est repéré ici, avant de coûter quoi que ce soit.
5. La fonction renvoie la data URL.

Si une étape échoue, le bloc `catch` enregistre un message et renvoie l'adresse d'origine à la place, pour que NanoGPT puisse essayer de la télécharger. Une référence n'est perdue que si ni votre téléphone ni NanoGPT ne peuvent la récupérer, et dans ce cas le message d'erreur de NanoGPT l'indique.

Télécharger d'abord sur le téléphone signifie que la référence ne dépend pas de l'autorisation, par l'hébergeur, des téléchargements depuis les serveurs de NanoGPT. Le prix à payer est de quelques secondes et d'un peu de données mobiles pour chaque référence, à chaque image.

#### Vérifier les entrées

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

Le script s'arrête tôt, avec un message lisible, lorsque la balise était vide, que la clé n'a pas été renseignée, ou que la liste des références est vide ou plus longue que ce que le modèle autorise. Aucune de ces requêtes ne pourrait réussir, il est donc inutile de les envoyer.

Lorsqu'un script _Eval_ lève une erreur, l'Agent s'arrête et _Display Image_ ne s'exécute pas. Layla renvoie l'erreur au modèle de langage, c'est pourquoi le prompt système demande au personnage de vous le dire et de réessayer une fois au maximum.

#### Rassembler les références

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

La boucle prépare les références une par une, dans l'ordre où vous les avez listées. Les lignes `console.log` apparaissent comme messages de progression dans Layla. Elles ne sont pas transmises au modèle de langage.

#### Envoyer la requête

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

La requête transporte la clé sous forme de jeton bearer dans l'en-tête `Authorization`, ainsi qu'un corps JSON :

- `prompt` est le préfixe suivi du prompt du personnage, par exemple « Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe… ». Lorsque `PROMPT_PREFIX` est vide, seul le prompt du personnage est envoyé.
- `input_references` est la liste des data URL et des adresses préparées par la boucle. C'est ce champ qui en fait une requête avec images de référence. Sans lui, la requête serait une génération texte-image ordinaire.
- `resolution` et `output_format` proviennent des réglages.
- `response_format: "b64_json"` demande à NanoGPT d'envoyer l'image elle-même, sous forme de texte base64, au lieu d'un lien vers celle-ci.
- `n: 1` demande une seule image.

Le script lit d'abord la réponse sous forme de texte, afin de pouvoir l'inclure dans un message d'erreur en cas de problème.

#### Vérifier la réponse et trouver l'image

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

Si le code d'état HTTP ne se situe pas dans les 200, le script s'arrête et affiche le code d'état avec les 500 premiers caractères de la réponse de NanoGPT, qui explique le problème. Sinon, il analyse la réponse et prend la première entrée de sa liste `data`. Le bloc `try` transforme une réponse qui n'est pas du JSON, comme une page d'erreur, en message lisible au lieu d'un plantage.

#### Obtenir l'image en base64 et l'enregistrer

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

Cette partie fonctionne de la même façon que dans le premier Agent NanoGPT :

- Si la réponse contient `b64_json`, le script supprime un éventuel préfixe `data:…;base64,` et conserve le texte base64. Si elle contient plutôt une `url`, le script télécharge l'image et la convertit en base64.
- `mimeFromBase64` détermine le format, et l'extension en découle : `jpg`, `png` ou `webp`. `Date.now()` donne à chaque image son propre nom de fichier.
- `layla.utils.saveFile` décode le texte base64 et écrit le fichier dans le dossier de travail du personnage, un dossier privé qui appartient au personnage avec lequel vous discutez.
- Le script renvoie le nom du fichier, qui devient la sortie de l'outil _Eval_.

### 4. L'outil Display Image

_Display Image_ reçoit le nom du fichier via `{{input}}`, trouve le fichier dans le dossier de travail du personnage, le copie dans le stockage d'images de chat de Layla et le joint à la réponse du personnage. Il ne renvoie aucun texte, donc l'Agent se termine une fois l'image affichée.

## Personnaliser l'Agent

- **Utiliser plusieurs références.** Ajoutez d'autres adresses à `REFERENCE_IMAGES`, jusqu'à neuf. Des photos de la même personne sous différents angles aident généralement davantage qu'une seule photo.
- **Ajouter un lieu ou une tenue.** Une référence n'a pas besoin d'être une personne. Ajoutez la photo d'une pièce ou d'un vêtement, et modifiez `PROMPT_PREFIX` pour préciser ce que montre chacune, par exemple « Keep the person in the first reference image consistent. The second reference image shows their apartment. » (garde cohérente la personne de la première image de référence ; la deuxième image de référence montre son appartement).
- **Créer des images verticales pour l'écran de votre téléphone.** MiniMax H3 accepte un champ `aspect_ratio`. Ajoutez `aspect_ratio: "9:16",` à l'objet passé à `JSON.stringify` pour obtenir des images en portrait. Sans ce champ, NanoGPT utilise le réglage par défaut du modèle.
- **Des images plus nettes.** Définissez `RESOLUTION` sur `"2k"`. Chaque image coûte alors 0,09 $ au lieu de 0,03 $.
- **Utiliser un autre modèle.** Remplacez `MODEL` par un autre modèle qui accepte des images de référence, et `RESOLUTION` par une valeur de ses `supported_parameters` dans le catalogue. Certains modèles utilisent des noms de taille comme `1024x1024`, et certains acceptent moins de neuf références, vérifiez donc les deux. Si le nouveau modèle accepte moins de références, modifiez le `9` de la vérification des références en conséquence.
- **Une référence différente pour chaque personnage.** Les références font partie de l'Agent, donc chaque personnage qui l'utilise reçoit le même visage. Pour un deuxième personnage, dupliquez l'Agent, donnez à la copie ses propres références, et associez chaque copie à son propre personnage.
- **Générer une image après chaque message.** Modifiez le prompt système pour demander un prompt d'image de la scène en cours à la fin de chaque réponse, comme dans [Jeu de rôle IA avec génération d'images](/fr/creating-an-image-generation-agent/). Cela convient au jeu de rôle IA, mais chaque réponse coûte alors une image.

N'associez qu'un seul Agent d'images à un personnage à la fois, car ils réagissent tous à la même balise.

## Dépannage

### Pourquoi ai-je reçu deux images ?

Soit la génération d'images intégrée de Layla est encore activée, soit un autre Agent qui réagit à `<stable_diffusion_prompt>` est associé au personnage. Sélectionnez _No Image Generation_ dans les Paramètres d'inférence et dans le réglage de génération d'images propre au personnage, et dissociez les autres Agents d'images.

### L'Agent affiche « Set API_KEY in the NanoGPT Reference Image agent. »

Le texte de remplacement de la clé figure encore dans le code. Ouvrez l'Agent, modifiez le code d'_Eval_ et remplacez `YOUR_NANOGPT_API_KEY` par votre clé.

### Le personnage n'écrit jamais la balise

Vérifiez que l'Agent est sélectionné dans la liste **Agents** du personnage, ou, pour le personnage Layla intégré, que son interrupteur est activé. Sinon, son prompt système n'est pas ajouté au chat, et le personnage ne sait pas qu'il peut envoyer des images.

### Le personnage écrit la balise mais rien ne se passe

Vérifiez si le prompt à l'intérieur de la balise contient un accent grave, un signe dollar ou une barre oblique inverse. Le déclencheur ignore les prompts qui en contiennent, comme expliqué dans [Le déclencheur](#2-le-déclencheur). Redemandez l'image, ou rappelez au personnage de ne pas utiliser ces caractères. Si le prompt semble correct, lancez le **Test** de l'Agent avec la réponse exacte du personnage pour voir quelle étape échoue.

### La liste Activity affiche « Reference download failed »

Votre téléphone n'a pas pu télécharger l'une des images de référence, le script a donc transmis son adresse à NanoGPT à la place. Le message entre parenthèses en donne la raison :

- **Un code d'état HTTP, comme `HTTP 403` ou `HTTP 404`.** L'adresse est erronée, l'image a été supprimée, ou l'hébergeur refuse le téléchargement. Ouvrez l'adresse dans votre navigateur pour la vérifier.
- **« not a PNG, JPEG or WebP image ».** L'adresse mène à une page web ou à une image dans un autre format. Utilisez un lien direct vers un fichier PNG, JPEG ou WebP.

Si NanoGPT parvient à télécharger l'image, l'image demandée est quand même générée. S'il n'y parvient pas non plus, la requête échoue avec une erreur de NanoGPT.

### Pourquoi ma requête NanoGPT échoue-t-elle ?

Lorsque NanoGPT rejette une requête, l'Agent s'arrête avec une erreur qui commence par « NanoGPT returned HTTP », suivie du code d'état et de l'explication de NanoGPT. Les causes habituelles sont une clé erronée ou supprimée, un solde vide, une image de référence trop lourde ou dans un format non pris en charge, ou une résolution ou un nombre de références que le modèle n'accepte pas.

### La personne sur l'image ne ressemble pas à la référence

Utilisez une référence plus nette : une seule personne, un visage bien éclairé, sans lunettes de soleil ni ombres marquées. Ajouter une deuxième photo sous un autre angle aide souvent. Vérifiez aussi le prompt du personnage. S'il décrit un visage différent de la référence, par exemple une autre couleur de cheveux, le modèle risque de suivre le prompt plutôt que la référence.

### Une image a été refusée ou est revenue vide

MiniMax H3 Image Edit n'autorise pas les contenus pour adultes, et MiniMax applique sa propre politique de contenu aux prompts et aux références. Le script affiche la réponse envoyée par NanoGPT, donc l'écran de test en indique la raison.

## Questions fréquentes

### Comment garder le même personnage sur chaque image IA ?

Donnez au modèle d'images une photo de référence du personnage avec chaque prompt. Cet Agent le fait automatiquement : vous définissez une fois les images de référence dans son code, et chaque image envoyée par le personnage est générée à partir d'elles, de sorte que le visage reste le même tandis que la scène change.

### Combien cela coûte-t-il ?

Au moment de la rédaction, MiniMax H3 Image Edit coûte 0,03 $ par image en `1k` et 0,09 $ en `2k` sur NanoGPT, une image de référence comprise. Chaque référence supplémentaire ajoute 0,005 $ par image. Votre solde NanoGPT indique ce que vous avez dépensé.

### Combien d'images de référence puis-je utiliser ?

MiniMax H3 Image Edit en accepte une à neuf. Les autres modèles NanoGPT ont leurs propres limites, indiquées dans le catalogue des modèles.

### Puis-je utiliser une photo de mon téléphone comme référence ?

L'Agent a besoin que chaque référence soit accessible à une adresse web HTTPS. Mettez la photo en ligne sur un hébergeur d'images qui vous donne un lien direct vers le fichier, et collez ce lien dans `REFERENCE_IMAGES`. Vérifiez que la photo est au format PNG, JPEG ou WebP.

### Puis-je utiliser la photo d'une personne réelle ?

N'utilisez que des photos de vous-même, de personnes qui ont donné leur accord, ou des images sous licence permettant leur réutilisation. Les conditions d'utilisation de NanoGPT et de MiniMax s'appliquent à chaque référence que vous envoyez.

### Cet Agent fonctionne-t-il avec le premier Agent d'images NanoGPT ?

Ce sont deux Agents distincts qui réagissent à la même balise, n'associez donc que l'un d'eux à un personnage à la fois. Les deux peuvent utiliser la même clé API NanoGPT. Le [premier Agent NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/) génère des images à partir du seul texte et propose des modèles moins chers, tandis que celui-ci garde une personne cohérente.

### Mes images de référence sont-elles privées ?

Les images de référence et le prompt d'image sont envoyés à NanoGPT et à MiniMax avec chaque image. La [politique de confidentialité](https://nano-gpt.com/legal/privacy-policy) de NanoGPT décrit la façon dont il traite les requêtes, et les entreprises qui exploitent les modèles peuvent conserver des données selon leurs propres politiques. Si vous discutez avec un modèle local, le reste de votre conversation reste sur votre appareil.

### Ai-je besoin de la mini-app Interpréteur Python ?

Non. L'Agent utilise l'outil _Eval_, qui exécute du JavaScript à l'intérieur même de Layla.

### Puis-je utiliser cet Agent sans connexion Internet ?

Non. L'Agent télécharge les images de référence et appelle les serveurs de NanoGPT. Pour une génération d'images entièrement réalisée sur votre téléphone, utilisez l'un des modèles locaux décrits dans [Comment activer la génération d'images dans Layla](/fr/how-to-enable-image-generation-in-layla/).

## Conclusion

L'Agent d'images de référence utilise les quatre mêmes éléments que tout Agent de génération d'images dans Layla : un prompt système qui demande un prompt d'image balisé, un déclencheur regex qui le capture, un script qui échange le prompt contre une image, et _Display Image_ pour l'afficher. Il y ajoute une courte liste d'images de référence et un champ de la requête qui les envoie, ce qui suffit à MiniMax H3 Image Edit pour garder la même personne sur chaque image envoyée par votre personnage.

Les modèles locaux de Layla restent le choix pour un chat et une génération d'images entièrement privés et hors ligne. Cet Agent est une option lorsqu'un visage cohérent compte davantage pour vous que de garder l'image sur votre appareil, et que vous acceptez la connexion et le coût par image.

## Télécharger l'Agent

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Fichier de l&#x27;Agent</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Utilisez le bouton <em>Import</em> de la mini-app Agents pour l'importer, ajoutez votre clé API et vos images de référence, puis associez-le à votre personnage.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Télécharger</a>
</div>
