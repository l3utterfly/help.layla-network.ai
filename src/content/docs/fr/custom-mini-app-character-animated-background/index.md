---
title: "Arrière-plan animé pour personnage IA sur Android : créez le vôtre avec une mini-application Layla"
description: Donnez à votre compagnon IA un arrière-plan animé qui réagit à son humeur et à sa voix, avec une mini-application Layla hors ligne sur Android.
category: Layla SDK
order: 25
keywords:
  - arrière-plan animé pour personnage IA
  - compagnon IA animé
  - compagnon IA hors ligne pour Android
  - alternative à Live2D
  - arrière-plan de mini-application Layla
  - événements contextuels du SDK Layla
  - analyse des sentiments dans un chat IA
lastUpdated: 2026-12-04
translationKey: custom-mini-app-character-animated-background
ai_translated: true
---

**L'arrière-plan animé d'un personnage ou d'un compagnon IA dans Layla peut être une mini-application personnalisée : une petite page web que Layla exécute derrière le chat et qu'elle tient informée de la conversation.** Comme il s'agit d'une page HTML ordinaire, l'arrière-plan peut être tout ce que vous pouvez dessiner dans un navigateur, d'une animation sur canvas à une scène 3D. Il peut changer au gré de l'humeur du personnage ou pendant que celui-ci parle, et il s'exécute entièrement sur votre téléphone Android, hors ligne.

Ce guide construit un petit arrière-plan d'exemple appelé Mood Orbs, l'empaquette, puis le définit comme arrière-plan animé d'un personnage. Il suppose que vous êtes à l'aise avec les bases du HTML et du JavaScript. Si vous n'avez encore jamais créé de mini-application, lisez d'abord [Bien démarrer avec le SDK Layla](/fr/getting-started-with-the-layla-sdk/).

![Une conversation avec Nova dans Layla, avec des orbes orange et roses aux tons chauds qui brillent derrière les messages après une réponse joyeuse.](./mood-orbs-chat.jpg)

## Comment fonctionne un arrière-plan en mini-application

Lorsque vous ouvrez un chat avec un personnage dont l'arrière-plan animé est une mini-application, Layla :

1. Sert le dossier de la mini-application depuis un serveur web local sur votre appareil, à l'adresse `127.0.0.1`. Rien ne quitte votre téléphone : l'arrière-plan est donc aussi privé et hors ligne que le reste de Layla.
2. Une fois le chat prêt, charge l'`index.html` de la mini-application dans une WebView qui remplit l'écran derrière la conversation.
3. Envoie à la mini-application des événements issus du chat : l'émotion détectée chez le personnage après chaque message, le moment où il commence et cesse de parler, et chaque nouveau message. L'émotion provient d'un classificateur de sentiment qui s'exécute lui aussi sur l'appareil.

L'arrière-plan est une mini-application à part entière : il peut donc aussi appeler le reste du [SDK Layla](https://github.com/l3utterfly/layla-sdk).

Les fichiers Rive et les modèles Live2D proposent des ensembles fixes d'animations et d'expressions, ce qui convient à un compagnon IA animé classique. Un arrière-plan en mini-application est l'alternative lorsque vous voulez autre chose : une scène abstraite, une pièce qui change selon l'heure de la journée ou une lumière d'ambiance. C'est vous qui décidez de ce qui se passe lorsque le personnage est joyeux, triste ou en train de parler.

## Créer la mini-application d'arrière-plan

Une mini-application d'arrière-plan a la même structure que n'importe quelle autre mini-application empaquetée :

```text
mood-orbs/
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

### `app.json`

`app.json` décrit la mini-application. Layla affiche `iconUri` dans les listes de mini-applications et utilise `backgroundImgUri` comme image d'aperçu de la mini-application.

```json
{
  "title": "Mood Orbs",
  "tagline": "An animated character background that follows the conversation's mood.",
  "description": "Soft glowing orbs that change colour with the character's emotions and pulse while the character speaks. Use it as a character's animated background.",
  "iconUri": "icon.png",
  "backgroundImgUri": "preview.png"
}
```

Ajoutez à côté vos propres `icon.png` (carré) et `preview.png` (au format portrait). Chaque fichier nommé dans `app.json` doit exister dans le ZIP, sinon l'importation échoue.

### `layla-sdk.js`

La page reçoit les événements du chat via le SDK Layla. Layla sert le dossier de la mini-application comme un site web : un simple `index.html` peut donc importer le SDK comme module ES depuis un fichier placé à côté de lui. Pour obtenir ce fichier, installez le paquet dans n'importe quel dossier :

```sh
npm install @layla-network/sdk
```

Copiez ensuite `node_modules/@layla-network/sdk/dist/index.js` dans le dossier de votre mini-application et renommez-le `layla-sdk.js`. Si vous construisez votre mini-application avec Vite ou un autre bundler, importez plutôt `@layla-network/sdk` normalement. Le [tutoriel sur les mini-applications Layla](/fr/how-to-build-a-layla-mini-app-with-the-layla-sdk/) présente cette configuration.

### `index.html`

La page dessine six orbes floutés sur un canvas. Leurs couleurs suivent l'humeur du personnage, et ils pulsent pendant que le personnage parle.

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

L'essentiel se trouve à la fin :

- `chatContextSentimentUpdate` se déclenche une fois que le classificateur embarqué de Layla a lu l'émotion d'un message. `sentiment` est l'une de 28 étiquettes, comme `joy`, `sadness`, `curiosity` ou `neutral`. L'exemple les regroupe en six humeurs.
- `chatContextStartedSpeaking` et `chatContextFinishedSpeaking` suivent la lecture de la synthèse vocale du personnage : les orbes pulsent donc pendant que vous [entendez votre personnage parler](/fr/how-to-hear-your-characters-speak-in-layla/).

Tout ce qui précède relève du dessin ordinaire sur canvas : vous pouvez donc le remplacer par ce que vous voulez afficher.

### Empaqueter l'arrière-plan

Compressez le **contenu** du dossier, et non le dossier lui-même. `app.json` et `index.html` doivent se trouver à la racine du ZIP :

```text
mood-orbs.zip
  app.json
  index.html
  layla-sdk.js
  icon.png
  preview.png
```

Copiez le ZIP sur votre téléphone, par exemple dans le dossier Téléchargements.

## Définir la mini-application comme arrière-plan animé du personnage

1. Ouvrez l'éditeur de personnage. Pour [créer un nouveau personnage IA personnalisé](/fr/how-do-i-create-custom-characters/), allez à l'écran de sélection des personnages et touchez le bouton **+**. Pour modifier un personnage existant, ouvrez-le et touchez **Edit**.
2. Ouvrez l'onglet **Appearance** et faites défiler jusqu'à **Animated Background**. Touchez **Add**.

   ![L'onglet Appearance de l'éditeur de personnage de Layla, avec la carte Animated Background vide et son bouton Add.](./animated-background-card.jpg)

3. Layla demande quel type d'arrière-plan animé utiliser. Choisissez **Mini-app**.

   ![Le sélecteur d'arrière-plan animé, avec trois choix : Rive, Live2D et Mini-app.](./animated-background-types.jpg)

4. Pour ajouter une nouvelle mini-application, touchez **Import Custom Mini-app** et choisissez votre fichier `.zip`. Layla l'importe et la sélectionne aussitôt. Les mini-applications que vous avez déjà importées sont listées en dessous. Touchez-en une pour la sélectionner.

   ![La fenêtre Choose a Custom Mini-app, avec le bouton Import Custom Mini-app au-dessus d'une liste de mini-applications installées qui comprend Mood Orbs.](./choose-custom-mini-app.jpg)

5. Touchez **Save**.

Lorsqu'un arrière-plan animé est défini, la section **Expressions** est remplacée par une note indiquant que l'arrière-plan gère désormais les expressions du personnage. C'est à l'arrière-plan de réagir à l'humeur du personnage.

Pour passer à une autre mini-application, touchez de nouveau **Add** dans la carte **Animated Background**. Pour revenir à un arrière-plan statique, touchez **Remove**.

Les mini-applications importées apparaissent aussi dans votre liste de mini-applications. Pour mettre à jour un arrière-plan, importez le nouveau ZIP avec le même `title` dans `app.json`. Layla demande confirmation avant d'écraser la copie installée, puis chaque personnage qui l'utilise reçoit la nouvelle version.

## Voir le résultat dans un chat

Démarrez un chat avec le personnage. L'arrière-plan se charge dès que le chat est prêt et s'anime derrière les messages. Lorsque le personnage répond, Layla classe l'émotion du message et l'arrière-plan réagit. Dans la capture d'écran en haut de ce guide, une réponse enjouée a fait passer Mood Orbs de son bleu et violet apaisés à l'orange et au rose.

Touchez le bouton d'agrandissement dans le coin supérieur droit du chat pour changer de disposition. Les messages passent dans une colonne à droite, et l'arrière-plan s'affiche sans le voile sombre.

![Le même chat en vue complète, avec les messages dans une colonne à droite et les orbes orange et roses affichés en pleine luminosité à gauche.](./mood-orbs-full-view.jpg)

## Conseils de conception

- **Rendez-le lumineux.** Dans la disposition de chat normale, Layla dessine un voile sombre par-dessus l'arrière-plan pour que les messages restent lisibles. Par défaut, ce voile est opaque à 75 %, si bien qu'une animation discrète peut presque disparaître. Chaque utilisateur peut modifier ce réglage avec **Chat Background Cover Opacity** dans la mini-application **UI Settings**.
- **Placez le sujet à gauche du centre.** En vue complète, Layla décale l'arrière-plan de 150 points vers la gauche pour laisser de la place aux messages.
- **Concevez-le pour être regardé, pas touché.** Le chat est affiché par-dessus l'arrière-plan : n'y placez donc pas de commandes essentielles.
- **Livrez-le sous forme d'`index.html`.** Layla sert l'arrière-plan depuis le dossier propre à la mini-application : il lui faut donc un `index.html` empaqueté. Les mini-applications hébergées via `index.url` ne fonctionnent pas comme arrière-plans.
- **Embarquez vos ressources.** Les requêtes réseau des mini-applications sont bloquées, sauf si l'adresse a été autorisée dans **Settings** → **Mini-app Settings**. Placez les polices, les images et les bibliothèques dans le ZIP afin que l'arrière-plan fonctionne aussi hors ligne.
- **Ne comptez pas sur un état « en réflexion ».** Le SDK dispose d'un événement `chatContextStartedThinking`, mais Layla ne l'envoie pas actuellement aux mini-applications d'arrière-plan. Utilisez `chatContextNewMessage` si vous voulez réagir à l'envoi d'un message.

## Questions fréquentes

### Un personnage Layla peut-il avoir un arrière-plan animé ?

Oui. Dans l'onglet **Appearance** de l'éditeur de personnage, la carte **Animated Background** accepte un fichier d'animation Rive, un modèle Live2D ou une mini-application personnalisée.

### Un arrière-plan animé de personnage fonctionne-t-il hors ligne ?

Oui. Layla sert la mini-application depuis un serveur local sur votre appareil, et les événements du chat proviennent du classificateur de sentiment embarqué. Un arrière-plan dont tous les fichiers se trouvent dans son ZIP fonctionne entièrement hors ligne, et rien de votre conversation n'est envoyé nulle part.

### Un arrière-plan en mini-application est-il une alternative à Live2D ?

C'est une autre option pour le même emplacement. Un modèle Live2D vous donne un personnage articulé, avec des expressions et une synchronisation labiale. Une mini-application vous donne n'importe quel visuel que vous pouvez créer avec HTML, CSS et JavaScript. Un personnage ne peut avoir qu'un seul arrière-plan animé à la fois : vous choisissez donc l'un ou l'autre.

### À quelles émotions un compagnon IA animé peut-il réagir ?

`chatContextSentimentUpdate` signale l'une de 28 étiquettes : admiration, amusement, anger, annoyance, approval, caring, confusion, curiosity, desire, disappointment, disapproval, disgust, embarrassment, excitement, fear, gratitude, grief, joy, love, nervousness, optimism, pride, realization, relief, remorse, sadness, surprise et neutral.

### Puis-je tester l'arrière-plan dans un navigateur de bureau ?

Oui. Appelez `installLaylaMock(...)` depuis le SDK avant votre premier appel au SDK. Il renvoie un descripteur doté de méthodes comme `emitChatContextSentimentUpdate(...)` et `emitChatContextStartedSpeaking()`, qui envoient les mêmes événements que Layla dans un chat. Consultez la [documentation du SDK](https://github.com/l3utterfly/layla-sdk) pour plus de détails.

### Pourquoi mon arrière-plan est-il vide ?

Vérifiez que `app.json` et `index.html` se trouvent à la racine du ZIP, et que les fichiers qu'ils référencent existent. Vérifiez aussi que la page ne charge pas de scripts ni d'images depuis des sites web absents de la liste d'autorisation des mini-applications.

---

Un arrière-plan en mini-application transforme n'importe quel personnage Layla en compagnon IA animé qui réagit à la conversation, sans service cloud ni abonnement. Tout, du modèle de chat au classificateur d'émotions en passant par l'animation elle-même, peut s'exécuter sur votre téléphone Android.
