---
title: "Animierter Hintergrund für KI-Charaktere auf Android: selbst gebaut als Layla-Mini-App"
description: Geben Sie Ihrem KI-Begleiter einen animierten Hintergrund, der auf Stimmung und Stimme reagiert, gebaut als Layla-Mini-App, die offline auf Android läuft.
category: Layla SDK
order: 25
keywords:
  - animierter Hintergrund für KI-Charaktere
  - animierter KI-Begleiter
  - Offline-KI-Begleiter für Android
  - Live2D-Alternative
  - Layla-Mini-App als Hintergrund
  - kontextbezogene Chat-Ereignisse im Layla SDK
  - Sentimentanalyse im KI-Chat
lastUpdated: 2026-12-04
translationKey: custom-mini-app-character-animated-background
ai_translated: true
---

**Ein animierter Hintergrund für einen Layla-KI-Charakter oder KI-Begleiter kann eine eigene Mini-App sein: eine kleine Webseite, die Layla hinter dem Chat ausführt und laufend über die Unterhaltung informiert.** Da es sich um eine gewöhnliche HTML-Seite handelt, kann der Hintergrund alles sein, was Sie in einem Browser zeichnen können, von einer Canvas-Animation bis zu einer 3D-Szene. Er kann sich verändern, wenn sich die Stimmung des Charakters ändert oder wenn der Charakter spricht, und er läuft vollständig offline auf Ihrem Android-Smartphone.

Dieser Leitfaden baut einen kleinen Beispielhintergrund namens Mood Orbs, paketiert ihn und legt ihn als animierten Hintergrund eines Charakters fest. Er setzt voraus, dass Sie mit grundlegendem HTML und JavaScript vertraut sind. Wenn Sie noch keine Mini-App gebaut haben, lesen Sie zuerst [Erste Schritte mit dem Layla SDK](/de/getting-started-with-the-layla-sdk/).

![Ein Chat mit Nova in Layla, hinter dessen Nachrichten nach einer fröhlichen Antwort warme orange und rosa Lichtkugeln leuchten.](./mood-orbs-chat.jpg)

## Wie ein Mini-App-Hintergrund funktioniert

Wenn Sie einen Chat mit einem Charakter öffnen, dessen animierter Hintergrund eine Mini-App ist, geht Layla so vor:

1. Sie stellt den Ordner der Mini-App über einen lokalen Webserver auf Ihrem Gerät unter `127.0.0.1` bereit. Nichts verlässt Ihr Smartphone, sodass der Hintergrund genauso privat und offline ist wie der Rest von Layla.
2. Sobald der Chat bereit ist, lädt sie die `index.html` der Mini-App in einer WebView, die den Bildschirm hinter der Unterhaltung ausfüllt.
3. Sie sendet der Mini-App Ereignisse aus dem Chat: die erkannte Emotion des Charakters nach jeder Nachricht, wann der Charakter zu sprechen beginnt und aufhört, und jede neue Nachricht. Die Emotion stammt von einem Sentiment-Klassifikator, der ebenfalls auf dem Gerät läuft.

Der Hintergrund ist eine vollwertige Mini-App und kann daher auch den Rest des [Layla SDK](https://github.com/l3utterfly/layla-sdk) aufrufen.

Rive-Dateien und Live2D-Modelle bieten feste Sätze von Animationen und Ausdrücken, was gut zu einem klassischen animierten KI-Begleiter passt. Ein Mini-App-Hintergrund ist die Alternative, wenn Sie etwas anderes möchten: eine abstrakte Szene, einen Raum, der sich mit der Tageszeit verändert, oder ein Stimmungslicht. Sie entscheiden, was passiert, wenn der Charakter fröhlich oder traurig ist oder spricht.

## Die Hintergrund-Mini-App bauen

Eine Hintergrund-Mini-App hat denselben Aufbau wie jede andere paketierte Mini-App:

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json` beschreibt die Mini-App. Layla zeigt `iconUri` in Mini-App-Listen an und verwendet `backgroundImgUri` als Vorschaubild der Mini-App.

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

Legen Sie Ihr eigenes `icon.png` (quadratisch) und `preview.png` (Hochformat) daneben. Jede in `app.json` genannte Datei muss in der ZIP-Datei vorhanden sein, sonst schlägt der Import fehl.

### `layla-sdk.js`

Die Seite empfängt Chat-Ereignisse über das Layla SDK. Layla stellt den Mini-App-Ordner als Website bereit, sodass eine einfache `index.html` das SDK als ES-Modul aus einer Datei daneben importieren kann. Um diese Datei zu bekommen, installieren Sie das Paket in einem beliebigen Ordner:

```sh
npm install @layla-network/sdk
```

Kopieren Sie dann `node_modules/@layla-network/sdk/dist/index.js` in Ihren Mini-App-Ordner und benennen Sie die Datei in `layla-sdk.js` um. Wenn Sie Ihre Mini-App mit Vite oder einem anderen Bundler bauen, importieren Sie `@layla-network/sdk` stattdessen wie gewohnt. Das [Layla-Mini-App-Tutorial](/de/how-to-build-a-layla-mini-app-with-the-layla-sdk/) zeigt diese Einrichtung.

### `index.html`

Die Seite zeichnet sechs weichgezeichnete Kugeln auf ein Canvas. Ihre Farben folgen der Stimmung des Charakters, und sie pulsieren, während der Charakter spricht.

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

Der wichtige Teil steht am Ende:

- `chatContextSentimentUpdate` wird ausgelöst, nachdem Laylas Klassifikator auf dem Gerät die Emotion einer Nachricht erkannt hat. `sentiment` ist eines von 28 Labels, etwa `joy`, `sadness`, `curiosity` oder `neutral`. Das Beispiel fasst sie zu sechs Stimmungen zusammen.
- `chatContextStartedSpeaking` und `chatContextFinishedSpeaking` folgen der Sprachausgabe (Text-to-Speech) des Charakters, sodass die Kugeln pulsieren, während Sie [Ihren Charakter sprechen hören](/de/how-to-hear-your-characters-speak-in-layla/).

Alles darüber ist gewöhnliches Zeichnen auf dem Canvas, sodass Sie es durch alles ersetzen können, was Sie zeigen möchten.

### Paketieren

Zippen Sie den **Inhalt** des Ordners, nicht den Ordner selbst. `app.json` und `index.html` müssen im Wurzelverzeichnis der ZIP-Datei liegen:

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

Kopieren Sie die ZIP-Datei auf Ihr Smartphone, zum Beispiel in den Ordner Downloads.

## Die Mini-App als animierten Hintergrund des Charakters festlegen

1. Öffnen Sie den Charaktereditor. Um [einen neuen eigenen KI-Charakter zu erstellen](/de/how-do-i-create-custom-characters/), gehen Sie zum Bildschirm der Charakterauswahl und tippen auf die Schaltfläche **+**. Um einen vorhandenen Charakter zu ändern, öffnen Sie ihn und tippen auf **Edit**.
2. Öffnen Sie den Tab **Appearance** und scrollen Sie nach unten zu **Animated Background**. Tippen Sie auf **Add**.

   ![Der Appearance-Tab in Laylas Charaktereditor mit der leeren Karte Animated Background und ihrer Schaltfläche Add.](./animated-background-card.jpg)

3. Layla fragt, welche Art von animiertem Hintergrund verwendet werden soll. Wählen Sie **Mini-app**.

   ![Die Auswahl für den animierten Hintergrund mit drei Optionen: Rive, Live2D und Mini-app.](./animated-background-types.jpg)

4. Um eine neue Mini-App hinzuzufügen, tippen Sie auf **Import Custom Mini-app** und wählen Ihre `.zip`-Datei aus. Layla importiert sie und wählt sie sofort aus. Bereits importierte Mini-Apps werden darunter aufgelistet. Tippen Sie auf eine, um sie auszuwählen.

   ![Das Fenster Choose a Custom Mini-app mit der Schaltfläche Import Custom Mini-app über einer Liste installierter Mini-Apps, darunter Mood Orbs.](./choose-custom-mini-app.jpg)

5. Tippen Sie auf **Save**.

Sobald ein animierter Hintergrund festgelegt ist, wird der Bereich **Expressions** durch einen Hinweis ersetzt, dass nun der Hintergrund die Ausdrücke des Charakters steuert. Auf die Stimmung des Charakters zu reagieren, ist Aufgabe des Hintergrunds.

Um zu einer anderen Mini-App zu wechseln, tippen Sie erneut auf **Add** in der Karte **Animated Background**. Um zu einem statischen Hintergrund zurückzukehren, tippen Sie auf **Remove**.

Importierte Mini-Apps erscheinen auch in Ihrer Liste der Mini-Apps. Um einen Hintergrund zu aktualisieren, importieren Sie die neue ZIP-Datei mit demselben `title` in `app.json`. Layla fragt nach, bevor sie die installierte Kopie überschreibt, und jeder Charakter, der sie verwendet, erhält danach die neue Version.

## Im Chat ansehen

Starten Sie einen Chat mit dem Charakter. Der Hintergrund lädt, sobald der Chat bereit ist, und läuft hinter den Nachrichten. Wenn der Charakter antwortet, klassifiziert Layla die Emotion der Nachricht, und der Hintergrund reagiert. Im Screenshot am Anfang dieses Leitfadens hat eine fröhliche Antwort Mood Orbs von ruhigem Blau und Lila zu Orange und Rosa wechseln lassen.

Tippen Sie auf die Schaltfläche zum Erweitern oben rechts im Chat, um das Layout zu ändern. Die Nachrichten wandern in eine Spalte auf der rechten Seite, und der Hintergrund wird ohne die dunkle Abdeckung angezeigt.

![Derselbe Chat in der Vollansicht, mit den Nachrichten in einer Spalte rechts und den orangen und rosa Kugeln in voller Helligkeit links.](./mood-orbs-full-view.jpg)

## Gestaltungstipps

- **Gestalten Sie ihn hell.** Im normalen Chat-Layout legt Layla eine dunkle Abdeckung über den Hintergrund, damit die Nachrichten lesbar bleiben. Standardmäßig ist die Abdeckung zu 75 % deckend, sodass eine dezente Animation fast verschwinden kann. Jeder Nutzer kann das mit **Chat Background Cover Opacity** in der Mini-App **UI Settings** ändern.
- **Halten Sie das Motiv links von der Mitte.** In der Vollansicht verschiebt Layla den Hintergrund um 150 Punkte nach links, um Platz für die Nachrichten zu schaffen.
- **Behandeln Sie ihn als etwas zum Ansehen, nicht zum Antippen.** Der Chat liegt über dem Hintergrund, platzieren Sie darin also keine wichtigen Bedienelemente.
- **Liefern Sie ihn als `index.html` aus.** Layla stellt den Hintergrund aus dem eigenen Ordner der Mini-App bereit, daher braucht er eine paketierte `index.html`. Gehostete `index.url`-Mini-Apps funktionieren nicht als Hintergrund.
- **Bündeln Sie Ihre Assets.** Netzwerkanfragen von Mini-Apps werden blockiert, sofern die Adresse nicht unter **Settings** → **Mini-app Settings** erlaubt wurde. Legen Sie Schriften, Bilder und Bibliotheken in die ZIP-Datei, damit der Hintergrund auch offline funktioniert.
- **Verlassen Sie sich nicht auf einen „Denkt nach“-Zustand.** Das SDK kennt das Ereignis `chatContextStartedThinking`, aber Layla sendet es derzeit nicht an Hintergrund-Mini-Apps. Verwenden Sie `chatContextNewMessage`, wenn Sie reagieren möchten, sobald eine Nachricht gesendet wird.

## Häufig gestellte Fragen

### Kann ein Layla-Charakter einen animierten Hintergrund haben?

Ja. Im Tab **Appearance** des Charaktereditors akzeptiert die Karte **Animated Background** eine Rive-Animationsdatei, ein Live2D-Modell oder eine eigene Mini-App.

### Funktioniert ein animierter Charakterhintergrund offline?

Ja. Layla stellt die Mini-App über einen lokalen Server auf Ihrem Gerät bereit, und die Chat-Ereignisse stammen vom Sentiment-Klassifikator auf dem Gerät. Ein Hintergrund, dessen Dateien alle in seiner ZIP-Datei liegen, funktioniert vollständig offline, und nichts aus Ihrer Unterhaltung wird irgendwohin gesendet.

### Ist ein Mini-App-Hintergrund eine Alternative zu Live2D?

Es ist eine andere Option für denselben Platz. Ein Live2D-Modell bietet Ihnen einen geriggten Charakter mit Ausdrücken und Lippensynchronisation. Eine Mini-App bietet Ihnen jede Darstellung, die Sie mit HTML, CSS und JavaScript bauen können. Ein Charakter kann immer nur einen animierten Hintergrund haben, Sie wählen also das eine oder das andere.

### Auf welche Emotionen kann ein animierter KI-Begleiter reagieren?

`chatContextSentimentUpdate` meldet eines von 28 Labels: admiration, amusement, anger, annoyance, approval, caring, confusion, curiosity, desire, disappointment, disapproval, disgust, embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness, optimism, pride, realization, relief, remorse, sadness, surprise und neutral.

### Kann ich den Hintergrund in einem Desktop-Browser testen?

Ja. Rufen Sie `installLaylaMock(...)` aus dem SDK vor Ihrem ersten SDK-Aufruf auf. Die Funktion gibt ein Handle mit Methoden wie `emitChatContextSentimentUpdate(...)` und `emitChatContextStartedSpeaking()` zurück, die dieselben Ereignisse senden wie Layla in einem Chat. Details finden Sie in der [SDK-Dokumentation](https://github.com/l3utterfly/layla-sdk).

### Warum ist mein Hintergrund leer?

Prüfen Sie, ob `app.json` und `index.html` im Wurzelverzeichnis der ZIP-Datei liegen und ob die Dateien existieren, auf die sie verweisen. Prüfen Sie außerdem, dass die Seite keine Skripte oder Bilder von Websites lädt, die nicht auf der Freigabeliste für Mini-Apps stehen.

---

Ein Mini-App-Hintergrund macht jeden Layla-Charakter zu einem animierten KI-Begleiter, der auf die Unterhaltung reagiert, ganz ohne Cloud-Dienst und ohne Abo. Alles, vom Chat-Modell über den Emotionsklassifikator bis zur Animation selbst, kann auf Ihrem Android-Smartphone laufen.
