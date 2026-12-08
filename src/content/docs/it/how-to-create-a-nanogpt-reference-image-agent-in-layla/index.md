---
title: "Immagini coerenti di personaggi IA con foto di riferimento: un Agente NanoGPT per Layla"
description: Lo stesso volto in ogni immagine IA. Crea un Agente Layla che invia foto di riferimento al modello MiniMax H3 Image Edit di NanoGPT su Android.
category: Image generation
order: 65
keywords:
  - generatore di immagini IA con personaggi coerenti
  - immagini coerenti di personaggi IA
  - stesso personaggio in ogni immagine IA
  - generazione di immagini IA con immagine di riferimento
  - API per immagini di riferimento
  - API image to image
  - API di modifica delle immagini
  - immagini di riferimento NanoGPT
  - modifica delle immagini NanoGPT
  - NanoGPT input_references
  - API di generazione di immagini NanoGPT
  - chiave API NanoGPT
  - MiniMax H3 Image Edit
  - API di modifica delle immagini MiniMax
  - immagine di riferimento del personaggio IA
  - generatore di immagini IA con volto coerente
  - chat IA con generazione di immagini
  - chatbot IA che invia immagini
  - gioco di ruolo IA con generazione di immagini
  - generatore di immagini di personaggi IA
  - generatore di immagini IA per Android
  - LLM locale con generazione di immagini nel cloud
  - agente IA in JavaScript
  - strumento Eval di Layla
  - Agente JavaScript di Layla
  - Agente di generazione di immagini Layla
  - Agenti Layla
lastUpdated: 2026-12-08
translationKey: how-to-create-a-nanogpt-reference-image-agent-in-layla
ai_translated: true
---

**Un Agente con immagini di riferimento invia a un modello di immagini una o più foto di una persona insieme a ogni prompt, così lo stesso volto compare in ogni immagine che il tuo personaggio IA invia.** Questa guida costruisce quell'Agente in Layla, un'app di chat IA per Android, usando il modello MiniMax H3 Image Edit di NanoGPT. Quando il tuo personaggio descrive un'immagine nella sua risposta, l'Agente scarica le tue foto di riferimento, le invia a NanoGPT con la descrizione, salva l'immagine che riceve e la mostra nella conversazione.

I modelli di immagini basati solo sul testo disegnano ogni volta uno sconosciuto diverso, anche quando il prompt descrive la stessa persona. Un'immagine di riferimento risolve il problema: il modello mantiene l'identità della foto e cambia solo la scena, l'abbigliamento, la posa o lo stile.

Questo articolo segue la stessa struttura di [Generazione di immagini NanoGPT in Layla](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/). La prima parte costruisce l'Agente passo dopo passo nella mini-app _Agenti_. La seconda spiega il suo codice JavaScript, riga per riga, concentrandosi su ciò che è nuovo: la preparazione delle immagini di riferimento e il loro invio a NanoGPT. Se preferisci non costruirlo tu, scarica il file dell'Agente finito e importalo.

L'Agente richiede una connessione a Internet. Il prompt dell'immagine e le tue foto di riferimento vengono inviati a NanoGPT e a MiniMax, e ogni immagine viene pagata con il tuo saldo NanoGPT. Se chatti con un modello locale, il resto della conversazione resta sul tuo dispositivo.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">File dell&#x27;Agente</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Non funzionerà senza una chiave API NanoGPT, che l'articolo spiega più avanti.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Scarica</a>
</div>

## Perché usare immagini di riferimento per le immagini dei personaggi IA?

- **Lo stesso volto in ogni immagine.** Il prompt deve descrivere solo la scena. La foto di riferimento porta l'identità, così il tuo personaggio sembra la stessa persona sia che si trovi in spiaggia, sia in una biblioteca, sia disegnato ad acquerello.
- **Il personaggio non ha bisogno di saperlo.** L'Agente aggiunge da sé a ogni prompt una breve istruzione sull'immagine di riferimento. Il modello linguistico del tuo personaggio scrive un normale prompt dell'immagine, quindi anche un piccolo modello locale ottiene immagini coerenti.
- **Fino a nove riferimenti.** MiniMax H3 Image Edit accetta da una a nove immagini. Diverse foto della stessa persona da angolazioni diverse danno al modello più elementi su cui lavorare, e puoi aggiungere anche la foto di un luogo o di un abbigliamento.
- **Pagamento per immagine, senza abbonamento.** Al momento della scrittura, un'immagine 1K con un riferimento costa 0,03 $ su NanoGPT, e ogni riferimento in più aggiunge 0,005 $.
- **Funziona con qualsiasi modello di chat.** L'Agente reagisce solo alla risposta del personaggio, quindi puoi tenere un LLM privato e offline per la conversazione. Solo il prompt dell'immagine e le foto di riferimento lasciano il tuo telefono.

## Come funziona l'Agente con immagini di riferimento in breve

Il flusso è lo stesso degli altri Agenti di generazione di immagini di Layla, con un passaggio in più all'interno dello script:

```text
Chiedi un'immagine
  -> il personaggio risponde con un prompt dell'immagine racchiuso in un tag
  -> l'attivatore dell'Agente individua il tag
  -> lo strumento Eval scarica le immagini di riferimento, le invia a NanoGPT insieme al prompt e salva l'immagine
  -> lo strumento Display Image la mostra nella chat
```

L'Agente ha le solite tre parti:

1. **Un prompt di sistema** dice al modello linguistico del tuo personaggio che può creare immagini, e che lo fa scrivendo un prompt dell'immagine tra i tag `<stable_diffusion_prompt></stable_diffusion_prompt>`.
2. **Un attivatore** controlla le risposte del modello. Quando una risposta contiene il tag, l'attivatore cattura il testo al suo interno e avvia l'Agente.
3. **Due strumenti** vengono eseguiti uno dopo l'altro. _Eval_ esegue un programma JavaScript che prepara le immagini di riferimento, chiama NanoGPT e salva l'immagine come file. _Display Image_ prende quel file e lo mostra nella chat.

Le immagini di riferimento sono impostate nel codice dell'Agente, non nella chat. Restano le stesse per ogni immagine finché non le cambi, ed è questo che mantiene coerente il personaggio.

## Cosa ti serve

- La mini-app _Agenti_. Se non hai mai usato gli Agenti, leggi prima [Come attivare Agenti, funzioni e chiamate agli strumenti in Layla](/it/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Un account NanoGPT con un saldo e una chiave API NanoGPT.
- Da una a nove immagini di riferimento, ciascuna disponibile a un indirizzo web HTTPS. [Scegliere e ospitare le immagini di riferimento](#scegliere-e-ospitare-le-immagini-di-riferimento) spiega cosa funziona.
- Una connessione a Internet.

## Come ottenere una chiave API NanoGPT

La chiave è dello stesso tipo di quella usata dall'[Agente di generazione di immagini NanoGPT](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/#come-ottenere-una-chiave-api-nanogpt). Se ne hai già una, puoi usarla anche qui.

1. Accedi su [nano-gpt.com](https://nano-gpt.com) e aggiungi fondi nella [pagina Balance](https://nano-gpt.com/balance). NanoGPT è prepagato, e ogni immagine viene scalata dal tuo saldo.
2. Seleziona **API** nella barra laterale, oppure vai su [nano-gpt.com/api](https://nano-gpt.com/api).
3. Seleziona **Create API key** in alto a destra nella sezione _API keys_.
4. Seleziona l'icona a forma di occhio accanto alla nuova chiave per mostrarla, oppure l'icona di copia per copiarla. Le chiavi NanoGPT iniziano con `sk-nano-`.

![La pagina API integration di NanoGPT, con API selezionato nella barra laterale e un elenco API keys che mostra una chiave, sk-nano-...80ff, con le icone dell'occhio e di copia accanto e un pulsante Create API key in alto a destra.](./nano-gpt-api-key.png)

Tratta la chiave come una password. Chiunque la possieda può generare immagini pagate con il tuo saldo.

## MiniMax H3 Image Edit: limiti e prezzi

L'Agente usa `minimax-h3/image-edit`, che NanoGPT descrive come un modello che modifica immagini a partire da un massimo di nove riferimenti preservando l'identità. La sua voce nel catalogo dei modelli di NanoGPT, all'indirizzo `https://api.nano-gpt.com/api/v1/images/models`, riporta questi dettagli al momento della scrittura:

| Impostazione                         | Valore                                                            |
| ------------------------------------ | ----------------------------------------------------------------- |
| ID modello                           | `minimax-h3/image-edit`                                           |
| Risoluzioni                          | `1k`, `2k`                                                        |
| Rapporti d'aspetto                   | `auto`, più rapporti da `1:1` a `21:9`, compreso `9:16`           |
| Immagini di riferimento              | Da 1 a 9                                                          |
| Formati dei riferimenti              | PNG, JPEG, WebP                                                   |
| Limite di dimensione dei riferimenti | 30 MB, e tra 8 e 16.384 pixel per lato                            |
| Prezzo per immagine                  | 0,03 $ a `1k`, 0,09 $ a `2k`, con un riferimento incluso          |
| Riferimenti aggiuntivi               | 0,005 $ per ogni riferimento dopo il primo, per ogni immagine     |
| Contenuti per adulti                 | Non consentiti: il catalogo contrassegna il modello `nsfw: false` |

Con tre riferimenti a `1k`, ad esempio, ogni immagine costa 0,03 $ + 2 × 0,005 $ = 0,04 $.

Anche altri modelli NanoGPT accettano immagini di riferimento, e lo stesso formato di richiesta funziona con molti di essi. Questi sono alcuni di quelli elencati al momento della scrittura:

| Modello              | ID modello             | Prezzo per immagine         | Riferimenti |
| -------------------- | ---------------------- | --------------------------- | ----------- |
| Nano Banana Edit     | `nano-banana-edit`     | 0,039 $                     | fino a 4    |
| GPT Image 2          | `gpt-image-2`          | circa 0,066 $ a `1024x1024` | fino a 4    |
| Qwen Image Max Edit  | `qwen-image-max-edit`  | 0,07 $                      | fino a 6    |
| Nano Banana Pro Edit | `nano-banana-pro-edit` | 0,14 $ a `1k` e `2k`        | fino a 10   |

Ogni modello ha le proprie dimensioni e i propri limiti, elencati nei suoi `supported_parameters` nel catalogo. [Usare un altro modello](#personalizzare-lagente), più avanti, spiega cosa cambiare.

## Scegliere e ospitare le immagini di riferimento

La foto di riferimento determina la qualità di ogni immagine, quindi vale la pena sceglierla con cura:

- **Una sola persona ben visibile.** Un solo volto, ben illuminato, rivolto più o meno verso la fotocamera, funziona meglio. Una foto di gruppo lascia il modello a indovinare quale persona mantenere.
- **Più di un'angolazione aiuta.** Due o tre foto della stessa persona, come un ritratto e un'inquadratura a mezzo busto, danno al modello più elementi su cui lavorare. Ogni foto in più aggiunge 0,005 $ al prezzo di ogni immagine.
- **Usa un link diretto al file dell'immagine.** L'indirizzo deve iniziare con `https://` e aprire l'immagine stessa, non una pagina web che la mostra. Un link che termina con `.jpg`, `.png` o `.webp` di solito è un link diretto. Sulla maggior parte dei servizi di hosting di immagini puoi ottenerne uno aprendo l'immagine da sola e copiandone l'indirizzo.
- **Solo PNG, JPEG o WebP.** Gli altri formati, come le foto HEIC di alcuni telefoni, vengono rifiutati.
- **Usa foto che hai il diritto di usare.** Usa solo immagini di te stesso, di persone che hanno dato il loro consenso, o immagini con una licenza che ne consente il riutilizzo. I termini di NanoGPT e di MiniMax si applicano a ogni riferimento che invii.

Il file dell'Agente include già un'immagine di riferimento, così puoi provarlo subito: _Smiling in a cornfield_ di Allef Vinicius, una foto di pubblico dominio (CC0 1.0) su [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Smiling_in_a_cornfield_(Unsplash).jpg>). Sostituiscila con le tue immagini una volta verificato che l'Agente funziona.

## Passaggio 1: disattivare la generazione di immagini predefinita di Layla

Apri le _Impostazioni di inferenza_, scorri fino alla sezione _Generazione di immagini_ e seleziona il modello di generazione di immagini. Nell'elenco _Select Model_ scegli **No Image Generation** (nessuna generazione di immagini).

![La schermata Impostazioni di inferenza con l'elenco Select Model aperto e No Image Generation selezionato.](./no-img-gen-settings.jpg)

La generazione di immagini integrata di Layla legge lo stesso tag `<stable_diffusion_prompt>` dalla risposta di un personaggio. Se un modello è ancora selezionato, Layla genera una propria immagine a partire dal tag e ricevi due immagini. Con _No Image Generation_ selezionato, il tag resta a disposizione dell'Agente.

Il modello nelle Impostazioni di inferenza è solo quello predefinito. Un personaggio personalizzato può avere un proprio modello di generazione di immagini, che lo sostituisce. Se il personaggio con cui chatterai ne ha uno, apri l'editor dei personaggi, vai alla scheda **Advanced**, tocca **Image generation** e scegli **No Image Generation** anche lì. [Configurare le immagini per ciascun personaggio](/it/how-to-enable-image-generation-in-layla/#configurare-le-immagini-per-ciascun-personaggio) mostra dove si trova.

Se usi anche l'[Agente di generazione di immagini NanoGPT](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/), l'[Agente OpenRouter](/it/how-to-use-the-openrouter-image-generation-agent/), l'[Agente Nano Banana](/it/how-to-use-the-google-nano-banana-image-generation-agent/) o un altro Agente che reagisce a `<stable_diffusion_prompt>`, scollegalo dal tuo personaggio per lo stesso motivo, come descritto nel [Passaggio 9](#passaggio-9-collegare-lagente-al-personaggio).

## Passaggio 2: creare un nuovo Agente

Apri la mini-app _Agenti_. Il modo più rapido per iniziare un nuovo Agente è copiarne uno esistente e sostituirne il contenuto:

1. Sulla scheda di un Agente qualsiasi, seleziona **More**, poi **Duplicate**.
2. Sulla copia, seleziona **Edit**. Si apre la schermata _Edit Agent_ con i dettagli dell'Agente, i suoi attivatori e il suo flusso di strumenti.
3. Rimuovi gli attivatori esistenti della copia con l'icona del cestino su ciascuno, e rimuovi ciascuno dei suoi strumenti con **Remove tool**, così parti da un Agente vuoto.

Se preferisci saltare i passaggi di costruzione, scarica il file dell'Agente da questo articolo e usa invece il pulsante **Import** in alto nella mini-app _Agenti_. Poi prosegui dal [Passaggio 7](#passaggio-7-aggiungere-la-tua-chiave-api-e-le-immagini-di-riferimento).

## Passaggio 3: dare un nome all'Agente e aggiungere il prompt di sistema

Compila i tre campi in alto nella schermata _Edit Agent_:

- **Name**: `NanoGPT Reference Image`, o un qualsiasi nome che riconoscerai.
- **Description**: una frase per tuo riferimento, ad esempio "Genera immagini con MiniMax H3 Image Edit di NanoGPT, mantenendo coerente la persona di una foto di riferimento."
- **System Prompt**: incolla il testo qui sotto.

```text
You can create images. When {{user}} asks to see, draw, paint, picture or imagine something, end your reply with one tag:

<stable_diffusion_prompt>your image prompt here</stable_diffusion_prompt>

Write the prompt in English on one line, under 75 words: describe the scene, setting, pose, clothing, lighting, framing and style. Do not use backticks, dollar signs, backslashes or other tags inside the prompt. Use at most one tag per reply. If generating an image fails, tell {{user}} and retry at most once.
```

[Come funziona il prompt di sistema](#1-il-prompt-di-sistema), più avanti, spiega perché è più breve di quello del primo Agente NanoGPT.

## Passaggio 4: aggiungere l'attivatore

Sotto _Triggers_, aggiungi un attivatore e scegli **Regex** dall'elenco dei tipi di attivatore. Configuralo così:

- **Regex**: incolla questo schema.

  ```text
  /<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
  ```

- **Match on agent output**: attiva questa opzione. L'attivatore controlla così le risposte del tuo personaggio invece dei tuoi messaggi.
- **Group**: con un solo attivatore, il gruppo non fa differenza. Il file dell'Agente usa _AND_.

## Passaggio 5: aggiungere lo strumento Eval

Sotto _Tools flow_, seleziona **Add tool** e scegli **Eval**. Lascia _Input mode_ su **Fixed inputs** e incolla questo codice nel campo `code`:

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

_Fixed inputs_ significa che il codice viene eseguito esattamente come è scritto. L'altra modalità, _AI decides_, chiederebbe al modello linguistico di scrivere da sé l'input dello strumento, il che non serve a questo Agente.

## Passaggio 6: aggiungere lo strumento Display Image

Seleziona di nuovo **Add tool** e scegli **Display Image**. Compare sotto _Eval_ nel flusso degli strumenti, quindi viene eseguito per secondo. Imposta il suo campo `imagePath` su:

```text
{{input}}
```

Seleziona **Save changes**.

## Passaggio 7: aggiungere la tua chiave API e le immagini di riferimento

Apri l'Agente con **Edit** e trova il blocco delle impostazioni all'inizio del codice di _Eval_.

1. Sostituisci `YOUR_NANOGPT_API_KEY` con la tua chiave, mantenendo le virgolette.
2. Sostituisci l'indirizzo all'interno di `REFERENCE_IMAGES` con l'indirizzo della tua immagine di riferimento. Per usarne più di una, metti ogni indirizzo tra virgolette e separali con virgole:

   ```js
   const REFERENCE_IMAGES = [
     "https://example.com/my-character-portrait.jpg",
     "https://example.com/my-character-full-body.png",
   ];
   ```

3. Se i tuoi riferimenti mostrano qualcosa di diverso da una persona, come un animale domestico o un oggetto, modifica `PROMPT_PREFIX` di conseguenza, ad esempio `"Keep the cat in the reference image consistent."`
4. Salva l'Agente.

Puoi lasciare l'immagine di riferimento predefinita per il primo test, e cambiarla una volta che l'Agente funziona.

La tua chiave è ora memorizzata all'interno dell'Agente. Prima di condividere l'Agente, o di esportarlo con **Share**, rimetti il segnaposto al posto della chiave.

## Passaggio 8: provare l'Agente

Seleziona **Test** sulla scheda dell'Agente. Nella schermata di test:

1. Attiva **Test as output**. L'attivatore dell'Agente guarda solo le risposte del personaggio, quindi anche l'input di test deve essere trattato come una risposta.
2. Inserisci una risposta che contenga il tag, ad esempio:

   ```text
   <stable_diffusion_prompt>sitting at a wooden table in a cosy cafe, holding a cup of coffee, warm window light, soft focus background, candid photograph</stable_diffusion_prompt>
   ```

3. Avvia il test.

L'elenco _Activity_ mostra lo stato di ogni strumento durante l'esecuzione, insieme ai messaggi di avanzamento dello script, "Preparing reference images..." e "Generating image with NanoGPT...". Un test riuscito invia una vera richiesta a NanoGPT, che costa un'immagine, ed entrambi gli strumenti terminano senza errori. Se lo script si interrompe con un errore, il messaggio compare nel passaggio _Eval_. [Risoluzione dei problemi](#risoluzione-dei-problemi) elenca quelli più comuni.

Il test non inserisce l'immagine in una chat. Una volta superato il test, prova l'Agente in una conversazione vera.

## Passaggio 9: collegare l'Agente al personaggio

In Layla gli Agenti vengono collegati a ciascun personaggio separatamente:

1. Nell'editor dei personaggi, vai alla scheda **Advanced**.
2. Tocca **Agents** per aprire **Select Agents** e seleziona l'Agente NanoGPT Reference Image.
3. Tocca **Save**.

Il personaggio Layla integrato usa tutti gli Agenti attivi, quindi per Layla attiva invece l'interruttore sulla scheda dell'Agente nella mini-app _Agenti_. Un Agente importato parte disattivato.

## Passaggio 10: chiedere un'immagine in chat

Avvia una chat e chiedi un'immagine, ad esempio "mostrami una tua foto mentre cammini sulla spiaggia al tramonto". Il personaggio risponde con un prompt dell'immagine alla fine del suo messaggio, l'Agente si avvia e poco dopo l'immagine compare nella chat. La persona nell'immagine dovrebbe essere quella della tua immagine di riferimento.

## Come funziona il codice dell'Agente con immagini di riferimento

Questa sezione spiega ogni parte dell'Agente. Le parti che ha in comune con il primo Agente NanoGPT, come il salvataggio del file e lo strumento _Display Image_, sono trattate più in dettaglio in [Come funziona il codice dell'Agente di immagini NanoGPT](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/#come-funziona-il-codice-dellagente-di-immagini-nanogpt).

### 1. Il prompt di sistema

Il prompt di sistema di un Agente viene aggiunto al prompt di sistema del tuo personaggio a ogni turno mentre l'Agente è collegato a quel personaggio. Prima che il prompt raggiunga il modello, Layla sostituisce `{{user}}` con il tuo nome.

Questo prompt è più breve di quello del primo Agente NanoGPT, perché l'immagine di riferimento svolge parte del lavoro:

- **"You can create images."** (Puoi creare immagini.) impedisce al modello di dire che non può creare immagini.
- **"When {{user}} asks to see, draw, paint, picture or imagine something"** (quando {{user}} chiede di vedere, disegnare, dipingere, raffigurare o immaginare qualcosa) fa sì che le immagini compaiano solo quando le chiedi. Ogni immagine costa denaro, quindi il personaggio non le invia di sua iniziativa.
- **"Describe the scene, setting, pose, clothing, lighting, framing and style"** (descrivi la scena, l'ambientazione, la posa, l'abbigliamento, l'illuminazione, l'inquadratura e lo stile) lascia fuori l'aspetto della persona. Il modello non ha bisogno di descrivere il volto, perché lo fornisce l'immagine di riferimento. Un prompt che descrivesse un volto diverso potrebbe persino andare contro il riferimento.
- **"Do not use backticks, dollar signs, backslashes or other tags"** (non usare apici inversi, simboli del dollaro, barre inverse o altri tag) protegge lo script, come spiegato in [L'attivatore](#2-lattivatore).
- **"At most one tag per reply"** (al massimo un tag per risposta) è importante perché l'attivatore legge solo il primo tag.
- **"If generating an image fails, tell {{user}} and retry at most once."** (Se la generazione di un'immagine fallisce, dillo a {{user}} e riprova al massimo una volta.) Quando lo script fallisce, Layla restituisce il messaggio di errore al modello e suggerisce di riprovare. Senza un limite, un modello potrebbe continuare a scrivere nuovi tag, e ogni tentativo che raggiunge NanoGPT potrebbe costare denaro.

### 2. L'attivatore

```text
/<stable_diffusion_prompt>([^`$\\]*?)<\/stable_diffusion_prompt>/
```

Lo schema ha una sola differenza rispetto all'attivatore del primo Agente NanoGPT. Invece di `(.*?)`, che cattura qualsiasi testo, il gruppo di cattura è ``([^`$\\]*?)``:

- `[^…]` corrisponde a qualsiasi carattere tranne quelli elencati. I caratteri elencati sono un apice inverso, un simbolo del dollaro e una barra inversa (scritta `\\` perché in una regex una singola barra inversa avvia una sequenza di escape).
- `*?` lo ripete il minor numero di volte possibile, così la cattura si ferma al primo tag di chiusura.
- Un gruppo "non questi caratteri" corrisponde anche alle interruzioni di riga, quindi il flag `s` usato dal primo Agente non serve.

Se il prompt del modello contiene uno qualsiasi di questi tre caratteri, l'attivatore non corrisponde e l'Agente non viene eseguito. È voluto. Layla incolla il testo catturato nello script esattamente com'è, e lo script lo inserisce in un template literal JavaScript. Un apice inverso chiuderebbe in anticipo quel literal, e `${` avvierebbe un frammento di codice. Rifiutando questi caratteri già nell'attivatore, l'Agente si assicura che il prompt possa essere sempre e solo testo. La barra inversa è esclusa per un motivo simile: alla fine del prompt, potrebbe fare l'escape dell'apice inverso di chiusura.

Il testo catturato dal gruppo diventa `{{match$1}}`, che lo script usa come prompt.

### 3. Lo strumento Eval: inviare immagini di riferimento a NanoGPT

_Eval_ esegue JavaScript in un ambiente QuickJS isolato all'interno di Layla, con `fetch` per le richieste web, `toBase64()` sugli array di byte, una `console` per i messaggi di avanzamento e l'oggetto `layla` per le funzioni di Layla. Restituisce il valore dell'ultima espressione dello script e, se è una promise, attende che si concluda.

#### La struttura dello script

Il primo Agente NanoGPT racchiude il suo codice in una funzione asincrona che si richiama subito. Questo invece definisce funzioni con nome, `mimeFromBase64`, `toReference` e `generate`, e termina con una sola riga:

```js
generate();
```

`generate()` restituisce una promise, e poiché quella chiamata è l'ultima espressione dello script, _Eval_ la attende e usa il suo risultato, il nome del file, come output dello strumento. I due stili funzionano allo stesso modo. Le funzioni con nome rendono più leggibile uno script più lungo.

#### Le impostazioni in cima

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

Tutto ciò che potresti voler cambiare si trova tra le due righe di commento tratteggiate:

- `API_KEY` è la tua chiave NanoGPT.
- `MODEL` è l'`id` del modello nel catalogo di NanoGPT.
- `RESOLUTION` è una delle risoluzioni del modello, `1k` o `2k` per MiniMax H3. `2k` costa il triplo.
- `OUTPUT_FORMAT` chiede un file JPEG, PNG o WebP. I file JPEG sono i più piccoli. Lo script rileva comunque il formato di ciò che riceve, quindi il nome del file è sempre corretto.
- `REFERENCE_IMAGES` è l'elenco degli indirizzi delle immagini di riferimento.
- `PROMPT_PREFIX` è una frase aggiunta davanti a ogni prompt. Impostala su `""` per inviare il prompt del personaggio senza modifiche.

#### L'endpoint e il prompt

```js
const ENDPOINT = "https://api.nano-gpt.com/api/v1/images";
const PROMPT = String.raw`{{match$1}}`.trim();
```

`ENDPOINT` è l'indirizzo attuale dell'API di immagini di NanoGPT. Il primo Agente NanoGPT usa il vecchio indirizzo `images/generations` compatibile con OpenAI, che funziona ancora. La [documentazione sulla generazione di immagini](https://docs.nano-gpt.com/api-reference/image-generation) di NanoGPT consiglia `/api/v1/images` per il codice nuovo, e questo indirizzo accetta immagini di riferimento tramite il campo `input_references`.

`PROMPT` contiene il testo catturato dall'attivatore. Prima dell'esecuzione del codice, Layla sostituisce `{{match$1}}` con quel testo. `String.raw` lo mantiene esattamente come scritto, e `.trim()` rimuove spazi e interruzioni di riga a entrambe le estremità. Come spiegato in [L'attivatore](#2-lattivatore), l'attivatore corrisponde solo a prompt senza apici inversi, simboli del dollaro o barre inverse, quindi questa riga è sempre JavaScript valido.

#### Riconoscere il formato dell'immagine

```js
function mimeFromBase64(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("UklGR")) return "image/webp";
  return null;
}
```

Ogni formato di immagine inizia con una firma fissa, e quella firma si codifica sempre negli stessi caratteri base64. Questa funzione legge i primi caratteri e restituisce il tipo MIME dell'immagine, il nome standard di un formato di file come `image/jpeg`. Per qualsiasi altra cosa restituisce `null`.

Lo script la usa due volte: per verificare che ogni riferimento sia davvero un'immagine PNG, JPEG o WebP, e per dare un nome al file generato.

#### Preparare ogni immagine di riferimento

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

NanoGPT accetta un riferimento in due forme: un indirizzo HTTPS che NanoGPT scarica da sé, oppure un data URL, che contiene l'immagine stessa come testo nella forma `data:image/jpeg;base64,…`. Questa funzione prova prima a costruire un data URL:

1. `fetch` scarica l'immagine sul tuo telefono. L'intestazione `User-Agent` indica il nome dell'Agente. Alcuni servizi, tra cui Wikimedia, rallentano o rifiutano le richieste che non ne inviano uno descrittivo.
2. Se il download fallisce con un errore HTTP, la funzione smette di provare.
3. `.bytes()` legge l'immagine come byte grezzi, e `.toBase64()` li trasforma in testo base64.
4. `mimeFromBase64` controlla il formato. Una pagina web o un formato non supportato, come HEIC, viene intercettato qui, prima che costi qualcosa.
5. La funzione restituisce il data URL.

Se un passaggio qualsiasi fallisce, il blocco `catch` registra un messaggio e restituisce invece l'indirizzo originale, così NanoGPT può provare a scaricarlo. Un riferimento va perso solo se né il tuo telefono né NanoGPT riescono a ottenerlo, e in quel caso il messaggio di errore di NanoGPT lo indica.

Scaricare prima sul telefono significa che il riferimento non dipende dal fatto che un servizio permetta ai server di NanoGPT di scaricare da esso. Il costo è qualche secondo e un po' di dati mobili per ogni riferimento, a ogni immagine.

#### Controllare gli input

```js
if (!PROMPT) throw new Error("The image prompt is empty.");
if (!API_KEY || API_KEY.startsWith("YOUR_")) {
  throw new Error("Set API_KEY in the NanoGPT Reference Image agent.");
}
if (REFERENCE_IMAGES.length < 1 || REFERENCE_IMAGES.length > 9) {
  throw new Error("REFERENCE_IMAGES must list 1 to 9 image URLs.");
}
```

Lo script si interrompe subito, con un messaggio leggibile, quando il tag era vuoto, la chiave non è stata impostata, oppure l'elenco dei riferimenti è vuoto o più lungo di quanto il modello consenta. Nessuna di queste richieste potrebbe riuscire, quindi non ha senso inviarle.

Quando uno script _Eval_ genera un errore, l'Agente si ferma e _Display Image_ non viene eseguito. Layla restituisce l'errore al modello linguistico, ed è per questo che il prompt di sistema chiede al personaggio di dirtelo e di riprovare al massimo una volta.

#### Raccogliere i riferimenti

```js
console.log("Preparing reference images...");
const references = [];
for (const url of REFERENCE_IMAGES) references.push(await toReference(url));
```

Il ciclo prepara i riferimenti uno alla volta, nell'ordine in cui li hai elencati. Le righe `console.log` compaiono in Layla come messaggi di avanzamento. Non vengono passate al modello linguistico.

#### Inviare la richiesta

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

La richiesta trasporta la chiave come bearer token nell'intestazione `Authorization`, e un corpo JSON:

- `prompt` è il prefisso seguito dal prompt del personaggio, ad esempio "Keep the person in the reference image consistent. sitting at a wooden table in a cosy cafe…". Quando `PROMPT_PREFIX` è vuoto, viene inviato solo il prompt del personaggio.
- `input_references` è l'elenco di data URL e indirizzi preparato dal ciclo. È il campo che rende la richiesta una richiesta con immagini di riferimento. Senza di esso, la richiesta sarebbe una normale generazione da testo a immagine.
- `resolution` e `output_format` vengono dalle impostazioni.
- `response_format: "b64_json"` chiede a NanoGPT di inviare l'immagine stessa come testo base64, invece di un link.
- `n: 1` chiede un'immagine.

Lo script legge prima la risposta come testo, così può includerla in un messaggio di errore se qualcosa va storto.

#### Controllare la risposta e trovare l'immagine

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

Se lo stato HTTP non è nell'intervallo 200, lo script si interrompe e mostra il codice di stato con i primi 500 caratteri della risposta di NanoGPT, che spiega il problema. Altrimenti analizza la risposta e prende la prima voce del suo elenco `data`. Il blocco `try` trasforma una risposta che non è JSON, come una pagina di errore, in un messaggio leggibile invece che in un arresto improvviso dello script.

#### Ottenere l'immagine in base64 e salvarla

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

Questa parte funziona come nel primo Agente NanoGPT:

- Se la risposta contiene `b64_json`, lo script rimuove un eventuale prefisso `data:…;base64,` e tiene il testo base64. Se contiene invece un `url`, lo script scarica l'immagine e la converte in base64.
- `mimeFromBase64` ricava il formato, e l'estensione ne deriva: `jpg`, `png` o `webp`. `Date.now()` dà a ogni immagine un proprio nome di file.
- `layla.utils.saveFile` decodifica il testo base64 e scrive il file nella cartella di lavoro del personaggio, una cartella privata che appartiene al personaggio con cui stai chattando.
- Lo script restituisce il nome del file, che diventa l'output dello strumento _Eval_.

### 4. Lo strumento Display Image

_Display Image_ riceve il nome del file tramite `{{input}}`, trova il file nella cartella di lavoro del personaggio, lo copia nell'archivio delle immagini della chat di Layla e lo allega alla risposta del personaggio. Non restituisce testo, quindi l'Agente termina una volta mostrata l'immagine.

## Personalizzare l'Agente

- **Usare più riferimenti.** Aggiungi altri indirizzi a `REFERENCE_IMAGES`, fino a nove. Foto della stessa persona da angolazioni diverse di solito aiutano più di una sola foto.
- **Aggiungere un luogo o un abbigliamento.** Un riferimento non deve per forza essere una persona. Aggiungi la foto di una stanza o di un capo di abbigliamento, e modifica `PROMPT_PREFIX` per dire cosa rappresenta ciascuna, ad esempio "Keep the person in the first reference image consistent. The second reference image shows their apartment." (Mantieni coerente la persona della prima immagine di riferimento. La seconda immagine di riferimento mostra il suo appartamento.)
- **Creare immagini verticali per lo schermo del telefono.** MiniMax H3 accetta un campo `aspect_ratio`. Aggiungi `aspect_ratio: "9:16",` all'oggetto all'interno di `JSON.stringify` per immagini verticali. Senza di esso, NanoGPT usa il valore predefinito del modello.
- **Immagini più nitide.** Imposta `RESOLUTION` su `"2k"`. Ogni immagine costa allora 0,09 $ invece di 0,03 $.
- **Usare un altro modello.** Cambia `MODEL` con un altro modello che accetta immagini di riferimento, e `RESOLUTION` con un valore dai suoi `supported_parameters` nel catalogo. Alcuni modelli usano nomi di dimensione come `1024x1024`, e alcuni accettano meno di nove riferimenti, quindi controlla entrambe le cose. Se il nuovo modello accetta meno riferimenti, cambia di conseguenza il `9` nel controllo dei riferimenti.
- **Un riferimento diverso per ogni personaggio.** I riferimenti fanno parte dell'Agente, quindi ogni personaggio che lo usa riceve lo stesso volto. Per un secondo personaggio, duplica l'Agente, dai alla copia i suoi riferimenti e collega ogni copia al proprio personaggio.
- **Generare un'immagine dopo ogni messaggio.** Modifica il prompt di sistema perché chieda un prompt dell'immagine della scena corrente alla fine di ogni risposta, come in [Gioco di ruolo IA con generazione di immagini: un'immagine di ogni scena in Layla](/it/creating-an-image-generation-agent/). È adatto ai giochi di ruolo IA, ma ogni risposta costa allora un'immagine.

Collega a un personaggio un solo Agente di immagini alla volta, perché reagiscono tutti allo stesso tag.

## Risoluzione dei problemi

### Perché ho ricevuto due immagini?

La generazione di immagini integrata di Layla è ancora attiva, oppure al personaggio è collegato un altro Agente che reagisce a `<stable_diffusion_prompt>`. Seleziona _No Image Generation_ nelle Impostazioni di inferenza e nell'impostazione di generazione di immagini del personaggio, e scollega gli altri Agenti di immagini.

### L'Agente dice "Set API_KEY in the NanoGPT Reference Image agent."

Il segnaposto della chiave è ancora nel codice. Apri l'Agente, modifica il codice di _Eval_ e sostituisci `YOUR_NANOGPT_API_KEY` con la tua chiave.

### Il personaggio non scrive mai il tag

Controlla che l'Agente sia selezionato nell'elenco **Agents** del personaggio oppure, per il personaggio Layla integrato, che il suo interruttore sia attivo. Altrimenti il suo prompt di sistema non viene aggiunto alla chat, e il personaggio non sa di poter inviare immagini.

### Il personaggio scrive il tag ma non succede nulla

Controlla che il prompt all'interno del tag non contenga un apice inverso, un simbolo del dollaro o una barra inversa. L'attivatore ignora i prompt che ne contengono anche uno solo, come spiegato in [L'attivatore](#2-lattivatore). Chiedi di nuovo l'immagine, oppure ricorda al personaggio di non usare quei caratteri. Se il prompt sembra a posto, esegui il **Test** dell'Agente con la risposta esatta del personaggio per vedere quale passaggio fallisce.

### L'elenco Activity dice "Reference download failed"

Il tuo telefono non è riuscito a scaricare una delle immagini di riferimento, quindi lo script ha passato invece il suo indirizzo a NanoGPT. Il messaggio tra parentesi indica il motivo:

- **Uno stato HTTP, come `HTTP 403` o `HTTP 404`.** L'indirizzo è sbagliato, l'immagine è stata rimossa, oppure il servizio rifiuta il download. Apri l'indirizzo nel browser per controllarlo.
- **"not a PNG, JPEG or WebP image".** L'indirizzo porta a una pagina web o a un'immagine in un altro formato. Usa un link diretto a un file PNG, JPEG o WebP.

Se NanoGPT riesce a scaricare il riferimento, l'immagine viene comunque generata. Se non ci riesce nemmeno NanoGPT, la richiesta fallisce con un errore di NanoGPT.

### Perché la mia richiesta a NanoGPT non riesce?

Quando NanoGPT rifiuta una richiesta, l'Agente si interrompe con un errore che inizia con "NanoGPT returned HTTP", seguito dal codice di stato e dalla spiegazione di NanoGPT. Le cause abituali sono una chiave sbagliata o eliminata, un saldo esaurito, un'immagine di riferimento troppo grande o in un formato non supportato, oppure una risoluzione o un numero di riferimenti che il modello non accetta.

### La persona nell'immagine non somiglia al riferimento

Usa un riferimento più chiaro: una sola persona, un volto ben illuminato, senza occhiali da sole né ombre marcate. Aggiungere una seconda foto da un'altra angolazione spesso aiuta. Controlla anche il prompt del personaggio. Se descrive un volto diverso dal riferimento, ad esempio con un altro colore di capelli, il modello potrebbe seguire il prompt invece del riferimento.

### Un'immagine è stata rifiutata o è tornata vuota

MiniMax H3 Image Edit non consente contenuti per adulti, e MiniMax applica la propria politica sui contenuti a prompt e riferimenti. Lo script riporta la risposta inviata da NanoGPT, quindi la schermata di test mostra il motivo.

## Domande frequenti

### Come mantengo lo stesso personaggio in ogni immagine IA?

Fornisci al modello di immagini una foto di riferimento del personaggio insieme a ogni prompt. Questo Agente lo fa automaticamente: imposti le immagini di riferimento una volta sola nel suo codice, e ogni immagine che il personaggio invia viene generata a partire da esse, così il volto resta lo stesso mentre la scena cambia.

### Quanto costa?

Al momento della scrittura, MiniMax H3 Image Edit su NanoGPT costa 0,03 $ per immagine a `1k` e 0,09 $ a `2k`, con un'immagine di riferimento inclusa. Ogni riferimento aggiuntivo aggiunge 0,005 $ per immagine. Il tuo saldo NanoGPT mostra quanto hai speso.

### Quante immagini di riferimento posso usare?

MiniMax H3 Image Edit ne accetta da una a nove. Gli altri modelli NanoGPT hanno limiti propri, elencati nel catalogo dei modelli.

### Posso usare come riferimento una foto del mio telefono?

L'Agente ha bisogno di ogni riferimento a un indirizzo web HTTPS. Carica la foto su un servizio di hosting di immagini che ti dia un link diretto al file, e incolla quel link in `REFERENCE_IMAGES`. Assicurati che la foto sia in formato PNG, JPEG o WebP.

### Posso usare l'immagine di una persona reale?

Usa solo foto di te stesso, di persone che hanno dato il loro consenso, o immagini con una licenza che ne consente il riutilizzo. I termini di servizio di NanoGPT e di MiniMax si applicano a ogni riferimento che invii.

### Funziona insieme al primo Agente di immagini NanoGPT?

Sono Agenti separati che reagiscono allo stesso tag, quindi collega a un personaggio solo uno dei due alla volta. Entrambi possono usare la stessa chiave API NanoGPT. Il [primo Agente NanoGPT](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/) genera immagini a partire dal solo testo e offre modelli più economici, mentre questo mantiene coerente una persona.

### Le mie immagini di riferimento sono private?

Le immagini di riferimento e il prompt dell'immagine vengono inviati a NanoGPT e a MiniMax a ogni immagine. L'[informativa sulla privacy](https://nano-gpt.com/legal/privacy-policy) di NanoGPT descrive come gestisce le richieste, e le aziende che gestiscono i modelli possono conservare dati secondo le proprie politiche. Se chatti con un modello locale, il resto della conversazione resta sul tuo dispositivo.

### Mi serve la mini-app Interprete Python?

No. L'Agente usa lo strumento _Eval_, che esegue JavaScript all'interno di Layla stessa.

### Posso usare questo Agente senza connessione a Internet?

No. L'Agente scarica le immagini di riferimento e chiama i server di NanoGPT. Per una generazione di immagini che avviene interamente sul tuo telefono, usa uno dei modelli locali descritti in [Come attivare la generazione di immagini in Layla](/it/how-to-enable-image-generation-in-layla/).

## Conclusione

L'Agente con immagini di riferimento usa gli stessi quattro elementi di qualsiasi Agente di generazione di immagini in Layla: un prompt di sistema che chiede un prompt dell'immagine racchiuso in un tag, un attivatore regex che lo cattura, uno script che scambia il prompt con un'immagine, e _Display Image_ per mostrarla. Ciò che aggiunge è un breve elenco di immagini di riferimento e un campo della richiesta che le invia, il che basta a MiniMax H3 Image Edit per mantenere la stessa persona in ogni immagine che il tuo personaggio invia.

I modelli locali di Layla restano la scelta per chat e generazione di immagini completamente private e offline. Questo Agente è un'opzione per quando un volto coerente conta per te più che tenere l'immagine sul tuo dispositivo, e accetti la connessione e il costo per immagine.

## Scarica l'Agente

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">File dell&#x27;Agente</span>
    <span class="file-download-name">nanogpt-reference-image-agent.json</span>
    <span class="file-download-hint">Usa il pulsante <em>Import</em> nella mini-app Agenti per importarlo, aggiungi la tua chiave API e le immagini di riferimento, poi collegalo al tuo personaggio.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/how-to-create-a-nanogpt-reference-image-agent-in-layla/nanogpt-reference-image-agent.json" download="nanogpt-reference-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Scarica</a>
</div>
