---
title: "Gioco di ruolo IA con generazione di immagini: un'immagine di ogni scena in Layla"
description: Il personaggio IA invia un'immagine della scena dopo ogni messaggio. Un Agente Layla aggiunge un prompt Stable Diffusion a ogni risposta, offline su Android.
category: Image generation
order: 30
keywords:
  - gioco di ruolo IA con generazione di immagini
  - chat IA che genera immagini
  - chat IA con un'immagine dopo ogni messaggio
  - chatbot IA che invia immagini
  - generazione automatica di immagini in chat
  - immagini del compagno IA
  - generatore di immagini di personaggi IA
  - gioco di ruolo IA offline con immagini
  - generazione di immagini IA offline su Android
  - prompt Stable Diffusion
  - tag stable_diffusion_prompt
  - alternativa a SillyTavern per la generazione di immagini
  - grammatica GBNF
  - grammatica llama.cpp
  - strumento Structure Output
  - Agente Layla per la generazione di immagini
  - Agenti Layla
lastUpdated: 2026-12-08
translationKey: creating-an-image-generation-agent
ai_translated: true
---

**Un Agente per la generazione di immagini fa terminare ogni risposta del tuo personaggio IA con un breve prompt Stable Diffusion che descrive la scena corrente, e Layla trasforma quel prompt in un'immagine sotto il messaggio.** Questa guida costruisce quell'Agente in Layla, un'app di chat IA per Android, così una chat di gioco di ruolo o con un compagno IA è accompagnata da un'immagine di ogni momento, man mano che accade.

L'Agente non disegna nulla da sé. Si assicura che ogni risposta termini con un prompt dell'immagine in un formato fisso, e la generazione di immagini di Layla fa il resto. Con un modello di chat locale e un modello di immagini sul telefono, l'intera conversazione e ogni immagine restano sul tuo dispositivo, senza connessione a Internet.

La prima parte di questo articolo configura l'Agente passo dopo passo. La seconda spiega la grammatica che dà forma a ogni risposta, con quali modelli di chat funziona e come mantenere la generazione di immagini abbastanza veloce da avere un'immagine a ogni turno. Se preferisci non costruire tu l'Agente, scarica il file finito e importalo.

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">File dell&#x27;Agente</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Il file include il prompt di sistema, l'attivatore e la grammatica. Ti servirà comunque un modello di generazione di immagini per il tuo personaggio.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Scarica</a>
</div>

Ecco l'Agente in una chat. La risposta del personaggio descrive un sentiero di montagna, e l'immagine sotto mostra la stessa scena:

![Chat con un'immagine generata di una scena montana con una cascata.](./image-agent-in-action.jpg)

## Perché generare un'immagine dopo ogni messaggio?

- **La storia ha le sue immagini.** Nel gioco di ruolo IA, ogni risposta porta la scena in un posto nuovo. Un'immagine di ogni scena fa sì che la chat si legga più come una storia illustrata che come un muro di testo.
- **L'immagine segue la conversazione.** Il personaggio scrive il prompt dell'immagine a partire da ciò che è appena successo, quindi l'immagine corrisponde alla risposta a cui appartiene. Non devi chiederla né descrivere tu la scena.
- **Può funzionare completamente offline.** Abbina un modello di chat locale a un modello di immagini sul dispositivo, e nessun messaggio né immagine lascia il tuo telefono. Le immagini generate sul tuo dispositivo non hanno alcun costo per immagine.
- **Funziona con qualsiasi modello di immagini supportato da Layla.** L'Agente produce solo il prompt, quindi puoi usare qualsiasi modello Stable Diffusion, SDXL, FLUX o altro tra quelli di [Attivare la generazione di immagini IA offline in Layla](/it/how-to-enable-image-generation-in-layla/), oppure un modello Layla Cloud.
- **È piccolo.** L'Agente ha un prompt di sistema, un attivatore e uno strumento, senza codice da mantenere.
- **Funziona con qualsiasi personaggio.** L'istruzione si trova nell'Agente, quindi basta collegare l'Agente. Non devi modificare la descrizione di ogni personaggio.

## Come funziona l'Agente per la generazione di immagini

A ogni messaggio collaborano tre elementi:

```text
Invii un messaggio
  -> l'attivatore dell'Agente lo riconosce
  -> lo strumento Structure Output imposta una grammatica per la risposta del personaggio
  -> il personaggio risponde, terminando con un tag <stable_diffusion_prompt>
  -> la generazione di immagini di Layla trasforma il tag in un'immagine
```

1. **Il prompt di sistema dell'Agente** dice al modello linguistico di terminare ogni risposta con una descrizione della scena tra i tag `<stable_diffusion_prompt></stable_diffusion_prompt>`, e che cosa deve contenere quella descrizione. Layla lo aggiunge al prompt di sistema di ogni personaggio a cui l'Agente è collegato.
2. **L'attivatore dell'Agente** viene eseguito a ogni messaggio che invii. Il suo unico strumento, _Structure Output_, associa una grammatica alla risposta successiva del personaggio. La grammatica costringe la risposta nella forma richiesta dal prompt di sistema: un paragrafo di testo, una riga vuota, poi il tag. In questo modo il tag è sempre presente e sempre ben formato.
3. **La generazione di immagini integrata di Layla** controlla ogni risposta alla ricerca di un tag `<stable_diffusion_prompt>`. Quando ne trova uno, genera l'immagine con il modello di immagini del personaggio e la allega al messaggio.

Il prompt di sistema e la grammatica si sostengono a vicenda. Il prompt di sistema spiega il compito a parole, cosa che ogni modello capisce. La grammatica impone il formato, ma solo sui modelli che supportano le grammatiche, come spiegato in [Con quali modelli di chat funziona la grammatica](#con-quali-modelli-di-chat-funziona-la-grammatica).

## Cosa ti serve

- La mini-app _Agenti_. Se non hai mai usato gli Agenti, leggi prima [Come attivare Agenti, funzioni e chiamate agli strumenti in Layla](/it/how-to-enable-agents-functions-and-tool-calling-in-layla/).
- Un modello di generazione di immagini, scaricato nella mini-app Local Dream oppure da Layla Cloud.
- Un personaggio che puoi modificare. Cambi solo il suo modello di immagini e il suo elenco di Agenti, non la sua descrizione. [Come creare un personaggio IA personalizzato in Layla](/it/how-do-i-create-custom-characters/) spiega l'editor dei personaggi.
- Idealmente, un modello di chat GGUF locale, così la grammatica viene applicata.

## Passaggio 1: scegliere un modello di generazione di immagini

Layla genera un'immagine dal tag solo se il personaggio ha un modello di generazione di immagini.

1. Apri l'editor dei personaggi e vai alla scheda **Advanced**.
2. Sotto **OUTPUT**, tocca **Image generation** e scegli un modello dall'elenco **Select Model**.
3. Tocca **Save**.

Un personaggio senza un proprio modello di immagini usa quello predefinito in **Settings** → **Inference Settings** → **Image Generation**. In entrambi i casi, il modello deve prima essere scaricato in Local Dream, oppure devi aver effettuato l'accesso a Layla Cloud per un modello nel cloud. [Configurare le immagini per ciascun personaggio](/it/how-to-enable-image-generation-in-layla/#configurare-le-immagini-per-ciascun-personaggio) spiega ogni opzione di quella schermata.

Se il tuo telefono ha un chip Snapdragon supportato, scegli un modello NPU. Un'immagine dopo ogni messaggio significa un'immagine per turno, e i modelli NPU sono di solito molto più veloci della CPU. [Mantenere veloce la generazione di immagini](#mantenere-veloce-la-generazione-di-immagini) spiega perché qui la velocità conta più del solito.

## Passaggio 2: creare un nuovo Agente

Apri la mini-app _Agenti_. Il modo più rapido per iniziare un nuovo Agente è copiarne uno esistente e sostituirne il contenuto:

1. Sulla scheda di un Agente qualsiasi, seleziona **More**, poi **Duplicate**.
2. Sulla copia, seleziona **Edit**. Si apre la schermata _Edit Agent_ con i dettagli dell'Agente, i suoi attivatori e il suo flusso di strumenti.
3. Rimuovi gli attivatori esistenti della copia con l'icona del cestino su ciascuno, e rimuovi ciascuno dei suoi strumenti con **Remove tool**, così parti da un Agente vuoto.
4. Compila il campo **Name**, ad esempio `Generate image for each scene`, e una **Description** per tuo riferimento.

Se preferisci saltare i passaggi di costruzione, scarica il file dell'Agente da questo articolo e usa invece il pulsante **Import** in alto nella mini-app _Agenti_. Poi prosegui dal [Passaggio 6](#passaggio-6-collegare-lagente-al-personaggio). Un Agente importato parte disattivato, quindi attiva l'interruttore sulla sua scheda.

## Passaggio 3: scrivere il prompt di sistema

Il campo **System Prompt** contiene l'istruzione che dice al personaggio di scrivere il prompt dell'immagine. Layla la aggiunge alla fine del prompt di sistema di ogni personaggio a cui l'Agente è collegato, quindi la scrivi una volta sola e funziona con qualsiasi personaggio. Incolla questo testo nel campo:

```text
End every reply with an image prompt that describes the current scene. After your reply, leave a blank line and write one tag:

<stable_diffusion_prompt>image prompt</stable_diffusion_prompt>

Write the image prompt in English on one line, as comma-separated keywords, under 50 words. Describe only what can be seen at this moment: the characters in the scene, their appearance, pose, expression and clothing, the setting, the lighting, the camera framing and the art style. Write your reply itself as one paragraph, and write nothing after the closing tag.
```

Ogni parte ha un motivo:

- **Il tag e la riga vuota** descrivono esattamente la forma che la grammatica del [Passaggio 5](#passaggio-5-aggiungere-lo-strumento-structure-output) impone. Un modello a cui viene indicato lo stesso formato che la grammatica si aspetta lo scrive in modo naturale, invece di esservi costretto a metà frase.
- **Parole chiave in inglese separate da virgole** sono adatte ai modelli Stable Diffusion 1.5 e SDXL, che sono stati addestrati su didascalie in inglese e rispondono meglio a brevi elenchi di parole chiave.
- **Una sola riga, un solo paragrafo e niente dopo il tag** corrispondono alla grammatica, che non consente interruzioni di riga nella risposta né nel prompt, e termina la risposta al tag di chiusura.
- **Meno di 50 parole** mantiene il prompt entro ciò che il modello di immagini legge. Il codificatore di testo di Stable Diffusion 1.5 e SDXL legge al massimo 77 token, cioè circa 50 parole chiave con le loro virgole, e può ignorare il resto.
- **Solo ciò che si può vedere** tiene fuori dal prompt pensieri, suoni e dialoghi, perché il modello di immagini non può disegnarli.

Il prompt di sistema conta anche sui modelli che ignorano la grammatica, descritti in [Con quali modelli di chat funziona la grammatica](#con-quali-modelli-di-chat-funziona-la-grammatica). Lì è l'unica cosa che fa aggiungere il tag al personaggio.

## Passaggio 4: aggiungere l'attivatore

Sotto _Triggers_, aggiungi un attivatore e scegli **Regex** dall'elenco dei tipi di attivatore. Configuralo così:

- **Regex**: un solo punto.

  ```text
  .
  ```

- **Match on agent output**: lascia questa opzione disattivata. L'attivatore controlla così i tuoi messaggi, quindi l'Agente viene eseguito prima che il personaggio risponda, cioè quando la grammatica deve essere già in vigore.
- **Group**: con un solo attivatore, il gruppo non fa differenza. Il file dell'Agente usa _OR_.

In un'espressione regolare, `.` corrisponde a un qualsiasi carattere singolo. Ogni messaggio che contiene almeno un carattere vi corrisponde, quindi l'Agente viene eseguito a ogni messaggio che invii.

## Passaggio 5: aggiungere lo strumento Structure Output

Sotto _Tools flow_, seleziona **Add tool** e scegli **Structure Output**. Lascia _Input mode_ su **Fixed inputs** e incolla questo testo nel campo `grammar`:

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

Scrivilo esattamente come mostrato, comprese le barre inverse. `\n` è il modo in cui la grammatica scrive un'interruzione di riga, quindi deve restare di due caratteri. [Come la grammatica dà forma a ogni risposta](#come-la-grammatica-dà-forma-a-ogni-risposta) spiega ogni parte.

_Fixed inputs_ significa che la grammatica viene usata esattamente come è scritta. L'altra modalità, _AI decides_, chiederebbe al modello linguistico di scrivere da sé l'input dello strumento, il che non serve a questo Agente.

Seleziona **Save changes**. Tornato all'elenco degli Agenti, assicurati che l'interruttore sulla scheda dell'Agente sia attivo.

## Passaggio 6: collegare l'Agente al personaggio

In Layla gli Agenti vengono collegati a ciascun personaggio separatamente, e il prompt di sistema raggiunge solo i personaggi a cui l'Agente è collegato:

1. Nell'editor dei personaggi, vai alla scheda **Advanced**.
2. Tocca **Agents** per aprire **Select Agents** e seleziona l'Agente per la generazione di immagini.
3. Tocca **Save**.

Il personaggio Layla integrato usa tutti gli Agenti attivi, quindi per Layla basta l'interruttore sulla scheda dell'Agente. Questo significa anche che Layla riceve il prompt di sistema e un'immagine dopo ogni risposta finché l'Agente è attivo. Disattivalo quando vuoi chattare con Layla senza immagini.

## Passaggio 7: chattare

Avvia una chat con il personaggio e invia un messaggio. La risposta arriva come al solito e, una volta terminata, Layla genera l'immagine e la allega sotto il messaggio. Ogni messaggio che invii in seguito fa lo stesso.

## Come la grammatica dà forma a ogni risposta

Una grammatica è un insieme di regole che limita ciò che un modello linguistico può scrivere. Layla usa il [formato GBNF](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) di llama.cpp. Mentre una grammatica è attiva, il modello può scegliere solo parole che mantengono la risposta valida secondo le regole, quindi la risposta ha sempre la forma descritta dalla grammatica.

```text
root ::= fragment "\n\n<stable_diffusion_prompt>" fragment "</stable_diffusion_prompt>"

fragment ::= [^\r\n]+
```

- `root` è l'intera risposta. Deve essere un `fragment`, poi una riga vuota e il tag di apertura, poi un altro `fragment`, poi il tag di chiusura. Il testo tra virgolette deve comparire esattamente come è scritto.
- `fragment` è uno o più caratteri che non sono interruzioni di riga. `[^\r\n]` significa "qualsiasi carattere tranne un ritorno a capo o un avanzamento di riga", e `+` significa "uno o più".
- Poiché `root` termina con il tag di chiusura, anche la risposta termina lì. Il modello non può aggiungere nulla dopo il prompt dell'immagine.

Il risultato è una risposta di un paragrafo seguita dal tag, ad esempio:

```text
The trail climbs past a waterfall, and the mist cools your face as we stop to look back at the valley.

<stable_diffusion_prompt>mountain trail, waterfall, mist, green valley, morning light, two hikers, wide shot</stable_diffusion_prompt>
```

La grammatica decide il formato, non il contenuto. Ciò che va all'interno del tag viene dal prompt di sistema dell'Agente, ed è per questo che servono entrambi.

Un effetto collaterale di `fragment` è che la risposta stessa non può contenere interruzioni di riga, quindi ogni risposta è un unico paragrafo. [Personalizzare l'Agente](#personalizzare-lagente) contiene una versione della grammatica che consente più paragrafi.

## Con quali modelli di chat funziona la grammatica

Layla applica le grammatiche solo ai modelli GGUF locali, che vengono eseguiti su llama.cpp. Anche in quel caso, la grammatica viene rimossa da una richiesta che contiene strumenti, cosa che succede quando il personaggio ha anche un Agente che il modello può chiamare come strumento.

| Modello di chat                                         | Grammatica applicata | Cosa succede                                                                   |
| ------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------ |
| Modello GGUF locale                                     | Sì                   | Ogni risposta termina con il tag.                                              |
| Modello GGUF locale, con Agenti a chiamata di strumenti | No                   | Il modello segue il prompt di sistema dell'Agente e di solito aggiunge il tag. |
| Layla Cloud, un'API online o un modello LiteRT-LM       | No                   | Il modello segue il prompt di sistema dell'Agente e di solito aggiunge il tag. |

Senza la grammatica, la maggior parte dei modelli capaci aggiunge comunque il tag perché il prompt di sistema lo chiede, ma un modello piccolo potrebbe dimenticarlo di tanto in tanto. Quando una risposta non contiene il tag, Layla non genera alcuna immagine per quel messaggio.

## Mantenere veloce la generazione di immagini

Layla scarica dalla memoria il modello di chat mentre genera un'immagine, per liberare memoria per il modello di immagini, e lo ricarica quando invii il messaggio successivo. Con un'immagine dopo ogni risposta, entrambe le cose avvengono a ogni turno, quindi il tempo tra un messaggio e l'altro è il tempo di generazione dell'immagine più il tempo necessario per caricare il tuo modello di chat.

- **Usa la NPU.** Su un telefono con un chip Snapdragon supportato, i modelli di immagini NPU richiedono di solito pochi secondi per immagine, molto meno dello stesso modello sulla CPU.
- **Usa un modello di chat più piccolo.** Un modello GGUF più piccolo si carica più velocemente dopo ogni immagine.
- **Usa meno passaggi o una dimensione più piccola.** Le impostazioni di generazione delle immagini in [Attivare la generazione di immagini IA offline in Layla](/it/how-to-enable-image-generation-in-layla/#impostare-prompt-passaggi-cfg-e-seed) spiegano il compromesso.
- **Usa Layla Cloud.** Un modello di immagini nel cloud toglie il lavoro al tuo telefono. Ogni immagine viene conteggiata nella quota mensile del tuo piano, che si esaurisce più in fretta con un'immagine a ogni messaggio.

## Personalizzare l'Agente

- **Consentire più paragrafi.** Sostituisci la grammatica con questa versione e rimuovi "Write your reply itself as one paragraph" dal prompt di sistema. La risposta può contenere interruzioni di riga, ma non il carattere `<`, e il prompt dell'immagine deve restare su una sola riga:

  ```text
  root ::= reply "\n\n<stable_diffusion_prompt>" prompt "</stable_diffusion_prompt>"

  reply ::= [^<]+

  prompt ::= [^<\r\n]+
  ```

- **Mantenere coerente l'aspetto del personaggio.** Un modello linguistico scrive ogni prompt da zero, quindi un personaggio può apparire diverso da un'immagine all'altra. Descrivi le caratteristiche fisse del personaggio nello **Scenario** del personaggio, nella scheda **Core Info**, ad esempio "Always begin the image prompt with: a woman in her late twenties, short red hair, green eyes, freckles" (inizia sempre il prompt dell'immagine con: una donna di quasi trent'anni, capelli rossi corti, occhi verdi, lentiggini). Il prompt di sistema dell'Agente vale per ogni personaggio, quindi le caratteristiche che appartengono a un solo personaggio vanno in quel personaggio, non nell'Agente. Nella scheda **Advanced** puoi anche attivare **Generate Images based on your character's profile image**, che fa partire ogni immagine dalla foto profilo, sui modelli che supportano la generazione da immagine a immagine.
- **Fissare lo stile artistico.** Nel prompt di sistema, sostituisci "and the art style" con uno stile fisso, ad esempio "and always end with: watercolor illustration, soft colors" (e termina sempre con: illustrazione ad acquerello, colori tenui), così ogni immagine è coerente con le altre. Per dare a ogni personaggio il proprio stile, metti invece lo stile nello **Scenario** del personaggio.
- **Scrivere frasi per i modelli di immagini più recenti.** FLUX e Z-Image seguono le frasi complete meglio degli elenchi di parole chiave. Per questi modelli, sostituisci "as comma-separated keywords, under 50 words" con "as two or three plain sentences" (in due o tre frasi semplici).
- **Concentrarsi sul personaggio invece che sul paesaggio.** Nel prompt di sistema, sostituisci la frase che inizia con "Describe only what can be seen" con qualcosa come "Describe what {{char}} looks like right now: pose, expression, clothing and surroundings." (descrivi l'aspetto attuale di {{char}}: posa, espressione, abbigliamento e ambiente circostante). Layla sostituisce `{{char}}` con il nome del personaggio.
- **Solo alcuni messaggi.** Per ottenere un'immagine solo quando la chiedi, sostituisci l'attivatore `.` con un'espressione regolare che corrisponda a parole che usi, ad esempio `/picture|photo|show me/i`. La grammatica si applica allora solo a quei messaggi, ma il prompt di sistema viene comunque inviato con ogni messaggio. Cambia la sua prima frase in "When {{user}} asks for a picture, end your reply with an image prompt that describes the scene." (quando {{user}} chiede un'immagine, termina la risposta con un prompt dell'immagine che descrive la scena), altrimenti il personaggio continuerà ad aggiungere il tag a ogni risposta.
- **Usare invece un Agente di immagini nel cloud.** Gli Agenti [NanoGPT](/it/how-to-create-a-nanogpt-image-generation-agent-in-layla/), [OpenRouter](/it/how-to-use-the-openrouter-image-generation-agent/) e [Nano Banana](/it/how-to-use-the-google-nano-banana-image-generation-agent/) leggono lo stesso tag `<stable_diffusion_prompt>` e lo inviano a un servizio di immagini online. Collegane uno insieme a questo Agente e imposta il modello di immagini su **No Image Generation**, così non ricevi due immagini. Ogni immagine viene allora pagata con il saldo di quel servizio.

## Risoluzione dei problemi

### Il personaggio risponde ma non compare nessuna immagine

Controlla che il personaggio abbia un modello di generazione di immagini, oppure che sia impostato un modello predefinito in Inference Settings, e che il modello sia scaricato in Local Dream. Per un modello Layla Cloud, controlla di aver effettuato l'accesso. Se la risposta non contiene affatto un tag `<stable_diffusion_prompt>`, vedi la domanda successiva.

### La risposta non contiene il tag del prompt dell'immagine

O l'Agente non è stato eseguito, o la grammatica non è stata applicata. Controlla che l'interruttore dell'Agente sia attivo e che l'Agente sia selezionato nell'elenco **Agents** del personaggio. Se chatti con un modello nel cloud, un modello LiteRT-LM o un modello locale con Agenti a chiamata di strumenti collegati, la grammatica non viene applicata, quindi il tag dipende solo dal prompt di sistema. Controlla che il campo **System Prompt** dell'Agente contenga il testo del [Passaggio 3](#passaggio-3-scrivere-il-prompt-di-sistema). Se hai costruito l'Agente seguendo una versione precedente di questa guida, il campo è vuoto e l'istruzione si trova invece nello **Scenario** del personaggio. Incolla il prompt di sistema nell'Agente, dopodiché puoi rimuovere la vecchia istruzione dal personaggio.

### Ogni risposta è di un solo paragrafo

È l'effetto di `fragment ::= [^\r\n]+`, che non consente interruzioni di riga. Usa la grammatica a più paragrafi in [Personalizzare l'Agente](#personalizzare-lagente).

### Ricevo due immagini per ogni messaggio

Un altro Agente che reagisce a `<stable_diffusion_prompt>`, come l'Agente NanoGPT o OpenRouter, è collegato al personaggio mentre anche la generazione di immagini di Layla è attiva. Tieni solo uno dei due.

### L'attesa per ogni risposta è lunga

Layla ricarica il modello di chat dopo ogni immagine. Vedi [Mantenere veloce la generazione di immagini](#mantenere-veloce-la-generazione-di-immagini).

## Domande frequenti

### Come faccio in modo che il mio personaggio IA invii un'immagine con ogni messaggio?

Assegna al personaggio un modello di generazione di immagini e collega questo Agente. Il prompt di sistema dell'Agente chiede al personaggio di terminare ogni risposta con una descrizione della scena tra i tag `<stable_diffusion_prompt>`, la sua grammatica si assicura che il tag ci sia, e Layla ne genera un'immagine.

### Il gioco di ruolo IA con generazione di immagini funziona offline?

Sì. Con un modello di chat GGUF locale e un modello di immagini scaricato in Local Dream, sia le risposte sia le immagini vengono generate sul tuo telefono senza connessione a Internet.

### Funziona con Layla Cloud o con un modello tramite API online?

Sì, ma per quei modelli la grammatica non viene applicata, quindi il tag dipende dal fatto che il modello segua il prompt di sistema dell'Agente. La maggior parte dei modelli capaci lo fa.

### Ha un costo?

Le immagini generate sul tuo telefono non hanno alcun costo per immagine. I modelli di immagini Layla Cloud vengono conteggiati nella quota mensile del tuo piano, e ogni messaggio usa un'immagine.

### Posso ottenere un'immagine solo ogni tot messaggi?

Non in base al numero di messaggi. Puoi cambiare l'attivatore in modo che l'Agente venga eseguito solo quando il tuo messaggio contiene determinate parole, come descritto in [Personalizzare l'Agente](#personalizzare-lagente). L'opzione **Send images randomly** di un personaggio è un altro modo per ottenere immagini occasionali senza questo Agente.

### È come la generazione di immagini di SillyTavern?

Svolge un compito simile. L'estensione Image Generation di SillyTavern chiede al modello linguistico un prompt dell'immagine e lo invia a un backend di immagini. In Layla, il personaggio scrive il prompt come parte della sua risposta, e l'immagine viene generata sul tuo telefono o con Layla Cloud, senza un server separato da gestire.

### Quale modello di immagini dovrei usare?

Per un'immagine a ogni messaggio, la velocità conta più di tutto. Se il tuo telefono ha una NPU Snapdragon supportata, usa un modello NPU. Altrimenti, un modello SD 1.5 è il download più piccolo e funziona sulla maggior parte dei telefoni recenti. [Modelli supportati](/it/how-to-enable-image-generation-in-layla/#modelli-supportati-stable-diffusion-sdxl-flux-z-image-e-altri) li mette a confronto.

### Posso usare la grammatica per altri formati?

Sì. _Structure Output_ accetta qualsiasi grammatica GBNF, quindi lo stesso metodo può imporre altri formati, come il formato con azioni e dialoghi di [Come creare un Agente di gioco di ruolo](/it/how-to-create-a-roleplay-agent/).

## Conclusione

L'Agente per la generazione di immagini è un prompt di sistema, un attivatore e una grammatica. Il prompt di sistema chiede a ogni personaggio collegato una descrizione della scena, la grammatica si assicura che ogni risposta termini con quella descrizione in un tag `<stable_diffusion_prompt>`, e la generazione di immagini di Layla la trasforma in un'immagine. Con un modello di chat locale e un modello di immagini sul dispositivo, ottieni un gioco di ruolo IA con un'immagine di ogni scena, generato interamente sul tuo telefono Android.

## Scarica l'Agente

<div class="file-download">
  <div class="file-download-info">
    <span class="file-download-label">File dell&#x27;Agente</span>
    <span class="file-download-name">generate-image-agent.json</span>
    <span class="file-download-hint">Usa il pulsante <em>Import</em> nella mini-app Agenti per importarlo, poi collegalo al tuo personaggio.</span>
  </div>
  <a class="file-download-button" href="/assets/articles/creating-an-image-generation-agent/generate-image-agent.json" download="generate-image-agent.json"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>Scarica</a>
</div>
