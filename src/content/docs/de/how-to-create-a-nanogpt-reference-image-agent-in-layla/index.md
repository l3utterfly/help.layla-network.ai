---
title: "Einheitliche KI-Charakterbilder mit Referenzfotos: ein NanoGPT-Agent für Layla"
description: "Dasselbe Gesicht in jedem KI-Bild: Baue auf Android einen Layla-Agenten, der Referenzfotos an das Modell MiniMax H3 Image Edit von NanoGPT sendet."
category: Image generation
order: 65
keywords:
  - einheitliche KI-Charakterbilder
  - KI-Bildgenerator für einheitliche Charaktere
  - derselbe Charakter in jedem KI-Bild
  - KI-Bilderzeugung mit Referenzbild
  - Referenzbild-API
  - Image-to-Image-API
  - Bildbearbeitungs-API
  - NanoGPT-Referenzbilder
  - NanoGPT Image Edit
  - NanoGPT input_references
  - NanoGPT-API für Bilderzeugung
  - NanoGPT-API-Schlüssel
  - MiniMax H3 Image Edit
  - MiniMax-Bildbearbeitungs-API
  - KI-Bild mit Charakterreferenz
  - KI-Bildgenerator mit einheitlichem Gesicht
  - KI-Chat mit Bilderzeugung
  - KI-Chatbot, der Bilder senden kann
  - KI-Rollenspiel mit Bilderzeugung
  - KI-Charakterbilder erzeugen
  - KI-Bildgenerator für Android
  - lokales LLM mit Cloud-Bilderzeugung
  - JavaScript-KI-Agent
  - Layla Eval-Tool
  - Layla JavaScript-Agent
  - Layla-Agent für Bilderzeugung
  - Layla-Agenten
lastUpdated: 2026-12-08
translationKey: how-to-create-a-nanogpt-reference-image-agent-in-layla
ai_translated: true
---

**Ein Referenzbild-Agent sendet zusammen mit jeder Bildbeschreibung ein oder mehrere Fotos einer Person an ein Bildmodell, sodass in jedem Bild, das dein KI-Charakter sendet, dasselbe Gesicht erscheint.** Diese Anleitung baut diesen Agenten in Layla, einer KI-Chat-App für Android, mit dem Modell MiniMax H3 Image Edit von NanoGPT. Wenn dein Charakter in seiner Antwort ein Bild beschreibt, lädt der Agent deine Referenzfotos herunter, sendet sie zusammen mit der Beschreibung an NanoGPT, speichert das zurückgegebene Bild und zeigt es in der Unterhaltung an.

Bildmodelle, die nur mit Text arbeiten, zeichnen jedes Mal einen neuen Fremden, auch wenn die Beschreibung dieselbe Person beschreibt. Ein Referenzbild löst das: Das Modell übernimmt die Identität aus dem Foto und ändert nur die Szene, die Kleidung, die Pose oder den Stil.

Diese Anleitung folgt demselben Aufbau wie [NanoGPT-Bilderzeugung in Layla](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/). Der erste Teil baut den Agenten Schritt für Schritt in der Mini-App _Agenten_. Der zweite Teil erklärt seinen JavaScript-Code Zeile für Zeile, mit dem Schwerpunkt auf dem, was neu ist: die Vorbereitung der Referenzbilder und ihr Versand an NanoGPT. Wenn du den Agenten nicht selbst bauen möchtest, kannst du die fertige Agent-Datei herunterladen und stattdessen importieren.

Der Agent braucht eine Internetverbindung. Deine Bildbeschreibung und deine Referenzfotos werden an NanoGPT und an MiniMax gesendet, und jedes Bild wird von deinem NanoGPT-Guthaben bezahlt. Wenn du mit einem lokalen Modell chattest, bleibt der Rest deiner Unterhaltung auf deinem Gerät.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent-Datei</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Ohne NanoGPT-API-Schlüssel funktioniert sie nicht; wie du ihn bekommst, erklärt die Anleitung weiter unten.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Herunterladen</a>
</div>

## Warum Referenzbilder für Bilder von KI-Charakteren nutzen?

- **Dasselbe Gesicht in jedem Bild.** Die Bildbeschreibung muss nur die Szene beschreiben. Das Referenzfoto trägt die Identität, sodass dein Charakter wie dieselbe Person aussieht, ob am Strand, in einer Bibliothek oder als Aquarell gezeichnet.
- **Der Charakter muss nichts davon wissen.** Der Agent fügt jeder Bildbeschreibung selbst eine kurze Anweisung zum Referenzbild hinzu. Das Sprachmodell deines Charakters schreibt eine gewöhnliche Bildbeschreibung, sodass auch ein kleines lokales Modell einheitliche Bilder erhält.
- **Bis zu neun Referenzen.** MiniMax H3 Image Edit akzeptiert zwischen einem und neun Bildern. Mehrere Fotos derselben Person aus verschiedenen Blickwinkeln geben dem Modell mehr Anhaltspunkte, und du kannst auch ein Foto eines Ortes oder eines Outfits hinzufügen.
- **Bezahlung pro Bild, ohne Abonnement.** Zum Zeitpunkt der Erstellung kostet ein 1K-Bild mit einer Referenz bei NanoGPT 0,03 $, und jede weitere Referenz kostet 0,005 $ zusätzlich.
- **Funktioniert mit jedem Chatmodell.** Der Agent reagiert nur auf die Antwort des Charakters, du kannst also ein privates Offline-LLM für die Unterhaltung behalten. Nur die Bildbeschreibung und die Referenzfotos verlassen dein Smartphone.

## So funktioniert der Referenzbild-Agent im Überblick

Der Ablauf ist derselbe wie bei den anderen Agenten zur Bilderzeugung in Layla, mit einem zusätzlichen Schritt im Skript:

```text
You ask for an image
  -> the character replies with a tagged image prompt
  -> the Agent's trigger spots the tag
  -> the Eval tool downloads the reference images, sends them and the prompt to NanoGPT, and saves the picture
  -> the Display Image tool shows it in the chat
```

Der Agent hat die üblichen drei Teile:

1. **Ein System-Prompt** teilt dem Sprachmodell deines Charakters mit, dass es Bilder erstellen kann, und zwar indem es eine Bildbeschreibung in `<stable_diffusion_prompt></stable_diffusion_prompt>`-Tags schreibt.
2. **Ein Trigger** überwacht die Antworten des Modells. Enthält eine Antwort den Tag, erfasst der Trigger den Text darin und startet den Agenten.
3. **Zwei Tools** laufen nacheinander. _Eval_ führt ein JavaScript-Programm aus, das die Referenzbilder vorbereitet, NanoGPT aufruft und das Bild als Datei speichert. _Display Image_ nimmt diese Datei und zeigt sie im Chat an.

Die Referenzbilder werden im Code des Agenten festgelegt, nicht im Chat. Sie bleiben für jedes Bild gleich, bis du sie änderst, und genau das hält den Charakter einheitlich.

## Was du brauchst

- Die Mini-App _Agenten_. Falls du noch nicht mit Agenten gearbeitet hast, lies zuerst [So aktivierst du Agenten, Funktionen und Tool-Aufrufe in Layla](/de/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Ein NanoGPT-Konto mit Guthaben und einen NanoGPT-API-Schlüssel.
- Ein bis neun Referenzbilder, jeweils unter einer HTTPS-Webadresse erreichbar. [Referenzbilder auswählen und hosten](#referenzbilder-auswählen-und-hosten) erklärt, was funktioniert.
- Eine Internetverbindung.

## So bekommst du einen NanoGPT-API-Schlüssel

Der Schlüssel ist dieselbe Art von Schlüssel, die der [NanoGPT-Agent zur Bilderzeugung](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/#so-bekommst-du-einen-nanogpt-api-schlüssel) verwendet. Wenn du schon einen hast, kannst du ihn auch hier verwenden.

1. Melde dich bei [nano-gpt.com](https://nano-gpt.com) an und lade auf der [Balance-Seite](https://nano-gpt.com/balance) Guthaben auf. NanoGPT funktioniert mit Vorauszahlung, und jedes Bild wird von deinem Guthaben abgezogen.
2. Wähle in der Seitenleiste **API** oder rufe [nano-gpt.com/api](https://nano-gpt.com/api) auf.
3. Wähle **Create API key** oben rechts im Abschnitt _API keys_.
4. Wähle das Augensymbol neben dem neuen Schlüssel, um ihn anzuzeigen, oder das Kopiersymbol, um ihn zu kopieren. NanoGPT-Schlüssel beginnen mit `sk-nano-`.

![Die Seite API integration von NanoGPT mit ausgewähltem Eintrag API in der Seitenleiste und einer Liste API keys mit einem Schlüssel, sk-nano-...80ff, daneben Augen- und Kopiersymbol, sowie der Schaltfläche Create API key oben rechts.](./nano-gpt-api-key.png)

Behandle den Schlüssel wie ein Passwort. Jeder, der ihn hat, kann Bilder erzeugen, die von deinem Guthaben bezahlt werden.

## MiniMax H3 Image Edit: Grenzen und Preise

Der Agent nutzt `minimax-h3/image-edit`, das NanoGPT als Modell beschreibt, das Bilder anhand von bis zu neun Referenzen bearbeitet und dabei die Identität erhält. Sein Eintrag im Modellkatalog von NanoGPT unter `https://api.nano-gpt.com/api/v1/images/models` nennt zum Zeitpunkt der Erstellung diese Angaben:

| Einstellung                | Wert                                                                 |
| -------------------------- | -------------------------------------------------------------------- |
| Modell-ID                  | `minimax-h3/image-edit`                                              |
| Auflösungen                | `1k`, `2k`                                                           |
| Seitenverhältnisse         | `auto` sowie Verhältnisse von `1:1` bis `21:9`, darunter `9:16`      |
| Referenzbilder             | 1 bis 9                                                              |
| Referenzformate            | PNG, JPEG, WebP                                                      |
| Größenlimit für Referenzen | 30 MB und zwischen 8 und 16.384 Pixeln pro Seite                     |
| Preis pro Bild             | 0,03 $ bei `1k`, 0,09 $ bei `2k`, eine Referenz inklusive            |
| Zusätzliche Referenzen     | 0,005 $ für jede Referenz nach der ersten, bei jedem Bild            |
| Inhalte für Erwachsene     | Nicht erlaubt: Der Katalog kennzeichnet das Modell mit `nsfw: false` |

Mit drei Referenzen bei `1k` kostet zum Beispiel jedes Bild 0,03 $ + 2 × 0,005 $ = 0,04 $.

Auch andere NanoGPT-Modelle akzeptieren Referenzbilder, und dasselbe Anfrageformat funktioniert mit vielen davon. Das sind einige der Modelle, die zum Zeitpunkt der Erstellung aufgelistet sind:

| Modell               | Modell-ID              | Preis pro Bild               | Referenzen |
| -------------------- | ---------------------- | ---------------------------- | ---------- |
| Nano Banana Edit     | `nano-banana-edit`     | 0,039 $                      | bis zu 4   |
| GPT Image 2          | `gpt-image-2`          | etwa 0,066 $ bei `1024x1024` | bis zu 4   |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | 0,07 $                       | bis zu 6   |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | 0,14 $ bei `1k` und `2k`     | bis zu 10  |

Jedes Modell hat eigene Größen und Grenzen, die im Katalog in seinen `supported_parameters` stehen. [Ein anderes Modell verwenden](#den-agenten-anpassen) weiter unten erklärt, was du ändern musst.

## Referenzbilder auswählen und hosten

Das Referenzfoto bestimmt, wie gut jedes Bild wird. Es lohnt sich also, es sorgfältig auszuwählen:

- **Eine deutlich erkennbare Person.** Ein einzelnes, gut beleuchtetes Gesicht, das ungefähr in die Kamera blickt, funktioniert am besten. Bei einem Gruppenfoto muss das Modell raten, welche Person es übernehmen soll.
- **Mehr als ein Blickwinkel hilft.** Zwei oder drei Fotos derselben Person, etwa ein Porträt und eine Halbkörperaufnahme, geben dem Modell mehr Anhaltspunkte. Jedes weitere Foto erhöht den Preis jedes Bildes um 0,005 $.
- **Verwende einen direkten Link auf die Bilddatei.** Die Adresse muss mit `https://` beginnen und das Bild selbst öffnen, nicht eine Webseite, die es anzeigt. Ein Link, der auf `.jpg`, `.png` oder `.webp` endet, ist meist ein direkter Link. Bei den meisten Bild-Hostern bekommst du einen, indem du das Bild einzeln öffnest und seine Adresse kopierst.
- **Nur PNG, JPEG oder WebP.** Andere Formate, etwa HEIC-Fotos mancher Smartphones, werden abgelehnt.
- **Verwende nur Fotos, die du verwenden darfst.** Verwende nur Bilder von dir selbst, von Personen, die zugestimmt haben, oder Bilder, die zur Weiterverwendung lizenziert sind. Die Bedingungen von NanoGPT und MiniMax gelten für jede Referenz, die du sendest.

Die Agent-Datei enthält bereits ein Referenzbild, damit du sie sofort testen kannst: _Smiling in a cornfield_ von Allef Vinicius, ein gemeinfreies Foto (CC0 1.0) auf [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>). Ersetze es durch deine eigenen Bilder, sobald du weißt, dass der Agent funktioniert.

## Schritt 1: Laylas Standard-Bilderzeugung ausschalten

Öffne deine _Inferenz-Einstellungen_, scrolle zum Abschnitt _Bilderzeugung_ und wähle das Bilderzeugungsmodell aus. Wähle in der Liste _Select Model_ den Eintrag **No Image Generation** (keine Bilderzeugung).

![Der Bildschirm Inferenz-Einstellungen mit geöffneter Liste Select Model und ausgewähltem Eintrag No Image Generation.](./no-img-gen-settings.jpg)

Laylas integrierte Bilderzeugung liest denselben Tag `<stable_diffusion_prompt>` aus der Antwort eines Charakters. Ist noch ein Modell ausgewählt, erzeugt Layla aus dem Tag ein eigenes Bild, und du erhältst zwei Bilder. Ist _No Image Generation_ ausgewählt, bleibt der Tag für den Agenten übrig.

Das Modell in den _Inferenz-Einstellungen_ ist nur der Standard. Ein eigener Charakter kann ein eigenes Bilderzeugungsmodell haben, das an dessen Stelle tritt. Wenn der Charakter, mit dem du chatten wirst, eines hat, öffne den Charakter-Editor, wechsle zum Tab **Erweitert**, tippe auf **Image generation** und wähle auch dort **No Image Generation**. [Bildgenerierung für einzelne Charaktere einstellen](/de/how-to-enable-image-generation-in-layla/#bildgenerierung-für-einzelne-charaktere-einstellen) zeigt, wo sich das befindet.

Wenn du auch den [NanoGPT-Agenten zur Bilderzeugung](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/), den [OpenRouter-Agenten](/de/how-to-use-the-openrouter-image-generation-agent/), den [Nano-Banana-Agenten](/de/how-to-use-the-google-nano-banana-image-generation-agent/) oder einen anderen Agenten nutzt, der auf `<stable_diffusion_prompt>` reagiert, entferne ihn aus demselben Grund von deinem Charakter, wie in [Schritt 9](#schritt-9-den-agenten-mit-deinem-charakter-verknüpfen) beschrieben.

## Schritt 2: Einen neuen Agenten erstellen

Öffne die Mini-App _Agenten_. Am schnellsten beginnst du einen neuen Agenten, indem du einen vorhandenen kopierst und seinen Inhalt ersetzt:

1. Wähle auf der Karte eines beliebigen Agenten **More** und dann **Duplicate**.
2. Wähle auf der Kopie **Edit**. Der Bildschirm _Edit Agent_ öffnet sich mit den Angaben des Agenten, seinen Triggern und seinem Tool-Ablauf.
3. Entferne die vorhandenen Trigger der Kopie jeweils mit dem Papierkorbsymbol und jedes ihrer Tools mit **Remove tool**, sodass du mit einem leeren Agenten beginnst.

Wenn du die Bauschritte lieber überspringen möchtest, lade die Agent-Datei aus dieser Anleitung herunter und nutze stattdessen die Schaltfläche **Import** oben in der Mini-App _Agenten_. Mach dann bei [Schritt 7](#schritt-7-deinen-api-schlüssel-und-deine-referenzbilder-eintragen) weiter.

## Schritt 3: Den Agenten benennen und den System-Prompt hinzufügen

Fülle die drei Felder oben auf dem Bildschirm _Edit Agent_ aus:

- **Name**: `NanoGPT Reference Image` oder ein anderer Name, den du wiedererkennst.
- **Description**: ein Satz für dich selbst, zum Beispiel „Erzeugt Bilder mit MiniMax H3 Image Edit von NanoGPT und hält die Person aus einem Referenzfoto einheitlich.“
- **System Prompt**: Füge den folgenden Text ein.

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

[So funktioniert der System-Prompt](#1-der-system-prompt) weiter unten erklärt, warum er kürzer ist als der im ersten NanoGPT-Agenten.

## Schritt 4: Den Trigger hinzufügen

Füge unter _Triggers_ einen Trigger hinzu und wähle in der Liste der Trigger-Typen **Regex**. Richte ihn so ein:

- **Regex**: Füge dieses Muster ein.

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output**: Schalte diese Option ein. Der Trigger prüft dann die Antworten deines Charakters statt deiner Nachrichten.
- **Group**: Bei nur einem Trigger spielt die Gruppe keine Rolle. Die Agent-Datei verwendet _AND_.

## Schritt 5: Das Tool Eval hinzufügen

Wähle unter _Tools flow_ **Add tool** und dann **Eval**. Lass _Input mode_ auf **Fixed inputs** und füge diesen Code in das Feld `code` ein:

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

_Fixed inputs_ bedeutet, dass der Code genau so ausgeführt wird, wie er dasteht. Der andere Modus, _AI decides_, würde das Sprachmodell bitten, die Eingabe des Tools selbst zu schreiben, und das braucht dieser Agent nicht.

## Schritt 6: Das Tool Display Image hinzufügen

Wähle erneut **Add tool** und dann **Display Image**. Es erscheint im Tool-Ablauf unter _Eval_ und läuft daher als zweites. Setze sein Feld `imagePath` auf:

```text
{{input}}
```

Wähle **Save changes**.

## Schritt 7: Deinen API-Schlüssel und deine Referenzbilder eintragen

Öffne den Agenten mit **Edit** und suche den Einstellungsblock oben im Code von _Eval_.

1. Ersetze `YOUR_NANOGPT_API_KEY` durch deinen Schlüssel und behalte die Anführungszeichen bei.
2. Ersetze die Adresse in `REFERENCE_IMAGES` durch die Adresse deines eigenen Referenzbildes. Wenn du mehrere verwenden möchtest, setze jede Adresse in Anführungszeichen und trenne sie durch Kommas:

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. Wenn deine Referenzen etwas anderes als eine Person zeigen, etwa ein Haustier oder einen Gegenstand, passe `PROMPT_PREFIX` entsprechend an, zum Beispiel `"Keep the cat in the reference image consistent."`
4. Speichere den Agenten.

Für deinen ersten Test kannst du das Standard-Referenzbild beibehalten und es ändern, sobald der Agent funktioniert.

Dein Schlüssel ist jetzt im Agenten gespeichert. Bevor du den Agenten teilst oder mit **Share** exportierst, setze wieder den Platzhalter ein.

## Schritt 8: Den Agenten testen

Wähle **Test** auf der Karte des Agenten. Im Testbildschirm:

1. Schalte **Test as output** ein. Der Trigger des Agenten prüft nur die Antworten des Charakters, also muss auch die Testeingabe als Antwort behandelt werden.
2. Gib eine Antwort ein, die den Tag enthält, zum Beispiel:

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. Starte den Test.

Die Liste _Activity_ zeigt während der Ausführung den Status jedes Tools sowie die Fortschrittsmeldungen des Skripts, „Preparing reference images...“ und „Generating image with NanoGPT...“. Ein erfolgreicher Test sendet eine echte Anfrage an NanoGPT, die ein Bild kostet, und beide Tools laufen ohne Fehler durch. Bricht das Skript mit einem Fehler ab, erscheint die Fehlermeldung beim Schritt _Eval_. Die häufigsten Fehler stehen unter [Fehlerbehebung](#fehlerbehebung).

Der Test stellt das Bild nicht in einen Chat. Sobald der Test erfolgreich ist, probiere den Agenten in einer echten Unterhaltung aus.

## Schritt 9: Den Agenten mit deinem Charakter verknüpfen

Agenten werden in Layla jedem Charakter einzeln zugewiesen:

1. Wechsle im Charakter-Editor zum Tab **Erweitert**.
2. Tippe auf **Agenten**, um **Agenten auswählen** zu öffnen, und wähle den NanoGPT-Referenzbild-Agenten aus.
3. Tippe auf **Speichern**.

Der integrierte Charakter Layla nutzt jeden aktivierten Agenten. Schalte für Layla daher stattdessen den Schalter auf der Karte des Agenten in der Mini-App _Agenten_ ein. Ein importierter Agent ist zunächst ausgeschaltet.

## Schritt 10: Im Chat um ein Bild bitten

Starte einen Chat und bitte um ein Bild, zum Beispiel „Zeig mir ein Bild von dir, wie du bei Sonnenuntergang am Strand spazieren gehst“. Der Charakter antwortet mit einer Bildbeschreibung am Ende seiner Nachricht, der Agent läuft, und kurz darauf erscheint das Bild im Chat. Die Person im Bild sollte die Person aus deinem Referenzbild sein.

## So funktioniert der Code des Referenzbild-Agenten

Dieser Abschnitt erklärt jedes Teil des Agenten. Die Teile, die er mit dem ersten NanoGPT-Agenten gemeinsam hat, etwa das Speichern der Datei und das Tool _Display Image_, werden ausführlicher in [So funktioniert der Code des NanoGPT-Bild-Agenten](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/#so-funktioniert-der-code-des-nanogpt-bild-agenten) behandelt.

### 1. Der System-Prompt

Der System-Prompt eines Agenten wird bei jedem Durchgang an den System-Prompt deines Charakters angehängt, solange der Agent mit diesem Charakter verknüpft ist. Bevor der Prompt das Modell erreicht, ersetzt Layla `{{user}}` durch deinen Namen.

Dieser Prompt ist kürzer als der im ersten NanoGPT-Agenten, weil das Referenzbild einen Teil der Arbeit übernimmt:

- **„You can create images.“** (Du kannst Bilder erstellen) verhindert, dass das Modell sagt, es könne keine Bilder machen.
- **„When {{user}} asks to see, draw, paint, picture or imagine something“** (wenn der Nutzer etwas sehen, zeichnen, malen, abbilden oder sich vorstellen möchte) bedeutet, dass Bilder nur erscheinen, wenn du darum bittest. Jedes Bild kostet Geld, deshalb sendet der Charakter keine Bilder von sich aus.
- **„Describe the scene, setting, pose, clothing, lighting, framing and style“** (Szene, Umgebung, Pose, Kleidung, Beleuchtung, Bildausschnitt und Stil beschreiben) lässt das Aussehen der Person weg. Das Modell muss das Gesicht nicht beschreiben, weil das Referenzbild es liefert. Ein Prompt, der ein anderes Gesicht beschreibt, könnte sogar gegen die Referenz arbeiten.
- **„Do not use backticks, dollar signs, backslashes or other tags“** (keine Backticks, Dollarzeichen, Backslashes oder anderen Tags verwenden) schützt das Skript, wie in [Der Trigger](#2-der-trigger) erklärt.
- **„At most one tag per reply“** (höchstens ein Tag pro Antwort) ist wichtig, weil der Trigger nur den ersten Tag liest.
- **„If generating an image fails, tell {{user}} and retry at most once.“** (Wenn die Bilderzeugung fehlschlägt, sag es dem Nutzer und versuche es höchstens einmal erneut.) Wenn das Skript fehlschlägt, sendet Layla die Fehlermeldung an das Modell zurück und schlägt einen erneuten Versuch vor. Ohne Begrenzung könnte ein Modell immer neue Tags schreiben, und jeder Versuch, der NanoGPT erreicht, könnte Geld kosten.

### 2. Der Trigger

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

Das Muster unterscheidet sich in einem Punkt vom Trigger des ersten NanoGPT-Agenten. Statt `(.*?)`, das beliebigen Text erfasst, lautet die Erfassungsgruppe ``([^`$\\]*?)``:

- `[^…]` passt auf jedes Zeichen außer den aufgeführten. Die aufgeführten Zeichen sind ein Backtick, ein Dollarzeichen und ein Backslash (geschrieben als `\\`, weil ein einzelner Backslash in einem Regex eine Escape-Sequenz beginnt).
- `*?` wiederholt das so wenige Male wie möglich, sodass die Erfassung am ersten schließenden Tag endet.
- Eine Gruppe nach dem Muster „nicht diese Zeichen“ erfasst auch Zeilenumbrüche, das Flag `s`, das der erste Agent verwendet hat, wird also nicht gebraucht.

Enthält die Bildbeschreibung des Modells eines dieser drei Zeichen, passt der Trigger nicht, und der Agent läuft nicht. Das ist beabsichtigt. Layla fügt den erfassten Text genau so in das Skript ein, wie er ist, und das Skript setzt ihn in ein JavaScript-Template-Literal. Ein Backtick würde dieses Literal vorzeitig beenden, und `${` würde ein Stück Code beginnen. Indem der Trigger selbst diese Zeichen ablehnt, stellt der Agent sicher, dass die Beschreibung immer nur Text sein kann. Ein Backslash ist aus einem ähnlichen Grund ausgeschlossen: Am Ende der Beschreibung könnte er den schließenden Backtick maskieren.

Der von der Gruppe erfasste Text wird zu `{{match$1}}`, das das Skript als Prompt verwendet.

### 3. Das Tool Eval: Referenzbilder an NanoGPT senden

_Eval_ führt JavaScript in einer abgeschotteten QuickJS-Laufzeitumgebung innerhalb von Layla aus, mit `fetch` für Webanfragen, `toBase64()` für Byte-Arrays, einer `console` für Fortschrittsmeldungen und dem Objekt `layla` für die Funktionen von Layla. Es gibt den Wert des letzten Ausdrucks im Skript zurück und wartet darauf, wenn dieser ein Promise ist.

#### Der Aufbau des Skripts

Der erste NanoGPT-Agent packt seinen Code in eine asynchrone Funktion, die sich selbst aufruft. Dieser definiert stattdessen benannte Funktionen, `mimeFromBase64`, `toReference` und `generate`, und endet mit einer Zeile:

```js
generate();
```

`generate()` gibt ein Promise zurück, und weil dieser Aufruf der letzte Ausdruck des Skripts ist, wartet _Eval_ darauf und verwendet sein Ergebnis, den Dateinamen, als Ausgabe des Tools. Beide Varianten funktionieren gleich. Benannte Funktionen halten ein längeres Skript übersichtlicher.

#### Einstellungen am Anfang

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

Alles, was du eventuell ändern möchtest, steht zwischen den beiden gestrichelten Kommentarzeilen:

- `API_KEY` ist dein NanoGPT-Schlüssel.
- `MODEL` ist die `id` des Modells aus dem Katalog von NanoGPT.
- `RESOLUTION` ist eine der Auflösungen des Modells, bei MiniMax H3 `1k` oder `2k`. `2k` kostet dreimal so viel.
- `OUTPUT_FORMAT` fordert eine JPEG-, PNG- oder WebP-Datei an. JPEG-Dateien sind am kleinsten. Das Skript erkennt das Format dessen, was zurückkommt, ohnehin selbst, sodass der Dateiname immer stimmt.
- `REFERENCE_IMAGES` ist die Liste der Adressen der Referenzbilder.
- `PROMPT_PREFIX` ist ein Satz, der vor jede Bildbeschreibung gesetzt wird. Setze ihn auf `""`, um die Beschreibung des Charakters unverändert zu senden.

#### Der Endpunkt und der Prompt

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT` ist die aktuelle Adresse der Bild-API von NanoGPT. Der erste NanoGPT-Agent verwendet die ältere OpenAI-kompatible Adresse `images/generations`, die weiterhin funktioniert. Die [Dokumentation zur Bilderzeugung](https://docs.nano-gpt.com/api-reference/image-generation) von NanoGPT empfiehlt `/api/v1/images` für neuen Code, und dieser Endpunkt akzeptiert Referenzbilder über das Feld `input_references`.

`PROMPT` enthält den Text, den der Trigger erfasst hat. Bevor der Code läuft, ersetzt Layla `{{match$1}}` durch diesen Text. `String.raw` erhält ihn genau so, wie er geschrieben wurde, und `.trim()` entfernt Leerzeichen und Zeilenumbrüche an beiden Enden. Wie in [Der Trigger](#2-der-trigger) erklärt, passt der Trigger nur auf Beschreibungen ohne Backticks, Dollarzeichen oder Backslashes, diese Zeile ist also immer gültiges JavaScript.

#### Das Bildformat erkennen

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

Jedes Bildformat beginnt mit einer festen Signatur, und diese Signatur ergibt in Base64 immer dieselben Zeichen. Diese Funktion liest die ersten Zeichen und gibt den MIME-Typ des Bildes zurück, die Standardbezeichnung eines Dateiformats wie `image/jpeg`. Für alles andere gibt sie `null` zurück.

Das Skript verwendet sie zweimal: um zu prüfen, ob jede Referenz wirklich ein PNG-, JPEG- oder WebP-Bild ist, und um die erzeugte Datei zu benennen.

#### Jedes Referenzbild vorbereiten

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

NanoGPT akzeptiert eine Referenz in zwei Formen: als HTTPS-Adresse, von der NanoGPT das Bild selbst herunterlädt, oder als Data-URL, die das Bild selbst als Text in der Form `data:image/jpeg;base64,…` enthält. Diese Funktion versucht zuerst, eine Data-URL zu erstellen:

1. `fetch` lädt das Bild auf deinem Smartphone herunter. Der Header `User-Agent` nennt den Agenten. Manche Hoster, darunter Wikimedia, verlangsamen oder verweigern Anfragen, die keinen aussagekräftigen User-Agent senden.
2. Schlägt der Download mit einem HTTP-Fehler fehl, bricht die Funktion den Versuch ab.
3. `.bytes()` liest das Bild als rohe Bytes, und `.toBase64()` wandelt sie in Base64-Text um.
4. `mimeFromBase64` prüft das Format. Eine Webseite oder ein nicht unterstütztes Format wie HEIC wird hier abgefangen, bevor es etwas kostet.
5. Die Funktion gibt die Data-URL zurück.

Schlägt ein Schritt fehl, schreibt der `catch`-Block eine Meldung und gibt stattdessen die ursprüngliche Adresse zurück, damit NanoGPT versuchen kann, das Bild herunterzuladen. Eine Referenz geht nur verloren, wenn weder dein Smartphone noch NanoGPT sie abrufen kann, und in diesem Fall sagt das die Fehlermeldung von NanoGPT.

Weil das Bild zuerst auf dem Smartphone heruntergeladen wird, hängt die Referenz nicht davon ab, ob ein Hoster den Servern von NanoGPT den Abruf erlaubt. Das kostet bei jedem Bild ein paar Sekunden und etwas mobile Daten pro Referenz.

#### Die Eingaben prüfen

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

Das Skript bricht früh mit einer verständlichen Meldung ab, wenn der Tag leer war, der Schlüssel nicht gesetzt wurde oder die Referenzliste leer oder länger ist, als das Modell erlaubt. Keine dieser Anfragen könnte gelingen, es hat also keinen Sinn, sie zu senden.

Wirft ein _Eval_-Skript einen Fehler, hält der Agent an, und _Display Image_ läuft nicht. Layla gibt den Fehler an das Sprachmodell zurück. Deshalb bittet der System-Prompt den Charakter, dir Bescheid zu sagen und es höchstens einmal erneut zu versuchen.

#### Die Referenzen sammeln

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

Die Schleife bereitet die Referenzen nacheinander vor, in der Reihenfolge, in der du sie aufgeführt hast. Zeilen von `console.log` erscheinen in Layla als Fortschrittsmeldungen. Sie werden nicht an das Sprachmodell weitergegeben.

#### Die Anfrage senden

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

Die Anfrage überträgt den Schlüssel als Bearer-Token im Header `Authorization` und einen JSON-Body:

- `prompt` ist das Präfix, gefolgt von der Beschreibung des Charakters, zum Beispiel „Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe…“. Ist `PROMPT_PREFIX` leer, wird nur die Beschreibung des Charakters gesendet.
- `input_references` ist die Liste der Data-URLs und Adressen, die die Schleife vorbereitet hat. Dieses Feld macht die Anfrage zu einer Referenzbild-Anfrage. Ohne es wäre die Anfrage eine gewöhnliche Text-zu-Bild-Erzeugung.
- `resolution` und `output_format` stammen aus den Einstellungen.
- `response_format: "b64_json"` bittet NanoGPT, das Bild selbst als Base64-Text zu senden statt eines Links darauf.
- `n: 1` fordert ein Bild an.

Das Skript liest die Antwort zuerst als Text, damit es sie in eine Fehlermeldung übernehmen kann, falls etwas schiefgeht.

#### Die Antwort prüfen und das Bild finden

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

Liegt der HTTP-Status nicht im 200er-Bereich, bricht das Skript ab und zeigt den Statuscode mit den ersten 500 Zeichen der Antwort von NanoGPT, die das Problem erklärt. Andernfalls wertet es die Antwort aus und nimmt den ersten Eintrag ihrer Liste `data`. Der `try`-Block macht aus einer Antwort, die kein JSON ist, etwa einer Fehlerseite, eine verständliche Meldung statt eines Absturzes.

#### Das Bild als Base64 erhalten und speichern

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

Dieser Teil funktioniert genauso wie im ersten NanoGPT-Agenten:

- Enthält die Antwort `b64_json`, entfernt das Skript ein eventuelles Präfix `data:…;base64,` und behält den Base64-Text. Enthält sie stattdessen eine `url`, lädt das Skript das Bild herunter und wandelt es in Base64 um.
- `mimeFromBase64` ermittelt das Format, und daraus ergibt sich die Dateiendung: `jpg`, `png` oder `webp`. `Date.now()` gibt jedem Bild einen eigenen Dateinamen.
- `layla.utils.saveFile` dekodiert den Base64-Text und schreibt die Datei in den Arbeitsordner des Charakters, einen privaten Ordner, der zu dem Charakter gehört, mit dem du chattest.
- Das Skript gibt den Dateinamen zurück, der zur Ausgabe des Tools _Eval_ wird.

### 4. Das Tool Display Image

_Display Image_ erhält den Dateinamen über `{{input}}`, sucht die Datei im Arbeitsordner des Charakters, kopiert sie in Laylas Speicher für Chatbilder und hängt sie an die Antwort des Charakters an. Es gibt keinen Text zurück, der Agent endet also, sobald das Bild angezeigt wird.

## Den Agenten anpassen

- **Mehrere Referenzen verwenden.** Füge `REFERENCE_IMAGES` weitere Adressen hinzu, bis zu neun. Fotos derselben Person aus verschiedenen Blickwinkeln helfen meist mehr als ein einzelnes Foto.
- **Einen Ort oder ein Outfit hinzufügen.** Eine Referenz muss keine Person sein. Füge ein Foto eines Raums oder eines Kleidungsstücks hinzu und ändere `PROMPT_PREFIX` so, dass es sagt, was jede Referenz ist, zum Beispiel „Keep the person in the first reference image consistent. The second reference image shows their apartment.“
- **Hohe Bilder für deinen Smartphone-Bildschirm erzeugen.** MiniMax H3 akzeptiert ein Feld `aspect_ratio`. Füge für Bilder im Hochformat `aspect_ratio: "9:16",` zum Objekt in `JSON.stringify` hinzu. Ohne dieses Feld verwendet NanoGPT die Standardeinstellung des Modells.
- **Schärfere Bilder.** Setze `RESOLUTION` auf `"2k"`. Jedes Bild kostet dann 0,09 $ statt 0,03 $.
- **Ein anderes Modell verwenden.** Ändere `MODEL` auf ein anderes Modell, das Referenzbilder akzeptiert, und `RESOLUTION` auf einen Wert aus seinen `supported_parameters` im Katalog. Manche Modelle verwenden Größenangaben wie `1024x1024`, und manche akzeptieren weniger als neun Referenzen, prüfe also beides. Wenn das neue Modell weniger Referenzen annimmt, ändere die `9` in der Referenzprüfung entsprechend.
- **Eine andere Referenz für jeden Charakter.** Die Referenzen sind Teil des Agenten, also bekommt jeder Charakter, der ihn nutzt, dasselbe Gesicht. Für einen zweiten Charakter duplizierst du den Agenten, gibst der Kopie eigene Referenzen und verknüpfst jede Kopie mit ihrem eigenen Charakter.
- **Nach jeder Nachricht ein Bild erzeugen.** Ändere den System-Prompt so, dass er am Ende jeder Antwort eine Bildbeschreibung der aktuellen Szene verlangt, wie in [KI-Rollenspiel mit Bilderzeugung: ein Bild zu jeder Szene in Layla](/de/creating-an-image-generation-agent/). Das eignet sich für KI-Rollenspiele, aber dann kostet jede Antwort ein Bild.

Verknüpfe immer nur einen Bild-Agenten mit einem Charakter, weil alle auf denselben Tag reagieren.

## Fehlerbehebung

### Warum habe ich zwei Bilder bekommen?

Entweder ist Laylas integrierte Bilderzeugung noch aktiviert, oder ein anderer Agent, der auf `<stable_diffusion_prompt>` reagiert, ist mit dem Charakter verknüpft. Wähle _No Image Generation_ in den Inferenz-Einstellungen und in der eigenen Bilderzeugungs-Einstellung des Charakters, und entferne andere Bild-Agenten vom Charakter.

### Der Agent meldet „Set API_KEY in the NanoGPT Reference Image agent.“

Der Platzhalter für den Schlüssel steht noch im Code. Öffne den Agenten, bearbeite den Code von _Eval_ und ersetze `YOUR_NANOGPT_API_KEY` durch deinen Schlüssel.

### Der Charakter schreibt den Tag nie

Prüfe, ob der Agent in der Liste **Agenten** des Charakters ausgewählt ist oder, beim integrierten Charakter Layla, ob sein Schalter eingeschaltet ist. Andernfalls wird sein System-Prompt dem Chat nicht hinzugefügt, und der Charakter weiß nicht, dass er Bilder senden kann.

### Der Charakter schreibt den Tag, aber nichts passiert

Prüfe die Beschreibung im Tag auf einen Backtick, ein Dollarzeichen oder einen Backslash. Der Trigger ignoriert Beschreibungen, die eines davon enthalten, wie in [Der Trigger](#2-der-trigger) erklärt. Bitte erneut um das Bild oder erinnere den Charakter daran, diese Zeichen nicht zu verwenden. Wenn die Beschreibung in Ordnung aussieht, führe den **Test** des Agenten mit der genauen Antwort des Charakters aus, um zu sehen, welcher Schritt fehlschlägt.

### Die Liste Activity meldet „Reference download failed“

Dein Smartphone konnte eines der Referenzbilder nicht herunterladen, deshalb hat das Skript stattdessen seine Adresse an NanoGPT übergeben. Die Meldung in Klammern nennt den Grund:

- **Ein HTTP-Status wie `HTTP 403` oder `HTTP 404`.** Die Adresse ist falsch, das Bild wurde entfernt, oder der Hoster verweigert den Download. Öffne die Adresse in deinem Browser, um sie zu prüfen.
- **„not a PNG, JPEG or WebP image“.** Die Adresse führt zu einer Webseite oder zu einem Bild in einem anderen Format. Verwende einen direkten Link auf eine PNG-, JPEG- oder WebP-Datei.

Wenn NanoGPT das Bild herunterladen kann, wird das Bild trotzdem erzeugt. Kann NanoGPT es auch nicht, schlägt die Anfrage mit einem Fehler von NanoGPT fehl.

### Warum schlägt meine NanoGPT-Anfrage fehl?

Wenn NanoGPT eine Anfrage ablehnt, bricht der Agent mit einem Fehler ab, der mit „NanoGPT returned HTTP“ beginnt, gefolgt vom Statuscode und der Erklärung von NanoGPT. Die üblichen Ursachen sind ein falscher oder gelöschter Schlüssel, ein leeres Guthaben, ein Referenzbild, das zu groß ist oder ein nicht unterstütztes Format hat, oder eine Auflösung oder Anzahl von Referenzen, die das Modell nicht akzeptiert.

### Die Person im Bild sieht nicht aus wie auf der Referenz

Verwende eine deutlichere Referenz: eine Person, ein gut beleuchtetes Gesicht, keine Sonnenbrille und keine starken Schatten. Ein zweites Foto aus einem anderen Blickwinkel hilft oft. Prüfe auch die Beschreibung des Charakters. Beschreibt sie ein Gesicht, das von der Referenz abweicht, etwa eine andere Haarfarbe, folgt das Modell möglicherweise der Beschreibung.

### Ein Bild wurde abgelehnt oder kam leer zurück

MiniMax H3 Image Edit erlaubt keine Inhalte für Erwachsene, und MiniMax wendet auf Beschreibungen und Referenzen eigene Inhaltsrichtlinien an. Das Skript meldet die Antwort, die NanoGPT gesendet hat, sodass der Testbildschirm den Grund zeigt.

## Häufig gestellte Fragen

### Wie halte ich denselben Charakter in jedem KI-Bild?

Gib dem Bildmodell mit jeder Beschreibung ein Referenzfoto des Charakters. Dieser Agent macht das automatisch: Du legst die Referenzbilder einmal in seinem Code fest, und jedes Bild, das der Charakter sendet, wird daraus erzeugt, sodass das Gesicht gleich bleibt, während sich die Szene ändert.

### Was kostet es?

Zum Zeitpunkt der Erstellung kostet MiniMax H3 Image Edit bei NanoGPT 0,03 $ pro Bild bei `1k` und 0,09 $ bei `2k`, ein Referenzbild inklusive. Jede weitere Referenz kostet 0,005 $ pro Bild zusätzlich. Dein NanoGPT-Guthaben zeigt, was du ausgegeben hast.

### Wie viele Referenzbilder kann ich verwenden?

MiniMax H3 Image Edit akzeptiert eins bis neun. Andere NanoGPT-Modelle haben eigene Grenzen, die im Modellkatalog stehen.

### Kann ich ein Foto von meinem Smartphone als Referenz verwenden?

Der Agent braucht jede Referenz unter einer HTTPS-Webadresse. Lade das Foto bei einem Bild-Hoster hoch, der dir einen direkten Link auf die Datei gibt, und füge diesen Link in `REFERENCE_IMAGES` ein. Achte darauf, dass das Foto im Format PNG, JPEG oder WebP vorliegt.

### Kann ich ein Bild einer realen Person verwenden?

Verwende nur Fotos von dir selbst, von Personen, die zugestimmt haben, oder Bilder, die zur Weiterverwendung lizenziert sind. Die Nutzungsbedingungen von NanoGPT und MiniMax gelten für jede Referenz, die du sendest.

### Funktioniert das zusammen mit dem ersten NanoGPT-Bild-Agenten?

Es sind getrennte Agenten, die auf denselben Tag reagieren, verknüpfe also immer nur einen davon mit einem Charakter. Beide können denselben NanoGPT-API-Schlüssel verwenden. Der [erste NanoGPT-Agent](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/) erzeugt Bilder nur aus Text und bietet günstigere Modelle, dieser hier hält eine Person einheitlich.

### Sind meine Referenzbilder privat?

Die Referenzbilder und die Bildbeschreibung werden mit jedem Bild an NanoGPT und an MiniMax gesendet. Die [Datenschutzerklärung](https://nano-gpt.com/legal/privacy-policy) von NanoGPT beschreibt, wie NanoGPT mit Anfragen umgeht, und die Unternehmen, die die Modelle betreiben, können Daten nach ihren eigenen Richtlinien aufbewahren. Wenn du mit einem lokalen Modell chattest, bleibt der Rest deiner Unterhaltung auf deinem Gerät.

### Brauche ich die Mini-App Python-Interpreter?

Nein. Der Agent nutzt das Tool _Eval_, das JavaScript direkt in Layla ausführt.

### Kann ich diesen Agenten ohne Internetverbindung nutzen?

Nein. Der Agent lädt die Referenzbilder herunter und ruft die Server von NanoGPT auf. Für eine Bilderzeugung, die vollständig auf deinem Smartphone läuft, nutze eines der lokalen Modelle aus [So aktivierst du die Bilderzeugung in Layla](/de/how-to-enable-image-generation-in-layla/).

## Fazit

Der Referenzbild-Agent nutzt dieselben vier Bausteine wie jeder Agent zur Bilderzeugung in Layla: einen System-Prompt, der um eine Bildbeschreibung in einem Tag bittet, einen Regex-Trigger, der sie abfängt, ein Skript, das die Beschreibung gegen ein Bild tauscht, und _Display Image_, das es anzeigt. Neu sind eine kurze Liste von Referenzbildern und ein Feld in der Anfrage, das sie sendet. Das genügt, damit MiniMax H3 Image Edit in jedem Bild, das dein Charakter sendet, dieselbe Person zeigt.

Laylas lokale Modelle bleiben die Wahl für vollständig privaten Offline-Chat und Offline-Bilderzeugung. Dieser Agent ist eine Option, wenn dir ein einheitliches Gesicht wichtiger ist, als das Bild auf deinem Gerät zu behalten, und du die Verbindung und die Kosten pro Bild in Kauf nimmst.

## Den Agenten herunterladen

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent-Datei</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Importiere die Datei mit der Schaltfläche <em>Import</em> in der Mini-App Agenten, trage deinen API-Schlüssel und deine Referenzbilder ein und verknüpfe den Agenten dann mit deinem Charakter.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Herunterladen</a>
</div>
