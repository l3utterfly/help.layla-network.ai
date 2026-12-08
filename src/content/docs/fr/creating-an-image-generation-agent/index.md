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
    <span class="file-download-hint">Il vous faudra quand même un modèle de génération d'images et l'instruction du personnage décrite plus bas.</span>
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
- **Il est léger.** L'Agent comporte un seul déclencheur et un seul outil, sans code à maintenir.

## Fonctionnement de l'Agent de génération d'images

Trois éléments travaillent ensemble à chaque message :

```text
You send a message
  -> the Agent's trigger matches it
  -> the Structure Output tool sets a grammar for the character's reply
  -> the character replies, ending with a <stable_diffusion_prompt> tag
  -> Layla's image generation turns the tag into a picture
```

1. **Une instruction dans le _Scénario_ du personnage** demande au modèle de langage de terminer chaque message par une description de la scène entre les balises `<stable_diffusion_prompt></stable_diffusion_prompt>`. C'est elle qui détermine le contenu du prompt.
2. **L'Agent** s'exécute à chaque message que vous envoyez. Son unique outil, _Structure Output_, associe une grammaire à la prochaine réponse du personnage. La grammaire impose à la réponse la forme demandée par l'instruction : un paragraphe de texte, une ligne vide, puis la balise. Cela garantit que la balise est toujours présente et toujours bien formée.
3. **La génération d'images intégrée de Layla** surveille chaque réponse à la recherche d'une balise `<stable_diffusion_prompt>`. Lorsqu'elle en trouve une, elle génère l'image avec le modèle d'images du personnage et la joint au message.

L'instruction et la grammaire se complètent. L'instruction explique la tâche avec des mots, ce que tous les modèles comprennent. La grammaire impose le format, mais uniquement sur les modèles qui prennent en charge les grammaires, comme l'explique [Modèles de chat compatibles avec la grammaire](#modèles-de-chat-compatibles-avec-la-grammaire).

## Ce dont vous avez besoin

- La mini-app _Agents_. Si vous n'avez jamais utilisé les Agents, lisez d'abord [Comment activer les Agents, les fonctions et l'appel d'outils dans Layla](/fr/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Un modèle de génération d'images, téléchargé dans la mini-app Local Dream ou fourni par Layla Cloud.
- Un personnage personnalisé que vous pouvez modifier. [Comment créer un personnage IA personnalisé dans Layla](/fr/how-do-i-create-custom-characters/) présente l'éditeur de personnage.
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
4. Remplissez le champ **Nom**, par exemple `Generate image for each scene`, et une **Description** pour votre propre référence. Laissez **Prompt système** vide.

Si vous préférez sauter les étapes de construction, téléchargez le fichier de l'Agent depuis cet article et utilisez plutôt le bouton **Importer** en haut de la mini-app _Agents_. Passez ensuite à l'[Étape 5](#étape-5--ajouter-linstruction-de-prompt-dimage-à-votre-personnage). Un Agent importé est désactivé au départ, activez donc l'interrupteur de sa carte.

## Étape 3 : ajouter le déclencheur

Sous _Triggers_, ajoutez un déclencheur et choisissez **Regex** dans la liste des types de déclencheurs. Configurez-le ainsi :

- **Regex** : un simple point.

  ```text
  .
  ```

- **Faire correspondre à la sortie de l’agent** : laissez cette option désactivée. Le déclencheur vérifie alors vos messages, de sorte que l'Agent s'exécute avant la réponse du personnage, au moment où la grammaire doit être en place.
- **Groupe** : avec un seul déclencheur, le groupe ne change rien. Le fichier de l'Agent utilise _OR_ (OU).

Dans une expression régulière, `.` correspond à n'importe quel caractère unique. Tout message qui contient au moins un caractère correspond, l'Agent s'exécute donc à chaque message que vous envoyez.

## Étape 4 : ajouter l'outil Structure Output

Sous _Flux d’outils_, sélectionnez **Ajouter un outil** et choisissez **Structure Output**. Laissez _Mode d’entrée_ sur **Entrées fixes**, et collez ceci dans le champ `grammar` :

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

Saisissez-la exactement comme indiqué, barres obliques inverses comprises. `\n` est la façon dont la grammaire écrit un saut de ligne, il doit donc rester sous forme de deux caractères. [Comment la grammaire façonne chaque réponse](#comment-la-grammaire-façonne-chaque-réponse) explique chaque partie.

_Entrées fixes_ signifie que la grammaire est utilisée exactement telle qu'elle est écrite. L'autre mode, _L’IA décide_, demanderait au modèle de langage d'écrire lui-même l'entrée de l'outil, ce dont cet Agent n'a pas besoin.

Sélectionnez **Enregistrer les modifications**. De retour dans la liste des Agents, vérifiez que l'interrupteur de la carte de l'Agent est activé.

## Étape 5 : ajouter l'instruction de prompt d'image à votre personnage

Ouvrez votre personnage dans l'éditeur de personnage. Dans l'onglet **Core Info**, ajoutez cette phrase à la section **Scénario** :

```text
At the end of each message, write a description of the scene using keywords enclosed in <stable_diffusion_prompt></stable_diffusion_prompt> tags
```

![La section Scénario de l'écran Create Character, contenant l'instruction de décrire la scène entre des balises stable_diffusion_prompt.](./character-scenario-instructions.jpg)

Vous pouvez changer ce que décrit le prompt. Pour obtenir des images de votre personnage plutôt que du décor, demandez aussi l'apparence du personnage, par exemple :

```text
At the end of each message, describe what you look like right now, your pose, your clothing and your surroundings, using comma-separated keywords enclosed in <stable_diffusion_prompt></stable_diffusion_prompt> tags
```

Les mots-clés séparés par des virgules conviennent aux modèles Stable Diffusion 1.5 et SDXL. Les modèles plus récents comme FLUX et Z-Image suivent mieux des phrases complètes, vous pouvez donc pour ceux-ci demander plutôt « a short description in plain sentences » (une courte description en phrases simples).

## Étape 6 : associer l'Agent à votre personnage

Dans Layla, les Agents sont associés à chaque personnage séparément :

1. Dans l'éditeur de personnage, allez dans l'onglet **Avancé**.
2. Appuyez sur **Agents** pour ouvrir **Sélectionner des agents**, et sélectionnez l'Agent de génération d'images.
3. Appuyez sur **Enregistrer**.

Le personnage Layla intégré utilise tous les Agents activés, donc pour Layla, l'interrupteur de la carte de l'Agent suffit.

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

La grammaire décide du format, pas du contenu. Ce qui se trouve dans la balise vient de l'instruction du _Scénario_ du personnage, c'est pourquoi les deux sont nécessaires.

Un effet secondaire de `fragment` est que la réponse elle-même ne peut pas contenir de sauts de ligne, chaque réponse tient donc en un seul paragraphe. [Personnaliser l'Agent](#personnaliser-lagent) propose une version de la grammaire qui autorise plusieurs paragraphes.

## Modèles de chat compatibles avec la grammaire

Layla n'applique les grammaires qu'aux modèles GGUF locaux, qui s'exécutent sur llama.cpp. Même dans ce cas, la grammaire est retirée d'une requête qui comporte des outils, ce qui arrive lorsque le personnage dispose aussi d'un Agent que le modèle peut appeler comme outil.

| Modèle de chat                                       | Grammaire appliquée | Ce qui se passe                                                               |
| ---------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------- |
| Modèle GGUF local                                    | Oui                 | Chaque réponse se termine par la balise.                                      |
| Modèle GGUF local, avec des Agents d'appel d'outils  | Non                 | Le modèle suit l'instruction du _Scénario_, et ajoute généralement la balise. |
| Layla Cloud, une API en ligne ou un modèle LiteRT-LM | Non                 | Le modèle suit l'instruction du _Scénario_, et ajoute généralement la balise. |

Sans la grammaire, la plupart des modèles performants ajoutent quand même la balise parce que l'instruction la demande, mais un petit modèle peut l'oublier de temps en temps. Lorsqu'une réponse ne contient pas de balise, Layla ne génère pas d'image pour ce message.

## Garder une génération d'images rapide

Layla décharge le modèle de chat pendant qu'il génère une image, afin de libérer de la mémoire pour le modèle d'images, et le recharge lorsque vous envoyez votre message suivant. Avec une image après chaque réponse, les deux se produisent à chaque tour, si bien que le temps entre deux messages correspond au temps de génération de l'image plus le temps de chargement de votre modèle de chat.

- **Utilisez le NPU.** Sur un téléphone équipé d'une puce Snapdragon prise en charge, les modèles d'images NPU prennent généralement quelques secondes par image, bien moins que le même modèle sur le CPU.
- **Utilisez un modèle de chat plus petit.** Un modèle GGUF plus petit se recharge plus vite après chaque image.
- **Utilisez moins d'étapes ou une taille plus petite.** Les paramètres de génération décrits dans [Activer la génération d'images par IA hors ligne dans Layla](/fr/how-to-enable-image-generation-in-layla/#paramètres-de-génération--invite-étapes-cfg-et-graine) expliquent ce compromis.
- **Utilisez Layla Cloud.** Un modèle d'images dans le cloud décharge votre téléphone de ce travail. Chaque image est décomptée de l'allocation mensuelle de votre forfait, qui s'épuise plus vite avec une image à chaque message.

## Personnaliser l'Agent

- **Autoriser plusieurs paragraphes.** Remplacez la grammaire par cette version. La réponse peut contenir des sauts de ligne, mais pas le caractère `<`, et le prompt d'image doit tenir sur une seule ligne :

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **Garder une apparence cohérente pour le personnage.** Un modèle de langage écrit chaque prompt à partir de zéro, si bien qu'un personnage peut avoir une apparence différente d'une image à l'autre. Décrivez les traits fixes du personnage dans l'instruction du _Scénario_, par exemple « always begin the prompt with: a woman in her late twenties, short red hair, green eyes, freckles » (commence toujours le prompt par : une femme approchant la trentaine, cheveux roux courts, yeux verts, taches de rousseur). Dans l'onglet **Avancé**, vous pouvez aussi activer **Générer des images à partir de l’image de profil de votre personnage**, qui part de la photo de profil pour chaque image, sur les modèles qui prennent en charge l'image vers image.
- **Fixer le style artistique.** Ajoutez un style à l'instruction, par exemple « watercolor illustration » (illustration à l'aquarelle) ou « 35mm film photograph, natural light » (photographie argentique 35 mm, lumière naturelle), pour que toutes les images soient assorties.
- **Garder l'instruction avec l'Agent.** Au lieu du _Scénario_ du personnage, vous pouvez placer l'instruction dans le **Prompt système** de l'Agent. Elle est alors ajoutée à chaque personnage auquel l'Agent est associé, vous ne l'écrivez donc qu'une seule fois.
- **Seulement certains messages.** Pour n'obtenir une image que lorsque vous en demandez une, remplacez le déclencheur `.` par une expression régulière qui correspond à des mots que vous utilisez, comme `/picture|photo|show me/i`. La grammaire ne s'applique alors qu'à ces messages. Retirez aussi l'instruction « At the end of each message », sinon le personnage ajoutera quand même la balise à chaque réponse.
- **Utiliser plutôt un Agent d'images dans le cloud.** Les Agents [NanoGPT](/fr/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/fr/how-to-use-the-openrouter-image-generation-agent/) et [Nano Banana](/fr/how-to-use-the-google-nano-banana-image-generation-agent/) lisent la même balise `<stable_diffusion_prompt>` et l'envoient à un service d'images en ligne. Associez l'un d'eux avec cet Agent, et définissez le modèle d'images sur **Pas de génération d’images**, pour ne pas recevoir deux images. Chaque image est alors payée sur le solde de ce service.

## Dépannage

### Le personnage répond mais aucune image n'apparaît

Vérifiez que le personnage dispose d'un modèle de génération d'images, ou qu'un modèle par défaut est défini dans les Paramètres d’inférence, et que le modèle est téléchargé dans Local Dream. Pour un modèle Layla Cloud, vérifiez que vous êtes connecté. Si la réponse ne contient aucune balise `<stable_diffusion_prompt>`, consultez la question suivante.

### La réponse ne contient pas de balise de prompt d'image

Soit l'Agent ne s'est pas exécuté, soit la grammaire n'a pas été appliquée. Vérifiez que l'interrupteur de l'Agent est activé et qu'il est sélectionné dans la liste **Agents** du personnage. Si vous discutez avec un modèle dans le cloud, un modèle LiteRT-LM ou un modèle local auquel sont associés des Agents d'appel d'outils, la grammaire n'est pas appliquée, la balise dépend donc uniquement de l'instruction. Rendez l'instruction plus visible, ou déplacez-la dans le **Prompt système** de l'Agent.

### Chaque réponse tient en un seul paragraphe

C'est l'effet de `fragment ::= [^\r\n]+`, qui n'autorise pas les sauts de ligne. Utilisez la grammaire à plusieurs paragraphes de [Personnaliser l'Agent](#personnaliser-lagent).

### Je reçois deux images pour chaque message

Un autre Agent qui réagit à `<stable_diffusion_prompt>`, comme l'Agent NanoGPT ou OpenRouter, est associé au personnage alors que la génération d'images propre à Layla est aussi activée. Gardez l'un des deux.

### L'attente de chaque réponse est longue

Layla recharge le modèle de chat après chaque image. Consultez [Garder une génération d'images rapide](#garder-une-génération-dimages-rapide).

## Questions fréquentes

### Comment faire envoyer une image à mon personnage IA avec chaque message ?

Donnez au personnage un modèle de génération d'images, ajoutez à son _Scénario_ une instruction qui demande une description de la scène entre des balises `<stable_diffusion_prompt>` à la fin de chaque message, et associez-lui cet Agent. L'Agent garantit que chaque réponse se termine par la balise, et Layla génère une image à partir de celle-ci.

### Le jeu de rôle IA avec génération d'images fonctionne-t-il hors ligne ?

Oui. Avec un modèle de chat GGUF local et un modèle d'images téléchargé dans Local Dream, les réponses comme les images sont générées sur votre téléphone, sans connexion Internet.

### Cela fonctionne-t-il avec Layla Cloud ou un modèle d'API en ligne ?

Oui, mais la grammaire n'est pas appliquée pour ces modèles, la balise dépend donc du fait que le modèle suive l'instruction du _Scénario_. La plupart des modèles performants le font.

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

L'Agent de génération d'images se résume à un déclencheur et une grammaire. L'instruction du _Scénario_ du personnage demande une description de la scène, la grammaire garantit que chaque réponse se termine par cette description dans une balise `<stable_diffusion_prompt>`, et la génération d'images de Layla la transforme en image. Avec un modèle de chat local et un modèle d'images sur l'appareil, vous obtenez un jeu de rôle IA avec une image de chaque scène, générée entièrement sur votre téléphone Android.

## Télécharger l'Agent

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Fichier de l&#x27;Agent</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Utilisez le bouton <em>Importer</em> de la mini-app Agents pour l'importer, puis associez-le à votre personnage.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Télécharger</a>
</div>
