---
title: "KI-Rollenspiel mit Bilderzeugung: ein Bild zu jeder Szene in Layla"
description: Dein KI-Charakter sendet nach jeder Nachricht ein Bild der Szene. Ein Layla-Agent ergänzt jede Antwort um einen Stable-Diffusion-Prompt, offline auf Android.
category: Image generation
order: 30
keywords:
  - KI-Rollenspiel mit Bilderzeugung
  - KI-Chat, der Bilder erzeugt
  - KI-Chat mit Bild nach jeder Nachricht
  - KI-Chatbot, der Bilder senden kann
  - automatische Bilderzeugung im Chat
  - Bilder vom KI-Begleiter
  - Bildgenerator für KI-Charaktere
  - Offline-KI-Rollenspiel mit Bildern
  - Offline-KI-Bilderzeugung auf Android
  - Stable-Diffusion-Prompt
  - stable_diffusion_prompt-Tag
  - SillyTavern Bildgenerierung Alternative
  - GBNF-Grammatik
  - llama.cpp-Grammatik
  - Tool Structure Output
  - Layla-Agent für Bilderzeugung
  - Layla-Agenten
lastUpdated: 2026-12-08
translationKey: creating-an-image-generation-agent
ai_translated: true
---

**Ein Agent zur Bilderzeugung sorgt dafür, dass dein KI-Charakter jede Antwort mit einem kurzen Stable-Diffusion-Prompt beendet, der die aktuelle Szene beschreibt, und Layla macht aus diesem Prompt ein Bild unter der Nachricht.** Diese Anleitung baut diesen Agenten in Layla, einer KI-Chat-App für Android, sodass ein Rollenspiel- oder Begleiter-Chat zu jedem Moment ein Bild liefert, während er passiert.

Der Agent zeichnet selbst nichts. Er sorgt dafür, dass jede Antwort mit einem Bild-Prompt in einem festen Format endet, und Laylas eigene Bilderzeugung erledigt den Rest. Mit einem lokalen Chatmodell und einem Bildmodell auf deinem Smartphone bleiben die gesamte Unterhaltung und jedes Bild auf deinem Gerät, ganz ohne Internetverbindung.

Der erste Teil dieses Artikels richtet den Agenten Schritt für Schritt ein. Der zweite Teil erklärt die Grammatik, die jede Antwort formt, mit welchen Chatmodellen sie funktioniert und wie die Bilderzeugung schnell genug für ein Bild in jeder Runde bleibt. Wenn du den Agenten nicht selbst bauen möchtest, lade die fertige Datei herunter und importiere sie.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent-Datei</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Die Datei enthält den System-Prompt, den Trigger und die Grammatik. Du brauchst trotzdem ein Bildgenerierungsmodell für deinen Charakter.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Herunterladen</a>
</div>

So sieht der Agent in einem Chat aus. Die Antwort des Charakters beschreibt einen Bergpfad, und das Bild darunter zeigt dieselbe Szene:

![Chat mit einem erzeugten Bild einer Berglandschaft mit Wasserfall.](./image-agent-in-action.jpg)

## Warum nach jeder Nachricht ein Bild erzeugen?

- **Die Geschichte bekommt Bilder.** Im KI-Rollenspiel führt jede Antwort die Szene an einen neuen Ort. Ein Bild zu jeder Szene lässt den Chat eher wie eine illustrierte Geschichte wirken als wie eine Textwand.
- **Das Bild folgt der Unterhaltung.** Der Charakter schreibt den Bild-Prompt aus dem, was gerade passiert ist, sodass das Bild zu der Antwort passt, zu der es gehört. Du musst nicht darum bitten und die Szene nicht selbst beschreiben.
- **Es kann vollständig offline laufen.** Kombiniere ein lokales Chatmodell mit einem Bildmodell auf dem Gerät, und keine Nachricht und kein Bild verlässt dein Smartphone. Für Bilder, die auf deinem Gerät erzeugt werden, fallen keine Kosten pro Bild an.
- **Es funktioniert mit jedem Bildmodell, das Layla unterstützt.** Der Agent erzeugt nur den Prompt, du kannst also jedes Stable-Diffusion-, SDXL-, FLUX- oder andere Modell aus [Offline-KI-Bildgenerierung in Layla aktivieren](/de/how-to-enable-image-generation-in-layla/) verwenden, oder ein Modell von Layla Cloud.
- **Der Agent ist klein.** Er hat einen System-Prompt, einen Trigger und ein Tool, ohne Code, den du pflegen musst.
- **Es funktioniert mit jedem Charakter.** Die Anweisung steckt im Agenten, es genügt also, den Agenten zuzuweisen. Du musst nicht die Beschreibung jedes einzelnen Charakters bearbeiten.

## So funktioniert der Agent zur Bilderzeugung

Bei jeder Nachricht arbeiten drei Teile zusammen:

```text
You send a message
  -> the Agent's trigger matches it
  -> the Structure Output tool sets a grammar for the character's reply
  -> the character replies, ending with a <stable_diffusion_prompt> tag
  -> Layla's image generation turns the tag into a picture
```

1. **Der System-Prompt des Agenten** fordert das Sprachmodell auf, jede Antwort mit einer Beschreibung der Szene in `<stable_diffusion_prompt></stable_diffusion_prompt>`-Tags zu beenden, und legt fest, was diese Beschreibung enthalten soll. Layla fügt ihn dem System-Prompt jedes Charakters hinzu, dem der Agent zugewiesen ist.
2. **Der Trigger des Agenten** läuft bei jeder Nachricht, die du sendest. Sein einziges Tool, _Structure Output_, hängt an die nächste Antwort des Charakters eine Grammatik an. Die Grammatik zwingt die Antwort in die Form, die der System-Prompt verlangt: ein Absatz Text, eine Leerzeile, dann der Tag. So ist der Tag immer vorhanden und immer korrekt aufgebaut.
3. **Laylas integrierte Bilderzeugung** prüft jede Antwort auf einen `<stable_diffusion_prompt>`-Tag. Findet sie einen, erzeugt sie das Bild mit dem Bildmodell des Charakters und hängt es an die Nachricht an.

System-Prompt und Grammatik ergänzen sich. Der System-Prompt erklärt die Aufgabe in Worten, die jedes Modell versteht. Die Grammatik erzwingt das Format, allerdings nur bei Modellen, die Grammatiken unterstützen, wie in [Mit welchen Chatmodellen die Grammatik funktioniert](#mit-welchen-chatmodellen-die-grammatik-funktioniert) erklärt.

## Was du brauchst

- Die Mini-App _Agenten_. Falls du noch nicht mit Agenten gearbeitet hast, lies zuerst [So aktivierst du Agenten, Funktionen und Tool-Aufrufe in Layla](/de/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Ein Bildgenerierungsmodell, entweder in der Mini-App Local Dream heruntergeladen oder von Layla Cloud.
- Einen Charakter, den du bearbeiten kannst. Du änderst nur sein Bildmodell und seine Agentenliste, nicht seine Beschreibung. [So erstellst du einen eigenen KI-Charakter in Layla](/de/how-do-i-create-custom-characters/) behandelt den Charakter-Editor.
- Idealerweise ein lokales GGUF-Chatmodell, damit die Grammatik erzwungen wird.

## Schritt 1: Ein Bildgenerierungsmodell auswählen

Layla erzeugt aus dem Tag nur dann ein Bild, wenn der Charakter ein Bildgenerierungsmodell hat.

1. Öffne den Charakter-Editor und wechsle zum Tab **Erweitert**.
2. Tippe unter **AUSGABE** auf **Bildgenerierung** und wähle in der Liste **Modell auswählen** ein Modell.
3. Tippe auf **Speichern**.

Ein Charakter ohne eigenes Bildmodell verwendet die Standardeinstellung aus **Einstellungen** → **Inferenz-Einstellungen** → **Bildgenerierung**. In beiden Fällen muss das Modell zuerst in Local Dream heruntergeladen sein, oder du musst für ein Cloud-Modell bei Layla Cloud angemeldet sein. [Bildgenerierung für einzelne Charaktere einstellen](/de/how-to-enable-image-generation-in-layla/#bildgenerierung-für-einzelne-charaktere-einstellen) erklärt jede Option auf diesem Bildschirm.

Wenn dein Smartphone einen unterstützten Snapdragon-Chip hat, wähle ein NPU-Modell. Ein Bild nach jeder Nachricht bedeutet ein Bild pro Runde, und NPU-Modelle sind meist deutlich schneller als die CPU. [Die Bilderzeugung schnell halten](#die-bilderzeugung-schnell-halten) erklärt, warum die Geschwindigkeit hier wichtiger ist als sonst.

## Schritt 2: Einen neuen Agenten erstellen

Öffne die Mini-App _Agenten_. Am schnellsten beginnst du einen neuen Agenten, indem du einen vorhandenen kopierst und seinen Inhalt ersetzt:

1. Wähle auf der Karte eines beliebigen Agenten **Mehr** und dann **Duplizieren**.
2. Wähle auf der Kopie **Bearbeiten**. Der Bildschirm _Agenten bearbeiten_ öffnet sich mit den Angaben des Agenten, seinen Triggern und seinem Tool-Ablauf.
3. Entferne die vorhandenen Trigger der Kopie jeweils mit dem Papierkorbsymbol und jedes ihrer Tools mit **Tool entfernen**, sodass du mit einem leeren Agenten beginnst.
4. Trage einen **Name** ein, etwa `Generate image for each scene`, und eine **Beschreibung** für dich selbst.

Wenn du die Bauschritte lieber überspringen möchtest, lade die Agent-Datei aus diesem Artikel herunter und nutze stattdessen die Schaltfläche **Importieren** oben in der Mini-App _Agenten_. Mach dann bei [Schritt 6](#schritt-6-den-agenten-mit-deinem-charakter-verknüpfen) weiter. Ein importierter Agent ist zunächst ausgeschaltet, schalte also den Schalter auf seiner Karte ein.

## Schritt 3: Den System-Prompt schreiben

Das Feld **System-Prompt** enthält die Anweisung, die den Charakter auffordert, den Bild-Prompt zu schreiben. Layla fügt sie am Ende des System-Prompts jedes Charakters hinzu, dem der Agent zugewiesen ist. Du schreibst sie also einmal, und sie funktioniert mit jedem Charakter. Füge Folgendes in das Feld ein:

```text
End every reply with an image prompt that describes the current scene. After your reply, leave a blank line and write one tag:

<stable_diffusion_prompt>image prompt</stable_diffusion_prompt>

Write the image prompt in English on one line, as comma-separated keywords, under 50 words. Describe only what can be seen at this moment: the characters in the scene, their appearance, pose, expression and clothing, the setting, the lighting, the camera framing and the art style. Write your reply itself as one paragraph, and write nothing after the closing tag.
```

Jeder Teil davon hat einen Grund:

- **Der Tag und die Leerzeile** beschreiben genau die Form, die die Grammatik aus [Schritt 5](#schritt-5-das-tool-structure-output-hinzufügen) erzwingt. Ein Modell, dem dasselbe Format genannt wird, das die Grammatik erwartet, schreibt es von sich aus, statt mitten im Satz hineingezwungen zu werden.
- **Englische, durch Kommas getrennte Schlüsselwörter** eignen sich für Stable-Diffusion-1.5- und SDXL-Modelle, die mit englischen Bildbeschreibungen trainiert wurden und am besten auf kurze Schlüsselwortlisten reagieren.
- **Eine Zeile, ein Absatz und nichts nach dem Tag** passen zur Grammatik, die innerhalb der Antwort und des Prompts keine Zeilenumbrüche erlaubt und die Antwort mit dem schließenden Tag beendet.
- **Unter 50 Wörtern** hält den Prompt innerhalb dessen, was das Bildmodell liest. Der Text-Encoder von Stable Diffusion 1.5 und SDXL liest höchstens 77 Tokens, also etwa 50 Schlüsselwörter mit ihren Kommas, und ignoriert den Rest unter Umständen.
- **Nur, was zu sehen ist** hält Gedanken, Geräusche und Dialoge aus dem Prompt heraus, da das Bildmodell sie nicht zeichnen kann.

Der System-Prompt ist auch bei Modellen wichtig, die die Grammatik ignorieren, wie unter [Mit welchen Chatmodellen die Grammatik funktioniert](#mit-welchen-chatmodellen-die-grammatik-funktioniert) beschrieben. Dort ist er das Einzige, was den Charakter dazu bringt, den Tag hinzuzufügen.

## Schritt 4: Den Trigger hinzufügen

Füge unter _Triggers_ einen Trigger hinzu und wähle in der Liste der Trigger-Typen **Regex**. Richte ihn so ein:

- **Regex**: ein einzelner Punkt.

  ```text
  .
  ```

- **Mit Agentenausgabe abgleichen**: Lass diese Option ausgeschaltet. Der Trigger prüft dann deine Nachrichten, sodass der Agent läuft, bevor der Charakter antwortet, und genau dann muss die Grammatik gesetzt sein.
- **Gruppe**: Bei nur einem Trigger spielt die Gruppe keine Rolle. Die Agent-Datei verwendet _OR_.

In einem regulären Ausdruck passt `.` auf ein beliebiges einzelnes Zeichen. Jede Nachricht, die mindestens ein Zeichen enthält, passt darauf, sodass der Agent bei jeder Nachricht läuft, die du sendest.

## Schritt 5: Das Tool Structure Output hinzufügen

Wähle unter _Tool-Ablauf_ **Tool hinzufügen** und dann **Structure Output**. Lass _Eingabemodus_ auf **Feste Eingaben** und füge Folgendes in das Feld `grammar` ein:

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

Gib es genau so ein, wie es dasteht, einschließlich der Backslashes. `\n` ist die Schreibweise der Grammatik für einen Zeilenumbruch und muss daher als zwei Zeichen stehen bleiben. [So formt die Grammatik jede Antwort](#so-formt-die-grammatik-jede-antwort) erklärt jeden Teil.

_Feste Eingaben_ bedeutet, dass die Grammatik genau so verwendet wird, wie sie dasteht. Der andere Modus, _KI entscheidet_, würde das Sprachmodell bitten, die Eingabe des Tools selbst zu schreiben, und das braucht dieser Agent nicht.

Wähle **Änderungen speichern**. Achte danach in der Agentenliste darauf, dass der Schalter auf der Karte des Agenten eingeschaltet ist.

## Schritt 6: Den Agenten mit deinem Charakter verknüpfen

Agenten werden in Layla jedem Charakter einzeln zugewiesen, und der System-Prompt erreicht nur die Charaktere, denen der Agent zugewiesen ist:

1. Wechsle im Charakter-Editor zum Tab **Erweitert**.
2. Tippe auf **Agenten**, um **Agenten auswählen** zu öffnen, und wähle den Agenten zur Bilderzeugung aus.
3. Tippe auf **Speichern**.

Der integrierte Charakter Layla nutzt jeden aktivierten Agenten, für Layla genügt also der Schalter auf der Karte des Agenten. Das bedeutet auch, dass Layla den System-Prompt erhält und nach jeder Antwort ein Bild schickt, solange der Agent eingeschaltet ist. Schalte ihn aus, wenn du ohne Bilder mit Layla chatten möchtest.

## Schritt 7: Chatten

Starte einen Chat mit dem Charakter und sende eine Nachricht. Die Antwort kommt wie gewohnt, und sobald sie fertig ist, erzeugt Layla das Bild und hängt es unter der Nachricht an. Jede weitere Nachricht, die du sendest, macht dasselbe.

## So formt die Grammatik jede Antwort

Eine Grammatik ist ein Satz von Regeln, der einschränkt, was ein Sprachmodell schreiben kann. Layla verwendet das [GBNF-Format](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) von llama.cpp. Solange eine Grammatik aktiv ist, kann das Modell nur Wörter wählen, mit denen seine Antwort nach den Regeln gültig bleibt, sodass die Antwort immer die Form hat, die die Grammatik beschreibt.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root` ist die gesamte Antwort. Sie muss aus einem `fragment` bestehen, dann einer Leerzeile und dem öffnenden Tag, dann einem weiteren `fragment` und dann dem schließenden Tag. Text in Anführungszeichen muss genau so erscheinen, wie er dasteht.
- `fragment` ist ein oder mehrere Zeichen, die keine Zeilenumbrüche sind. `[^\r\n]` bedeutet „jedes Zeichen außer einem Wagenrücklauf oder einem Zeilenvorschub“, und `+` bedeutet „ein- oder mehrmals“.
- Weil `root` mit dem schließenden Tag endet, endet dort auch die Antwort. Das Modell kann nach dem Bild-Prompt nichts mehr hinzufügen.

Das Ergebnis ist eine Antwort aus einem Absatz, gefolgt vom Tag, zum Beispiel:

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

Die Grammatik bestimmt das Format, nicht den Inhalt. Was in den Tag kommt, stammt aus dem System-Prompt des Agenten, und deshalb braucht es beides.

Eine Nebenwirkung von `fragment` ist, dass die Antwort selbst keine Zeilenumbrüche enthalten kann, sodass jede Antwort aus einem einzigen Absatz besteht. [Den Agenten anpassen](#den-agenten-anpassen) enthält eine Version der Grammatik, die mehrere Absätze erlaubt.

## Mit welchen Chatmodellen die Grammatik funktioniert

Layla erzwingt Grammatiken nur für lokale GGUF-Modelle, die mit llama.cpp laufen. Selbst dann wird die Grammatik aus einer Anfrage entfernt, die Tools enthält. Das passiert, wenn der Charakter zusätzlich einen Agenten hat, den das Modell als Tool aufrufen kann.

| Chatmodell                                             | Grammatik erzwungen | Was passiert                                                                 |
| ------------------------------------------------------ | ------------------- | ---------------------------------------------------------------------------- |
| Lokales GGUF-Modell                                    | Ja                  | Jede Antwort endet mit dem Tag.                                              |
| Lokales GGUF-Modell mit Tool-Calling-Agenten           | Nein                | Das Modell folgt dem System-Prompt des Agenten und fügt den Tag meist hinzu. |
| Layla Cloud, eine Online-API oder ein LiteRT-LM-Modell | Nein                | Das Modell folgt dem System-Prompt des Agenten und fügt den Tag meist hinzu. |

Ohne die Grammatik fügen die meisten leistungsfähigen Modelle den Tag trotzdem hinzu, weil der System-Prompt danach verlangt, aber ein kleines Modell vergisst ihn gelegentlich. Wenn eine Antwort keinen Tag enthält, erzeugt Layla für diese Nachricht kein Bild.

## Die Bilderzeugung schnell halten

Layla entlädt das Chatmodell, während es ein Bild erzeugt, um Speicher für das Bildmodell freizugeben, und lädt es wieder, wenn du deine nächste Nachricht sendest. Bei einem Bild nach jeder Antwort passiert beides in jeder Runde, die Zeit zwischen den Nachrichten ist also die Dauer der Bilderzeugung plus die Zeit, die das Laden deines Chatmodells braucht.

- **Nutze die NPU.** Auf einem Smartphone mit einem unterstützten Snapdragon-Chip brauchen NPU-Bildmodelle meist nur wenige Sekunden pro Bild, viel weniger als dasselbe Modell auf der CPU.
- **Nutze ein kleineres Chatmodell.** Ein kleineres GGUF-Modell lädt nach jedem Bild schneller.
- **Nutze weniger Schritte oder eine kleinere Größe.** Die Einstellungen zur Bilderzeugung in [Offline-KI-Bildgenerierung in Layla aktivieren](/de/how-to-enable-image-generation-in-layla/#generierung-einstellen-prompt-schritte-cfg-und-seed) erklären den Kompromiss.
- **Nutze Layla Cloud.** Ein Cloud-Bildmodell nimmt deinem Smartphone die Arbeit ab. Jedes Bild wird auf das monatliche Kontingent deines Tarifs angerechnet, das mit einem Bild zu jeder Nachricht schneller aufgebraucht ist.

## Den Agenten anpassen

- **Mehrere Absätze erlauben.** Ersetze die Grammatik durch diese Version und entferne „Write your reply itself as one paragraph“ aus dem System-Prompt. Die Antwort kann Zeilenumbrüche enthalten, aber nicht das Zeichen `<`, und der Bild-Prompt muss in einer Zeile bleiben:

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **Das Aussehen des Charakters einheitlich halten.** Ein Sprachmodell schreibt jeden Prompt neu, sodass ein Charakter von Bild zu Bild anders aussehen kann. Beschreibe die festen Merkmale des Charakters im **Szenario** des Charakters auf dem Tab **Core Info**, etwa „Always begin the image prompt with: a woman in her late twenties, short red hair, green eyes, freckles“ (beginne den Bild-Prompt immer mit: eine Frau Ende zwanzig, kurze rote Haare, grüne Augen, Sommersprossen). Der System-Prompt des Agenten gilt für jeden Charakter, Merkmale eines einzelnen Charakters gehören also in diesen Charakter, nicht in den Agenten. Im Tab **Erweitert** kannst du außerdem **Bilder auf Basis des Profilbilds deines Charakters generieren** einschalten. Dann geht jedes Bild vom Profilbild aus, bei Modellen, die Image-to-Image unterstützen.
- **Den Stil festlegen.** Ersetze im System-Prompt „and the art style“ durch einen festen Stil, zum Beispiel „and always end with: watercolor illustration, soft colors“ (und ende immer mit: Aquarellillustration, sanfte Farben), damit alle Bilder zusammenpassen. Wenn jeder Charakter seinen eigenen Stil haben soll, schreib den Stil stattdessen in das **Szenario** des Charakters.
- **Sätze für neuere Bildmodelle schreiben.** FLUX und Z-Image folgen ganzen Sätzen besser als Schlüsselwortlisten. Ersetze für sie „as comma-separated keywords, under 50 words“ durch „as two or three plain sentences“ (als zwei oder drei einfache Sätze).
- **Den Charakter statt der Umgebung zeigen.** Ersetze im System-Prompt den Satz, der mit „Describe only what can be seen“ beginnt, durch etwas wie „Describe what {{char}} looks like right now: pose, expression, clothing and surroundings.“ (Beschreibe, wie {{char}} gerade aussieht: Haltung, Gesichtsausdruck, Kleidung und Umgebung.) Layla ersetzt `{{char}}` durch den Namen des Charakters.
- **Nur bei manchen Nachrichten.** Wenn du nur dann ein Bild möchtest, wenn du darum bittest, ersetze den Trigger `.` durch einen regulären Ausdruck, der auf Wörter passt, die du verwendest, etwa `/picture|photo|show me/i`. Die Grammatik gilt dann nur für diese Nachrichten, der System-Prompt wird aber weiterhin mit jeder Nachricht gesendet. Ändere seinen ersten Satz in „When {{user}} asks for a picture, end your reply with an image prompt that describes the scene.“ (Wenn {{user}} um ein Bild bittet, beende deine Antwort mit einem Bild-Prompt, der die Szene beschreibt.), sonst fügt der Charakter den Tag weiterhin jeder Antwort hinzu.
- **Stattdessen einen Cloud-Bild-Agenten verwenden.** Die Agenten für [NanoGPT](/de/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/de/how-to-use-the-openrouter-image-generation-agent/) und [Nano Banana](/de/how-to-use-the-google-nano-banana-image-generation-agent/) lesen denselben `<stable_diffusion_prompt>`-Tag und senden ihn an einen Online-Bilddienst. Weise einen davon zusammen mit diesem Agenten zu und stelle das Bildmodell auf **Keine Bildgenerierung**, damit du nicht zwei Bilder bekommst. Jedes Bild wird dann vom Guthaben dieses Dienstes bezahlt.

## Fehlerbehebung

### Der Charakter antwortet, aber es erscheint kein Bild

Prüfe, ob der Charakter ein Bildgenerierungsmodell hat oder ob in den Inferenz-Einstellungen eines als Standard festgelegt ist und ob das Modell in Local Dream heruntergeladen ist. Prüfe bei einem Modell von Layla Cloud, ob du angemeldet bist. Wenn die Antwort überhaupt keinen `<stable_diffusion_prompt>`-Tag enthält, lies die nächste Frage.

### Die Antwort enthält keinen Bild-Prompt-Tag

Entweder ist der Agent nicht gelaufen, oder die Grammatik wurde nicht erzwungen. Prüfe, ob der Schalter des Agenten eingeschaltet ist und ob er in der Liste **Agenten** des Charakters ausgewählt ist. Wenn du mit einem Cloud-Modell, einem LiteRT-LM-Modell oder einem lokalen Modell mit zugewiesenen Tool-Calling-Agenten chattest, wird die Grammatik nicht angewendet, und der Tag hängt allein vom System-Prompt ab. Prüfe, ob das Feld **System-Prompt** des Agenten den Text aus [Schritt 3](#schritt-3-den-system-prompt-schreiben) enthält. Wenn du den Agenten nach einer früheren Version dieser Anleitung gebaut hast, ist das Feld leer, und die Anweisung steht stattdessen im **Szenario** des Charakters. Füge den System-Prompt in den Agenten ein, danach kannst du die alte Anweisung aus dem Charakter entfernen.

### Jede Antwort besteht aus einem Absatz

Das ist die Wirkung von `fragment ::= [^\r\n]+`, das keine Zeilenumbrüche erlaubt. Verwende die Grammatik für mehrere Absätze unter [Den Agenten anpassen](#den-agenten-anpassen).

### Ich bekomme zu jeder Nachricht zwei Bilder

Ein anderer Agent, der auf `<stable_diffusion_prompt>` reagiert, etwa der NanoGPT- oder der OpenRouter-Agent, ist dem Charakter zugewiesen, während auch Laylas eigene Bilderzeugung aktiviert ist. Behalte nur eines von beiden.

### Das Warten auf jede Antwort dauert lange

Layla lädt das Chatmodell nach jedem Bild neu. Siehe [Die Bilderzeugung schnell halten](#die-bilderzeugung-schnell-halten).

## Häufig gestellte Fragen

### Wie bringe ich meinen KI-Charakter dazu, zu jeder Nachricht ein Bild zu senden?

Gib dem Charakter ein Bildgenerierungsmodell und weise ihm diesen Agenten zu. Der System-Prompt des Agenten fordert den Charakter auf, jede Antwort mit einer Beschreibung der Szene in `<stable_diffusion_prompt>`-Tags zu beenden, seine Grammatik sorgt dafür, dass der Tag vorhanden ist, und Layla erzeugt daraus ein Bild.

### Funktioniert KI-Rollenspiel mit Bilderzeugung offline?

Ja. Mit einem lokalen GGUF-Chatmodell und einem in Local Dream heruntergeladenen Bildmodell werden sowohl die Antworten als auch die Bilder ohne Internetverbindung auf deinem Smartphone erzeugt.

### Funktioniert es mit Layla Cloud oder einem Online-API-Modell?

Ja, aber für diese Modelle wird die Grammatik nicht erzwungen, der Tag hängt also davon ab, ob das Modell dem System-Prompt des Agenten folgt. Die meisten leistungsfähigen Modelle tun das.

### Kostet es etwas?

Bilder, die auf deinem Smartphone erzeugt werden, kosten nichts pro Bild. Bildmodelle von Layla Cloud werden auf das monatliche Kontingent deines Tarifs angerechnet, und jede Nachricht verbraucht ein Bild.

### Kann ich nur alle paar Nachrichten ein Bild bekommen?

Nicht nach Anzahl. Du kannst den Trigger so ändern, dass der Agent nur läuft, wenn deine Nachricht bestimmte Wörter enthält, wie in [Den Agenten anpassen](#den-agenten-anpassen) beschrieben. Die Option **Zufällig Bilder senden** eines Charakters ist eine weitere Möglichkeit, ohne diesen Agenten gelegentlich Bilder zu bekommen.

### Ist das wie die Bilderzeugung in SillyTavern?

Es erfüllt eine ähnliche Aufgabe. Die Erweiterung Image Generation von SillyTavern bittet das Sprachmodell um einen Bild-Prompt und sendet ihn an ein Bild-Backend. In Layla schreibt der Charakter den Prompt als Teil seiner Antwort, und das Bild wird auf deinem Smartphone oder mit Layla Cloud erzeugt, ohne dass du einen eigenen Server betreiben musst.

### Welches Bildmodell sollte ich verwenden?

Für ein Bild zu jeder Nachricht zählt vor allem die Geschwindigkeit. Wenn dein Smartphone eine unterstützte Snapdragon-NPU hat, verwende ein NPU-Modell. Andernfalls ist ein SD-1.5-Modell der kleinste Download und läuft auf den meisten aktuellen Smartphones. [Unterstützte Bildmodelle](/de/how-to-enable-image-generation-in-layla/#unterstützte-bildmodelle-stable-diffusion-sdxl-flux-z-image-und-mehr) vergleicht sie.

### Kann ich die Grammatik für andere Formate verwenden?

Ja. _Structure Output_ akzeptiert jede GBNF-Grammatik, mit derselben Methode lassen sich also auch andere Formate erzwingen, etwa das Format aus Handlung und Dialog in [So erstellst du einen Rollenspiel-Agenten](/de/how-to-create-a-roleplay-agent/).

## Fazit

Der Agent zur Bilderzeugung besteht aus einem System-Prompt, einem Trigger und einer Grammatik. Der System-Prompt verlangt von jedem zugewiesenen Charakter eine Beschreibung der Szene, die Grammatik sorgt dafür, dass jede Antwort damit in einem `<stable_diffusion_prompt>`-Tag endet, und Laylas Bilderzeugung macht daraus ein Bild. Mit einem lokalen Chatmodell und einem Bildmodell auf dem Gerät bekommst du so KI-Rollenspiel mit einem Bild zu jeder Szene, vollständig auf deinem Android-Smartphone erzeugt.

## Den Agenten herunterladen

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">Agent-Datei</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Importiere die Datei mit der Schaltfläche <em>Importieren</em> in der Mini-App Agenten und weise sie dann deinem Charakter zu.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Herunterladen</a>
</div>
