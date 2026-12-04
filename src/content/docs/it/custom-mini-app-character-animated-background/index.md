---
title: "Sfondi animati per personaggi IA su Android: crea il tuo con una mini-app Layla"
description: Dai al tuo compagno IA uno sfondo animato che reagisce al suo umore e alla sua voce. Crealo come mini-app Layla che funziona offline su Android.
category: Layla SDK
order: 25
keywords:
  - sfondo animato per personaggi IA
  - compagno IA animato
  - compagno IA offline per Android
  - alternativa a Live2D
  - sfondo mini-app Layla
  - eventi contestuali SDK Layla
  - sentiment nelle chat IA
lastUpdated: 2026-12-04
translationKey: custom-mini-app-character-animated-background
ai_translated: true
---

**Uno sfondo animato per un personaggio o un compagno IA di Layla può essere una mini-app personalizzata: una piccola pagina web che Layla esegue dietro la chat e tiene aggiornata sulla conversazione.** Poiché è una normale pagina HTML, lo sfondo può essere qualsiasi cosa tu possa disegnare in un browser, da un'animazione su canvas a una scena 3D. Può cambiare quando cambia l'umore del personaggio o mentre il personaggio parla, e gira interamente sul tuo telefono Android, offline.

Questa guida costruisce un piccolo sfondo di esempio chiamato Mood Orbs, lo pacchettizza e lo imposta come sfondo animato di un personaggio. Presuppone che tu abbia familiarità con le basi di HTML e JavaScript. Se non hai mai creato una mini-app, leggi prima [Iniziare con l'SDK Layla](/it/getting-started-with-the-layla-sdk/).

![Una chat con Nova in Layla, con sfere arancioni e rosa dai toni caldi che brillano dietro i messaggi dopo una risposta allegra.](./mood-orbs-chat.jpg)

## Come funziona uno sfondo basato su una mini-app

Quando apri una chat con un personaggio il cui sfondo animato è una mini-app, Layla fa quanto segue:

1. Serve la cartella della mini-app da un server web locale sul tuo dispositivo, all'indirizzo `127.0.0.1`. Nulla lascia il telefono, quindi lo sfondo è privato e offline quanto il resto di Layla.
2. Quando la chat è pronta, carica l'`index.html` della mini-app in una WebView che riempie lo schermo dietro la conversazione.
3. Invia alla mini-app gli eventi della chat: l'emozione del personaggio rilevata dopo ogni messaggio, il momento in cui il personaggio inizia e smette di parlare, e ogni nuovo messaggio. L'emozione proviene da un classificatore del sentiment che gira anch'esso sul dispositivo.

Lo sfondo è una mini-app completa, quindi può chiamare anche il resto dell'[SDK Layla](https://github.com/l3utterfly/layla-sdk).

I file Rive e i modelli Live2D offrono insiemi fissi di animazioni ed espressioni, adatti a un classico compagno IA animato. Uno sfondo basato su una mini-app è l'alternativa quando vuoi qualcos'altro: una scena astratta, una stanza che cambia con l'ora del giorno o una luce d'atmosfera. Sei tu a decidere cosa succede quando il personaggio è felice, triste o sta parlando.

## Creare la mini-app di sfondo

Una mini-app di sfondo ha la stessa struttura di qualsiasi altra mini-app pacchettizzata:

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json` descrive la mini-app. Layla mostra `iconUri` negli elenchi delle mini-app e usa `backgroundImgUri` come immagine di anteprima della mini-app.

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

Aggiungi accanto al file il tuo `icon.png` (quadrato) e il tuo `preview.png` (verticale). Ogni file indicato in `app.json` deve esistere nello ZIP, altrimenti l'importazione fallisce.

### `layla-sdk.js`

La pagina riceve gli eventi della chat tramite l'SDK Layla. Layla serve la cartella della mini-app come un sito web, quindi un semplice `index.html` può importare l'SDK come modulo ES da un file posto accanto. Per ottenere quel file, installa il pacchetto in una cartella qualsiasi:

```sh
npm install @layla-network/sdk
```

Poi copia `node_modules/@layla-network/sdk/dist/index.js` nella cartella della mini-app e rinominalo `layla-sdk.js`. Se crei la mini-app con Vite o con un altro bundler, importa invece `@layla-network/sdk` come di consueto. Il [tutorial sulle mini-app Layla](/it/how-to-build-a-layla-mini-app-with-the-layla-sdk/) mostra quella configurazione.

### `index.html`

La pagina disegna sei sfere sfocate su un canvas. Il colore delle sfere segue l'umore del personaggio, e le sfere pulsano mentre il personaggio parla.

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

La parte importante è alla fine:

- `chatContextSentimentUpdate` si attiva dopo che il classificatore di Layla sul dispositivo ha letto l'emozione di un messaggio. `sentiment` è una di 28 etichette, come `joy`, `sadness`, `curiosity` o `neutral`. L'esempio le raggruppa in sei stati d'animo.
- `chatContextStartedSpeaking` e `chatContextFinishedSpeaking` seguono la riproduzione della sintesi vocale del personaggio, così le sfere pulsano mentre [senti parlare il tuo personaggio](/it/how-to-hear-your-characters-speak-in-layla/).

Tutto ciò che precede è un normale disegno su canvas, quindi puoi sostituirlo con qualunque cosa tu voglia mostrare.

### Pacchettizzare la mini-app

Crea uno ZIP del **contenuto** della cartella, non della cartella stessa. `app.json` e `index.html` devono trovarsi nella radice dello ZIP:

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

Copia lo ZIP sul telefono, per esempio nella cartella Download.

## Impostare la mini-app come sfondo animato del personaggio

1. Apri l'editor dei personaggi. Per [creare un nuovo personaggio IA personalizzato](/it/how-do-i-create-custom-characters/), vai alla schermata di selezione dei personaggi e tocca il pulsante **+**. Per modificare un personaggio esistente, aprilo e tocca **Edit**.
2. Apri la scheda **Appearance** e scorri fino ad **Animated Background**. Tocca **Add**.

   ![La scheda Appearance dell'editor dei personaggi di Layla, con il riquadro Animated Background vuoto e il relativo pulsante Add.](./animated-background-card.jpg)

3. Layla chiede quale tipo di sfondo animato usare. Scegli **Mini-app**.

   ![Il selettore dello sfondo animato con tre scelte: Rive, Live2D e Mini-app.](./animated-background-types.jpg)

4. Per aggiungere una nuova mini-app, tocca **Import Custom Mini-app** e scegli il tuo file `.zip`. Layla la importa e la seleziona subito. Le mini-app che hai già importato sono elencate più in basso. Toccane una per selezionarla.

   ![La finestra Choose a Custom Mini-app, con il pulsante Import Custom Mini-app sopra un elenco di mini-app installate che include Mood Orbs.](./choose-custom-mini-app.jpg)

5. Tocca **Save**.

Quando è impostato uno sfondo animato, la sezione **Expressions** viene sostituita da una nota che indica che ora è lo sfondo a gestire le espressioni del personaggio. Reagire all'umore del personaggio è compito dello sfondo.

Per passare a un'altra mini-app, tocca di nuovo **Add** nel riquadro **Animated Background**. Per tornare a uno sfondo statico, tocca **Remove**.

Le mini-app importate compaiono anche nel tuo elenco di mini-app. Per aggiornare uno sfondo, importa il nuovo ZIP con lo stesso `title` in `app.json`. Layla chiede conferma prima di sovrascrivere la copia installata, e da quel momento ogni personaggio che la usa riceve la nuova versione.

## Vederlo in una chat

Avvia una chat con il personaggio. Lo sfondo si carica non appena la chat è pronta e si anima dietro i messaggi. Quando il personaggio risponde, Layla classifica l'emozione del messaggio e lo sfondo reagisce. Nello screenshot all'inizio di questa guida, una risposta allegra ha fatto passare Mood Orbs dai suoi tranquilli blu e viola all'arancione e al rosa.

Tocca il pulsante di espansione nell'angolo in alto a destra della chat per cambiare layout. I messaggi si spostano in una colonna a destra e lo sfondo viene mostrato senza la copertura scura.

![La stessa chat in vista completa, con i messaggi in una colonna a destra e le sfere arancioni e rosa mostrate a piena luminosità sulla sinistra.](./mood-orbs-full-view.jpg)

## Consigli di progettazione

- **Rendilo luminoso.** Nel layout normale della chat, Layla disegna una copertura scura sopra lo sfondo per mantenere leggibili i messaggi. Per impostazione predefinita la copertura è opaca al 75%, quindi un'animazione delicata può quasi scomparire. Ogni utente può modificarla con **Chat Background Cover Opacity** nella mini-app **UI Settings**.
- **Tieni il soggetto a sinistra del centro.** Nella vista completa, Layla sposta lo sfondo di 150 punti verso sinistra per fare spazio ai messaggi.
- **Consideralo qualcosa da guardare, non da toccare.** La chat si trova sopra lo sfondo, quindi non inserirvi controlli essenziali.
- **Distribuiscilo come `index.html`.** Layla serve lo sfondo dalla cartella della mini-app stessa, quindi serve un `index.html` pacchettizzato. Le mini-app ospitate tramite `index.url` non funzionano come sfondi.
- **Includi le tue risorse.** Le richieste di rete delle mini-app sono bloccate, a meno che l'indirizzo non sia stato consentito in **Settings** → **Mini-app Settings**. Inserisci font, immagini e librerie nello ZIP, così lo sfondo funziona anche offline.
- **Non fare affidamento su uno stato «sta pensando».** L'SDK ha un evento `chatContextStartedThinking`, ma al momento Layla non lo invia alle mini-app di sfondo. Usa `chatContextNewMessage` se vuoi reagire quando viene inviato un messaggio.

## Domande frequenti

### Un personaggio di Layla può avere uno sfondo animato?

Sì. Nella scheda **Appearance** dell'editor dei personaggi, il riquadro **Animated Background** accetta un file di animazione Rive, un modello Live2D o una mini-app personalizzata.

### Uno sfondo animato per personaggi funziona offline?

Sì. Layla serve la mini-app da un server locale sul tuo dispositivo, e gli eventi della chat provengono dal classificatore del sentiment sul dispositivo. Uno sfondo i cui file si trovano tutti dentro il suo ZIP funziona completamente offline, e nulla della tua conversazione viene inviato altrove.

### Uno sfondo basato su una mini-app è un'alternativa a Live2D?

È un'opzione diversa per lo stesso spazio. Un modello Live2D ti dà un personaggio dotato di rig, con espressioni e sincronizzazione labiale. Una mini-app ti dà qualsiasi elemento visivo tu possa costruire con HTML, CSS e JavaScript. Un personaggio può avere un solo sfondo animato alla volta, quindi scegli l'uno o l'altro.

### A quali emozioni può reagire un compagno IA animato?

`chatContextSentimentUpdate` riporta una di 28 etichette: admiration, amusement, anger, annoyance, approval, caring, confusion, curiosity, desire, disappointment, disapproval, disgust, embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness, optimism, pride, realization, relief, remorse, sadness, surprise e neutral.

### Posso testare lo sfondo in un browser desktop?

Sì. Chiama `installLaylaMock(...)` dall'SDK prima della prima chiamata all'SDK. Restituisce un handle con metodi come `emitChatContextSentimentUpdate(...)` e `emitChatContextStartedSpeaking()`, che inviano gli stessi eventi che Layla invia in una chat. Per i dettagli, consulta la [documentazione dell'SDK](https://github.com/l3utterfly/layla-sdk).

### Perché il mio sfondo è vuoto?

Controlla che `app.json` e `index.html` si trovino nella radice dello ZIP e che i file a cui fanno riferimento esistano. Verifica anche che la pagina non carichi script o immagini da siti web che non sono nell'elenco degli indirizzi consentiti per le mini-app.

---

Uno sfondo basato su una mini-app trasforma qualsiasi personaggio di Layla in un compagno IA animato che risponde alla conversazione, senza servizi cloud né abbonamenti. Tutto, dal modello di chat al classificatore delle emozioni fino all'animazione stessa, può girare sul tuo telefono Android.
