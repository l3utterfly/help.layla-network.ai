---
title: "Jeu de rôle IA avec génération d'images : une image de chaque scène dans Layla"
description: Votre personnage IA envoie une image de la scène à chaque message. Un Agent Layla ajoute un prompt Stable Diffusion à chaque réponse, hors ligne sur Android.
category: Image generation
order: 30
keywords:
  - jeu de rôle IA avec génération d'images
  - chat IA qui génère des images
  - chat IA avec une image après chaque message
  - chatbot IA qui envoie des images
  - génération automatique d'images dans le chat
  - images de compagnon IA
  - générateur d'images de personnages IA
  - jeu de rôle IA hors ligne avec images
  - génération d'images IA hors ligne sur Android
  - prompt Stable Diffusion
  - balise stable_diffusion_prompt
  - alternative à la génération d'images de SillyTavern
  - grammaire GBNF
  - grammaire llama.cpp
  - outil Structure Output
  - Agent de génération d'images Layla
  - Agents Layla
lastUpdated: 2026-12-08
translationKey: creating-an-image-generation-agent
ai_translated: true
---

**Un Agent de génération d'images fait terminer chaque réponse de votre personnage IA par un court prompt Stable Diffusion qui décrit la scène en cours, et Layla transforme ce prompt en image sous le message.** Ce guide construit cet Agent dans Layla, une application de chat IA pour Android, de sorte qu'un jeu de rôle ou une conversation avec un compagnon s'accompagne d'une image de chaque moment, au fil de l'échange.

L'Agent ne dessine rien lui-même. Il garantit que chaque réponse se termine par un prompt d'image dans un format fixe, et la génération d'images de Layla fait le reste. Avec un modèle de chat local et un modèle d'images sur votre téléphone, toute la conversation et chaque image restent sur votre appareil, sans connexion Internet.

La première partie de cet article configure l'Agent pas à pas. La seconde explique la grammaire qui façonne chaque réponse, les modèles de chat avec lesquels elle fonctionne, et comment garder une génération d'images assez rapide pour obtenir une image à chaque tour. Si vous préférez ne pas construire l'Agent vous-même, téléchargez le fichier terminé et importez-le.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Fichier de l&#x27;Agent</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Le fichier comprend le prompt système, le déclencheur et la grammaire. Il vous faudra quand même un modèle de génération d'images pour votre personnage.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Télécharger</a>
</div>

Voici l'Agent dans une conversation. La réponse du personnage décrit un sentier de montagne, et l'image en dessous montre la même scène :

![Chat affichant une image générée d'une scène de montagne avec une cascade.](./image-agent-in-action.jpg)

## Pourquoi générer une image après chaque message ?

- **L'histoire est illustrée.** Dans un jeu de rôle IA, chaque réponse emmène la scène ailleurs. Une image de chaque scène fait ressembler la conversation à une histoire illustrée plutôt qu'à un mur de texte.
- **L'image suit la conversation.** Le personnage écrit le prompt d'image à partir de ce qui vient de se passer, l'image correspond donc à la réponse à laquelle elle appartient. Vous n'avez pas besoin de la demander ni de décrire la scène vous-même.
- **Tout peut fonctionner hors ligne.** Associez un modèle de chat local à un modèle d'images sur l'appareil, et aucun message ni aucune image ne quitte votre téléphone. Les images générées sur votre appareil ne sont pas facturées à l'unité.
- **Compatible avec tous les modèles d'images pris en charge par Layla.** L'Agent ne produit que le prompt, vous pouvez donc utiliser n'importe quel modèle Stable Diffusion, SDXL, FLUX ou autre présenté dans [Activer la génération d'images par IA hors ligne dans Layla](/fr/how-to-enable-image-generation-in-layla/), ou un modèle Layla Cloud.
- **Il est léger.** L'Agent comporte un prompt système, un seul déclencheur et un seul outil, sans code à maintenir.
- **Compatible avec n'importe quel personnage.** L'instruction se trouve dans l'Agent, il suffit donc d'associer l'Agent. Vous n'avez pas à modifier la description de chaque personnage.

## Fonctionnement de l'Agent de génération d'images

Trois éléments travaillent ensemble à chaque message :

```text
You send a message
  -> the Agent's trigger matches it
  -> the Structure Output tool sets a grammar for the character's reply
  -> the character replies, ending with a <stable_diffusion_prompt> tag
  -> Layla's image generation turns the tag into a picture
```

1. **Le prompt système de l'Agent** demande au modèle de langage de terminer chaque réponse par une description de la scène entre les balises `<stable_diffusion_prompt></stable_diffusion_prompt>`, et précise ce que cette description doit contenir. Layla l'ajoute au prompt système de chaque personnage auquel l'Agent est associé.
2. **Le déclencheur de l'Agent** s'exécute à chaque message que vous envoyez. Son unique outil, _Structure Output_, associe une grammaire à la prochaine réponse du personnage. La grammaire impose à la réponse la forme demandée par le prompt système : un paragraphe de texte, une ligne vide, puis la balise. Cela garantit que la balise est toujours présente et toujours bien formée.
3. **La génération d'images intégrée de Layla** surveille chaque réponse à la recherche d'une balise `<stable_diffusion_prompt>`. Lorsqu'elle en trouve une, elle génère l'image avec le modèle d'images du personnage et la joint au message.

Le prompt système et la grammaire se complètent. Le prompt système explique la tâche avec des mots, ce que tous les modèles comprennent. La grammaire impose le format, mais uniquement sur les modèles qui prennent en charge les grammaires, comme l'explique [Modèles de chat compatibles avec la grammaire](#modèles-de-chat-compatibles-avec-la-grammaire).

## Ce dont vous avez besoin

- La mini-app _Agents_. Si vous n'avez jamais utilisé les Agents, lisez d'abord [Comment activer les Agents, les fonctions et l'appel d'outils dans Layla](/fr/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Un modèle de génération d'images, téléchargé dans la mini-app Local Dream ou fourni par Layla Cloud.
- Un personnage que vous pouvez modifier. Vous ne changez que son modèle d'images et sa liste d'Agents, pas sa description. [Comment créer un personnage IA personnalisé dans Layla](/fr/how-do-i-create-custom-characters/) présente l'éditeur de personnage.
- Idéalement, un modèle de chat GGUF local, pour que la grammaire soit appliquée.

## Étape 1 : choisir un modèle de génération d'images

Layla ne génère une image à partir de la balise que si le personnage dispose d'un modèle de génération d'images.

1. Ouvrez l'éditeur de personnage et allez dans l'onglet **Avancé**.
2. Sous **SORTIE**, appuyez sur **Génération d'images** et choisissez un modèle dans la liste **Sélectionner un modèle**.
3. Appuyez sur **Enregistrer**.

Un personnage sans modèle d'images propre utilise le modèle par défaut défini dans **Paramètres** → **Paramètres d’inférence** → **Génération d’images**. Dans les deux cas, le modèle doit d'abord être téléchargé dans Local Dream, ou vous devez être connecté à Layla Cloud pour un modèle dans le cloud. [Configurer la génération pour chaque personnage](/fr/how-to-enable-image-generation-in-layla/#configurer-la-génération-pour-chaque-personnage) explique chaque option de cet écran.

Si votre téléphone est équipé d'une puce Snapdragon prise en charge, choisissez un modèle NPU. Une image après chaque message signifie une image par tour, et les modèles NPU sont généralement beaucoup plus rapides que le CPU. [Garder une génération d'images rapide](#garder-une-génération-dimages-rapide) explique pourquoi la vitesse compte ici plus que d'habitude.

## Étape 2 : créer un nouvel Agent

Ouvrez la mini-app _Agents_. Le moyen le plus rapide de commencer un nouvel Agent est de copier un Agent existant et de remplacer son contenu :

1. Sur la carte de n'importe quel Agent, sélectionnez **Plus**, puis **Dupliquer**.
2. Sur la copie, sélectionnez **Modifier**. L'écran _Modifier l’agent_ s'ouvre avec les informations de l'Agent, ses déclencheurs et son enchaînement d'outils.
3. Supprimez les déclencheurs existants de la copie avec l'icône de corbeille de chacun, et retirez chacun de ses outils avec **Supprimer l’outil**, afin de partir d'un Agent vide.
4. Remplissez le champ **Nom**, par exemple `Generate image for each scene`, et une **Description** pour votre propre référence.

Si vous préférez sauter les étapes de construction, téléchargez le fichier de l'Agent depuis cet article et utilisez plutôt le bouton **Importer** en haut de la mini-app _Agents_. Passez ensuite à l'[Étape 6](#étape-6--associer-lagent-à-votre-personnage). Un Agent importé est désactivé au départ, activez donc l'interrupteur de sa carte.

## Étape 3 : rédiger le prompt système

Le champ **Prompt système** contient l'instruction qui demande au personnage d'écrire le prompt d'image. Layla l'ajoute à la fin du prompt système de chaque personnage auquel l'Agent est associé, vous l'écrivez donc une seule fois et elle fonctionne avec n'importe quel personnage. Collez ceci dans le champ :

```text
End every reply with an image prompt that describes the current scene. After your reply, leave a blank line and write one tag:

<stable_diffusion_prompt>image prompt</stable_diffusion_prompt>

Write the image prompt in English on one line, as comma-separated keywords, under 50 words. Describe only what can be seen at this moment: the characters in the scene, their appearance, pose, expression and clothing, the setting, the lighting, the camera framing and the art style. Write your reply itself as one paragraph, and write nothing after the closing tag.
```

Chaque partie a sa raison d'être :

- **La balise et la ligne vide** décrivent exactement la forme qu'impose la grammaire de l'[Étape 5](#étape-5--ajouter-loutil-structure-output). Un modèle à qui l'on indique le format même qu'attend la grammaire l'écrit naturellement, au lieu d'y être contraint au milieu d'une phrase.
- **Des mots-clés en anglais, séparés par des virgules** conviennent aux modèles Stable Diffusion 1.5 et SDXL, qui ont été entraînés sur des légendes en anglais et répondent le mieux à de courtes listes de mots-clés.
- **Une seule ligne, un seul paragraphe et rien après la balise** correspondent à la grammaire, qui n'autorise pas de sauts de ligne dans la réponse ni dans le prompt, et termine la réponse à la balise fermante.
- **Moins de 50 mots** maintient le prompt dans ce que le modèle d'images lit. L'encodeur de texte de Stable Diffusion 1.5 et SDXL lit au maximum 77 tokens, soit environ 50 mots-clés avec leurs virgules, et peut ignorer le reste.
- **Seulement ce qui est visible** garde les pensées, les sons et les dialogues hors du prompt, puisque le modèle d'images ne peut pas les dessiner.

Le prompt système compte aussi sur les modèles qui ignorent la grammaire, décrits dans [Modèles de chat compatibles avec la grammaire](#modèles-de-chat-compatibles-avec-la-grammaire). Sur ceux-ci, c'est la seule chose qui fait ajouter la balise au personnage.

## Étape 4 : ajouter le déclencheur

Sous _Triggers_, ajoutez un déclencheur et choisissez **Regex** dans la liste des types de déclencheurs. Configurez-le ainsi :

- **Regex** : un simple point.

  ```text
  .
  ```

- **Faire correspondre à la sortie de l’agent** : laissez cette option désactivée. Le déclencheur vérifie alors vos messages, de sorte que l'Agent s'exécute avant la réponse du personnage, au moment où la grammaire doit être en place.
- **Groupe** : avec un seul déclencheur, le groupe ne change rien. Le fichier de l'Agent utilise _OR_ (OU).

Dans une expression régulière, `.` correspond à n'importe quel caractère unique. Tout message qui contient au moins un caractère correspond, l'Agent s'exécute donc à chaque message que vous envoyez.

## Étape 5 : ajouter l'outil Structure Output

Sous _Flux d’outils_, sélectionnez **Ajouter un outil** et choisissez **Structure Output**. Laissez _Mode d’entrée_ sur **Entrées fixes**, et collez ceci dans le champ `grammar` :

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

Saisissez-la exactement comme indiqué, barres obliques inverses comprises. `\n` est la façon dont la grammaire écrit un saut de ligne, il doit donc rester sous forme de deux caractères. [Comment la grammaire façonne chaque réponse](#comment-la-grammaire-façonne-chaque-réponse) explique chaque partie.

_Entrées fixes_ signifie que la grammaire est utilisée exactement telle qu'elle est écrite. L'autre mode, _L’IA décide_, demanderait au modèle de langage d'écrire lui-même l'entrée de l'outil, ce dont cet Agent n'a pas besoin.

Sélectionnez **Enregistrer les modifications**. De retour dans la liste des Agents, vérifiez que l'interrupteur de la carte de l'Agent est activé.

## Étape 6 : associer l'Agent à votre personnage

Dans Layla, les Agents sont associés à chaque personnage séparément, et le prompt système n'atteint que les personnages auxquels l'Agent est associé :

1. Dans l'éditeur de personnage, allez dans l'onglet **Avancé**.
2. Appuyez sur **Agents** pour ouvrir **Sélectionner des agents**, et sélectionnez l'Agent de génération d'images.
3. Appuyez sur **Enregistrer**.

Le personnage Layla intégré utilise tous les Agents activés, donc pour Layla, l'interrupteur de la carte de l'Agent suffit. Cela signifie aussi que Layla reçoit le prompt système et une image après chaque réponse tant que l'Agent est activé. Désactivez-le lorsque vous voulez discuter avec Layla sans images.

## Étape 7 : discuter

Démarrez une conversation avec le personnage et envoyez un message. La réponse arrive comme d'habitude, et une fois qu'elle est terminée, Layla génère l'image et la joint sous le message. Chaque message que vous envoyez ensuite fait de même.

## Comment la grammaire façonne chaque réponse

Une grammaire est un ensemble de règles qui limite ce qu'un modèle de langage peut écrire. Layla utilise le [format GBNF](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) de llama.cpp. Tant qu'une grammaire est active, le modèle ne peut choisir que des mots qui gardent sa réponse valide au regard des règles, la réponse a donc toujours la forme que décrit la grammaire.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root` est la réponse entière. Elle doit être un `fragment`, puis une ligne vide et la balise ouvrante, puis un autre `fragment`, puis la balise fermante. Le texte entre guillemets doit apparaître exactement tel qu'il est écrit.
- `fragment` correspond à un ou plusieurs caractères qui ne sont pas des sauts de ligne. `[^\r\n]` signifie « n'importe quel caractère sauf un retour chariot ou un saut de ligne », et `+` signifie « un ou plusieurs ».
- Comme `root` se termine par la balise fermante, la réponse se termine aussi à cet endroit. Le modèle ne peut rien ajouter après le prompt d'image.

Le résultat est une réponse d'un paragraphe suivie de la balise, par exemple :

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

La grammaire décide du format, pas du contenu. Ce qui se trouve dans la balise vient du prompt système de l'Agent, c'est pourquoi les deux sont nécessaires.

Un effet secondaire de `fragment` est que la réponse elle-même ne peut pas contenir de sauts de ligne, chaque réponse tient donc en un seul paragraphe. [Personnaliser l'Agent](#personnaliser-lagent) propose une version de la grammaire qui autorise plusieurs paragraphes.

## Modèles de chat compatibles avec la grammaire

Layla n'applique les grammaires qu'aux modèles GGUF locaux, qui s'exécutent sur llama.cpp. Même dans ce cas, la grammaire est retirée d'une requête qui comporte des outils, ce qui arrive lorsque le personnage dispose aussi d'un Agent que le modèle peut appeler comme outil.

| Modèle de chat                                       | Grammaire appliquée | Ce qui se passe                                                                |
| ---------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------ |
| Modèle GGUF local                                    | Oui                 | Chaque réponse se termine par la balise.                                       |
| Modèle GGUF local, avec des Agents d'appel d'outils  | Non                 | Le modèle suit le prompt système de l'Agent, et ajoute généralement la balise. |
| Layla Cloud, une API en ligne ou un modèle LiteRT-LM | Non                 | Le modèle suit le prompt système de l'Agent, et ajoute généralement la balise. |

Sans la grammaire, la plupart des modèles performants ajoutent quand même la balise parce que le prompt système la demande, mais un petit modèle peut l'oublier de temps en temps. Lorsqu'une réponse ne contient pas de balise, Layla ne génère pas d'image pour ce message.

## Garder une génération d'images rapide

Layla décharge le modèle de chat pendant qu'il génère une image, afin de libérer de la mémoire pour le modèle d'images, et le recharge lorsque vous envoyez votre message suivant. Avec une image après chaque réponse, les deux se produisent à chaque tour, si bien que le temps entre deux messages correspond au temps de génération de l'image plus le temps de chargement de votre modèle de chat.

- **Utilisez le NPU.** Sur un téléphone équipé d'une puce Snapdragon prise en charge, les modèles d'images NPU prennent généralement quelques secondes par image, bien moins que le même modèle sur le CPU.
- **Utilisez un modèle de chat plus petit.** Un modèle GGUF plus petit se recharge plus vite après chaque image.
- **Utilisez moins d'étapes ou une taille plus petite.** Les paramètres de génération décrits dans [Activer la génération d'images par IA hors ligne dans Layla](/fr/how-to-enable-image-generation-in-layla/#paramètres-de-génération--invite-étapes-cfg-et-graine) expliquent ce compromis.
- **Utilisez Layla Cloud.** Un modèle d'images dans le cloud décharge votre téléphone de ce travail. Chaque image est décomptée de l'allocation mensuelle de votre forfait, qui s'épuise plus vite avec une image à chaque message.

## Personnaliser l'Agent

- **Autoriser plusieurs paragraphes.** Remplacez la grammaire par cette version, et retirez « Write your reply itself as one paragraph » du prompt système. La réponse peut contenir des sauts de ligne, mais pas le caractère `<`, et le prompt d'image doit tenir sur une seule ligne :

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **Garder une apparence cohérente pour le personnage.** Un modèle de langage écrit chaque prompt à partir de zéro, si bien qu'un personnage peut avoir une apparence différente d'une image à l'autre. Décrivez les traits fixes du personnage dans le **Scénario** du personnage, dans l'onglet **Core Info**, par exemple « Always begin the image prompt with: a woman in her late twenties, short red hair, green eyes, freckles » (commence toujours le prompt d'image par : une femme approchant la trentaine, cheveux roux courts, yeux verts, taches de rousseur). Le prompt système de l'Agent s'applique à chaque personnage, les traits propres à un personnage vont donc dans ce personnage, pas dans l'Agent. Dans l'onglet **Avancé**, vous pouvez aussi activer **Générer des images à partir de l’image de profil de votre personnage**, qui part de la photo de profil pour chaque image, sur les modèles qui prennent en charge l'image vers image.
- **Fixer le style artistique.** Dans le prompt système, remplacez « and the art style » par un style fixe, par exemple « and always end with: watercolor illustration, soft colors » (et termine toujours par : illustration à l'aquarelle, couleurs douces), pour que toutes les images soient assorties. Pour donner à chaque personnage son propre style, placez plutôt le style dans le **Scénario** du personnage.
- **Écrire des phrases pour les modèles d'images plus récents.** FLUX et Z-Image suivent mieux des phrases complètes que des listes de mots-clés. Pour ceux-ci, remplacez « as comma-separated keywords, under 50 words » par « as two or three plain sentences » (en deux ou trois phrases simples).
- **Mettre l'accent sur le personnage plutôt que sur le décor.** Dans le prompt système, remplacez la phrase qui commence par « Describe only what can be seen » par quelque chose comme « Describe what {{char}} looks like right now: pose, expression, clothing and surroundings. » (Décris l'apparence actuelle de {{char}} : pose, expression, vêtements et environnement.) Layla remplace `{{char}}` par le nom du personnage.
- **Seulement certains messages.** Pour n'obtenir une image que lorsque vous en demandez une, remplacez le déclencheur `.` par une expression régulière qui correspond à des mots que vous utilisez, comme `/picture|photo|show me/i`. La grammaire ne s'applique alors qu'à ces messages, mais le prompt système est toujours envoyé avec chaque message. Remplacez sa première phrase par « When {{user}} asks for a picture, end your reply with an image prompt that describes the scene. » (Quand {{user}} demande une image, termine ta réponse par un prompt d'image qui décrit la scène.), sinon le personnage ajoutera quand même la balise à chaque réponse.
- **Utiliser plutôt un Agent d'images dans le cloud.** Les Agents [NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/fr/how-to-use-the-openrouter-image-generation-agent/) et [Nano Banana](/fr/how-to-use-the-google-nano-banana-image-generation-agent/) lisent la même balise `<stable_diffusion_prompt>` et l'envoient à un service d'images en ligne. Associez l'un d'eux avec cet Agent, et définissez le modèle d'images sur **Pas de génération d’images**, pour ne pas recevoir deux images. Chaque image est alors payée sur le solde de ce service.

## Dépannage

### Le personnage répond mais aucune image n'apparaît

Vérifiez que le personnage dispose d'un modèle de génération d'images, ou qu'un modèle par défaut est défini dans les Paramètres d’inférence, et que le modèle est téléchargé dans Local Dream. Pour un modèle Layla Cloud, vérifiez que vous êtes connecté. Si la réponse ne contient aucune balise `<stable_diffusion_prompt>`, consultez la question suivante.

### La réponse ne contient pas de balise de prompt d'image

Soit l'Agent ne s'est pas exécuté, soit la grammaire n'a pas été appliquée. Vérifiez que l'interrupteur de l'Agent est activé et qu'il est sélectionné dans la liste **Agents** du personnage. Si vous discutez avec un modèle dans le cloud, un modèle LiteRT-LM ou un modèle local auquel sont associés des Agents d'appel d'outils, la grammaire n'est pas appliquée, la balise dépend donc uniquement du prompt système. Vérifiez que le champ **Prompt système** de l'Agent contient le texte de l'[Étape 3](#étape-3--rédiger-le-prompt-système). Si vous avez construit l'Agent à partir d'une version antérieure de ce guide, le champ est vide et l'instruction se trouve plutôt dans le **Scénario** du personnage. Collez le prompt système dans l'Agent, puis vous pouvez retirer l'ancienne instruction du personnage.

### Chaque réponse tient en un seul paragraphe

C'est l'effet de `fragment ::= [^\r\n]+`, qui n'autorise pas les sauts de ligne. Utilisez la grammaire à plusieurs paragraphes de [Personnaliser l'Agent](#personnaliser-lagent).

### Je reçois deux images pour chaque message

Un autre Agent qui réagit à `<stable_diffusion_prompt>`, comme l'Agent NanoGPT ou OpenRouter, est associé au personnage alors que la génération d'images propre à Layla est aussi activée. Gardez l'un des deux.

### L'attente de chaque réponse est longue

Layla recharge le modèle de chat après chaque image. Consultez [Garder une génération d'images rapide](#garder-une-génération-dimages-rapide).

## Questions fréquentes

### Comment faire envoyer une image à mon personnage IA avec chaque message ?

Donnez au personnage un modèle de génération d'images et associez-lui cet Agent. Le prompt système de l'Agent demande au personnage de terminer chaque réponse par une description de la scène entre des balises `<stable_diffusion_prompt>`, sa grammaire garantit que la balise est présente, et Layla génère une image à partir de celle-ci.

### Le jeu de rôle IA avec génération d'images fonctionne-t-il hors ligne ?

Oui. Avec un modèle de chat GGUF local et un modèle d'images téléchargé dans Local Dream, les réponses comme les images sont générées sur votre téléphone, sans connexion Internet.

### Cela fonctionne-t-il avec Layla Cloud ou un modèle d'API en ligne ?

Oui, mais la grammaire n'est pas appliquée pour ces modèles, la balise dépend donc du fait que le modèle suive le prompt système de l'Agent. La plupart des modèles performants le font.

### Est-ce payant ?

Les images générées sur votre téléphone n'ont pas de coût à l'unité. Les modèles d'images Layla Cloud sont décomptés de l'allocation mensuelle de votre forfait, et chaque message utilise une image.

### Puis-je obtenir une image seulement tous les quelques messages ?

Pas selon un nombre de messages. Vous pouvez modifier le déclencheur pour que l'Agent ne s'exécute que lorsque votre message contient certains mots, comme décrit dans [Personnaliser l'Agent](#personnaliser-lagent). L'option **Envoyer des images aléatoirement** d'un personnage est un autre moyen d'obtenir des images occasionnelles sans cet Agent.

### Est-ce comparable à la génération d'images de SillyTavern ?

Le rôle est similaire. L'extension Image Generation de SillyTavern demande un prompt d'image au modèle de langage et l'envoie à un backend d'images. Dans Layla, le personnage écrit le prompt dans sa réponse, et l'image est générée sur votre téléphone ou avec Layla Cloud, sans serveur séparé à faire tourner.

### Quel modèle d'images utiliser ?

Pour une image à chaque message, c'est la vitesse qui compte le plus. Si votre téléphone dispose d'un NPU Snapdragon pris en charge, utilisez un modèle NPU. Sinon, un modèle SD 1.5 est le plus léger à télécharger et fonctionne sur la plupart des téléphones récents. [Modèles d'images compatibles](/fr/how-to-enable-image-generation-in-layla/#modèles-dimages-compatibles--stable-diffusion-sdxl-flux-z-image-et-autres) les compare.

### Puis-je utiliser la grammaire pour d'autres formats ?

Oui. _Structure Output_ accepte n'importe quelle grammaire GBNF, la même méthode peut donc imposer d'autres formats, comme le format action et dialogue de [Comment créer un Agent de jeu de rôle](/fr/how-to-create-a-roleplay-agent/).

## Conclusion

L'Agent de génération d'images se résume à un prompt système, un déclencheur et une grammaire. Le prompt système demande à chaque personnage associé une description de la scène, la grammaire garantit que chaque réponse se termine par cette description dans une balise `<stable_diffusion_prompt>`, et la génération d'images de Layla la transforme en image. Avec un modèle de chat local et un modèle d'images sur l'appareil, vous obtenez un jeu de rôle IA avec une image de chaque scène, générée entièrement sur votre téléphone Android.

## Télécharger l'Agent

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Fichier de l&#x27;Agent</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Utilisez le bouton <em>Importer</em> de la mini-app Agents pour l'importer, puis associez-le à votre personnage.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Télécharger</a>
</div>
