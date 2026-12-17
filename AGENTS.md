# Canto: come è fatta e come si lavora

Web app per **cantare**: repertorio con gli accordi (ChordPro), riscaldamento vocale, quaderno dei testi.
Si usa sull'**iPhone** (installata sulla Home) e sul **PC** Windows (Chrome o Edge).
Pubblicata su `https://albertocestola-collab.github.io/Canto/`.

## Con chi parli
- Italiano semplice: Alberto non è uno sviluppatore. L'app deve far **iniziare con un tocco**
  e non far mai sentire in colpa («si riparte da oggi»). Altri dettagli su di lui in `memorie/utente.md`
  (solo sul disco: non va nel repository pubblico).
- Si lavora **a tappe** (vedi STATO.md). Non iniziare una tappa senza che Alberto abbia detto che la precedente funziona.
  Le correzioni che chiede si fanno subito.
- Prima di una cosa grossa (funzione nuova, download, cambio del formato dei dati) proponila in una riga e aspetta il sì.
  Le cose piccole e ovvie falle e dille.
- Scaricare o installare qualcosa (anche un font) chiede il permesso: nome, provenienza, dimensione.

## File
| File | Cosa contiene |
|---|---|
| `index.html` | tutta l'app: HTML, CSS e JavaScript puro, niente framework, librerie o build |
| `sw.js` | service worker: copia offline dei file dell'app; `const CACHE = 'canto-vN'` |
| `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | installazione sulla Home |
| `fonts/` | Bricolage Grotesque (titoli) e Atkinson Hyperlegible (testo), licenza OFL, copiati da Studio |
| `test.html` | prove automatiche delle funzioni di calcolo; non è collegata dall'app e il service worker non la mette in copia |
| `.nojekyll` | GitHub Pages serve i file così come sono |
| `AGENTS.md`, `CLAUDE.md`, `STATO.md`, `memorie/` | note per le prossime chat |

`.claude/` (configurazione del server locale per le prove) e `memorie/utente.md` (dati personali) non vanno nel repository: sono in `.gitignore`.

## Regole che non si discutono
- **Un solo `index.html`**, JavaScript puro. Accanto solo i file della tabella.
- **Offline** dopo il primo caricamento. **Nessuna rete**: niente API, chiavi, account, CDN, analisi del traffico.
  L'app non scarica e non cerca canzoni da nessun sito.
- **Copyright**: mai testi o accordi di brani protetti nel codice, nei test o negli esempi.
  Esempi solo di pubblico dominio (*Amazing Grace*, *Fra Martino*). Nei test si usano frasi inventate.
- **Il repository è pubblico**: dentro non va mai niente di Alberto (brani, testi, registrazioni, backup).
- **Stesso sito di altre app** (`Studio/`, `Daily/`): solo nomi propri.
  Database `canto-db`; chiavi del localStorage con prefisso `ct-`; cache con prefisso `canto-`.
  Il service worker cancella solo `k.startsWith('canto-') && k !== CACHE`.
  Non leggere né toccare `studio-*`, `st-*`, `scheda-giornata-v1`, `sg-*`, `giornata-*`.
- **Sicurezza**: tutto il testo passa da `esc()` prima di finire in `innerHTML`; mai `eval` o `new Function`;
  mai `navigator.clipboard.readText()` (per incollare c'è un'area di testo). `writeText` va bene.
- **A ogni modifica dell'app** cambia `CACHE` in `sw.js` (`canto-v1` → `canto-v2` …). Chi ha l'app aperta vede
  la barra «C'è una versione nuova» con «Ricarica». La pagina Dati mostra la versione letta dalla cache.
- Studio (`../app studio/Studio/`) si legge solo per riprendere stile e convenzioni. Non modificarla mai.

## Dati (IndexedDB `canto-db`, versione 1)
Archivi: `brani` (chiave `id`), `testi` (`id`), `audio` (`id`), `sessioni` (`id`), `impostazioni` (chiave `k`, valore `v`).
All'avvio `navigator.storage.persist()`; la pagina Dati mostra lo spazio con `navigator.storage.estimate()`.

Un brano (`normSong()` in index.html ripulisce sempre i dati, anche quelli importati):
```
{ id, title, artist, key, myKey, capo, bpm, vel, tags:[], note, cp, esempio, created, updated }
```
- `cp` è il corpo in **ChordPro** senza le direttive dei metadati (titolo, artista, tonalità, capo e tempo stanno nei campi).
- `key` = tonalità originale come scritta («Sol», «Am»); se manca, si stima dal primo accordo (`guessKey`).
- `myKey` = «la mia tonalità» (come nome, es. «A»): all'apertura il brano si mostra già trasposto lì (`trInit`).
- `capo` = il capotasto che usi tu: gli accordi mostrati sono le **forme da suonare** (trasposti di `suono − capo`),
  e un riquadro dice «Capo 2: suoni in La, con le forme di Sol». `trOpts()` dà `sound` (quello che suoni) e `semis` (le forme).
- `vel` = velocità dello scorrimento nella vista grande (pixel al secondo, 0 = 30 di base), salvata per brano.
- `tags`: liberi, separati da virgola nell'editor; suggeriti «da studiare», «pronta», «falsetto» e quelli già usati.

**Playlist** (fino alla v7 «scalette»; nel codice e nei dati si chiamano ancora così): stanno nelle impostazioni, chiave `scalette` = lista di `{ id, nome, brani:[id…], creata, aggiornata }`
(niente archivio nuovo: il database resta alla versione 1). `normSc()` le ripulisce. Eliminare un brano lo toglie dalle scalette;
i brani che non esistono più vengono ignorati (`scIds`).
«Tutti i brani» non è una playlist salvata: è `S.pl===''` (la scelta sta in `ct-pl`). Un brano nuovo aggiunto mentre sei in una playlist ci entra da solo.

**Voce (tappa 3)**: gli esercizi (`CantoCore.ESERCIZI`) sono dati: `note` = semitoni dalla tonica, `durs` = battiti
(con `gliss:true` sono i punti della sirena), `gate` per lo staccato, `passo` per salire di più semitoni, `dir:'giu'` per scendere.
Le toniche vanno dalla nota bassa alla più alta che fa stare l'esercizio nell'estensione e poi riscendono (`voiceRoots`);
ogni ripetizione comincia con un accordo di passaggio di 2 battiti (`exEvents`). Il suono è sintetizzato (pianoforte morbido
o sinusoide), programmato sull'orologio dell'`AudioContext` una ripetizione alla volta. Le **routine** di base sono
`CantoCore.ROUTINE` (5, 10, 10, 15, 5 minuti); appena Alberto ne cambia una, tutte diventano sue nell'impostazione `routine`
(«Torna a quelle iniziali» la cancella). Durante una routine il tempo si calcola dall'ora d'inizio meno le pause
(`routineProgress`); se l'app va in secondo piano si mette in pausa. **Sessioni** nell'archivio `sessioni`:
`{ id, inizio, giorno:'AAAA-MM-GG', secondi, cosa, tipo:'routine'|'esercizio' }`, salvate solo da 30 secondi in su.
Il diario (`weekStats`) mostra la settimana da lunedì e i minuti, mai serie spezzate o rimproveri.

**Quaderno (tappa 5, fatta prima della 4 su richiesta di Alberto)**: i testi stanno nell'archivio `testi`:
`{ id, title, key, cp, created, updated }` (`normTesto`). L'editor salva da solo (`testoDirty` → 600 ms → `testoFlush`, e subito quando
si esce o l'app va in secondo piano). Mentre si scrive **non si chiama `render()`**: `qRefresh()` aggiorna solo anteprima, accordi e tonalità,
così cursore e tastiera restano. Gli accordi si inseriscono con `chordInsert` + `execCommand('insertText')` (così «Annulla» funziona).
Un testo nuovo lasciato vuoto sparisce (`quadLeave`); uno già scritto mai.
**Registrazioni** (prima «memo vocali») nell'archivio `audio`: `{ id, testo, nome, mime, durata, creato, aggiornato, dati:ArrayBuffer }`;
`testo` è l'id del testo **o del brano** (cover), oppure `''` = libera, da associare. `memoHome(m)` dice a cosa è associata (`null` = libera, anche se l'id non esiste più).
`memoSet` cambia nome o associazione e aggiorna `aggiornato`. Si associano da Quaderno → Registrazioni, dal menu ⋯, o dalla pagina del brano («Associa una registrazione già fatta»).
In memoria (`S.memi`) ci sono solo i dati, non i suoni. «Sposta nel Repertorio» crea il brano **con lo stesso id** e toglie il testo
in una sola transazione: le registrazioni restano attaccate. Eliminando un testo o un brano la conferma ha «Tieni le registrazioni nel Quaderno», già spuntata: diventano libere, con il titolo nel nome.
Registrare: `recStart` / `recStop` (aspetta il salvataggio). Si continua a registrare **cambiando pagina**; si ferma con «Ferma» (barra in basso),
bloccando il telefono o dopo 15 minuti, e **salva** sempre.

Impostazioni nel database: `backupMemo` (metti i memo nel backup, di base sì), `notazione` (`orig` | `it` | `en`), `scalette`, `voceMin` / `voceMax` (MIDI, di base 45 = La2 e 64 = Mi4,
almeno un'ottava di distanza), `timbro` (`piano` | `sine`), `routine`, `primoUso`, `ultimoBackup`, `esempi` (i brani di esempio
sono già stati aggiunti una volta: se Alberto li cancella non tornano).
Nel localStorage (proprie del dispositivo): `ct-tema` (`scuro` | `chiaro` | `auto`), `ct-dim` (grandezza del testo),
`ct-pdim` (grandezza del testo nella vista grande), `ct-grande` (`1` = vista grande), `ct-pl` (playlist scelta), `ct-ui` (`100` | `115` | `130`, grandezza di tutta l'app), `ct-ord` (`az` | `rec` | `new`, ordine dei brani),
`ct-aperti` (gli ultimi brani aperti), `ct-bozza` (brano nuovo lasciato a metà: l'elenco propone «Riprendi»), `ct-tab`, `ct-sil` (l'avviso «togli il silenzioso» è già stato dato).
Nomi delle note: 60 = Do4 = Do centrale (`noteLabel`).

**Backup**: file `canto-backup-AAAA-MM-GG.json` con `{app:'canto', formato:1, esportato, brani, testi, audio, sessioni, scalette, impostazioni}`.
`audio` ha i memo in base64 (`b64`), solo se la casella «Anche le registrazioni» è accesa; «Copia il testo» non li mette mai.
L'importazione mostra un'anteprima («aggiungo X, ne sostituisco Y, Z già uguali») e non cancella mai niente.
Brani e scalette con lo stesso `id` vengono sostituiti dalla versione del file; le sessioni e le registrazioni si aggiungono se il loro `id` è nuovo.
Di una registrazione che c'è già si aggiornano nome e associazione se nel file sono più recenti (`mergeMemo`), mai il suono; se il suo brano non esiste, entra come libera.
I **testi del Quaderno** si sostituiscono solo se nel file sono più recenti (`mergeTesto`). Se un testo nel file è già un brano,
passa dal Quaderno al Repertorio anche qui, a meno che qui sia più recente.
Dalle impostazioni importa `notazione`, estensione della voce, timbro e routine, ciascuna solo se su questo dispositivo non è già scelta.
Un **singolo brano** si salva come `.cho` (⋯ Altro → «Salva come file ChordPro», `songToChordPro`) e si apre da «Incolla un brano» →
«Oppure apri un file»: passa dallo stesso controllo del testo incollato.
Promemoria del backup dopo 14 giorni (solo se ci sono brani non di esempio).

## Come è organizzato `index.html`
1. **`CantoCore`** (in cima allo script): funzioni pure, senza pagina né database. Le prova `test.html`.
   - `parseChord`: accordi anglosassoni (`C Am G7 F#m Bb/D`) e italiani (`Do Lam Sol7 Fa#m Sib/Re Re-`, anche `LAm`, `SOL7`).
     Gli italiani devono avere la maiuscola: `la`, `do`, `mi` minuscoli sono parole. Il suffisso deve essere riconoscibile
     (`m`, `7`, `maj7`, `sus4`, `add9`, `m7b5`, `dim`, `°`, `+`, `-`…), così «Sole», «Solo», «Mia» non sono accordi.
   - `transposeChord`, `accFor`, `prefersFlats`, `keyLabel`: diesis o bemolle scelti dalla tonalità di arrivo
     (maggiori con i bemolle: Do, Fa, Sib, Mib, Lab, Reb; minori con i bemolle: Rem, Solm, Dom, Fam, Sibm, Mibm).
     A 0 semitoni gli accordi restano come scritti. Il basso si traspone insieme all'accordo.
   - `classifyLine`, `convertToChordPro`: testo con gli accordi sulla riga sopra → ChordPro, accordo alla colonna giusta,
     tab = 8 spazi. Riga dubbia se è a metà tra accordi e testo; le righe dubbie si mostrano con il numero prima di salvare.
     `x2`, `|`, `Intro:`, `N.C.` sono permessi nelle righe di accordi (`[*x2]` = annotazione, non si traspone).
     Sezioni (`Ritornello:`, `[Chorus]`, `Strofa 2`, `Rit.` da solo = `{chorus}`).
   - `pasteClean`, `metaLine`, `siteTitle`: testo copiato dai siti di accordi. Tolgono pulsanti, diagrammi, intavolatura, indirizzi e righe vuote
     in più; leggono «Capo: 2», «Key: Am», «120 bpm», «Titolo chords by Artista». Le parole dei pulsanti si tolgono solo prima e dopo il brano.
     I numeri delle righe dubbie sono quelli del testo incollato. L'app dice quante righe ha tolto (`tolte`) e se gli accordi sono arrivati
     senza spazi (`stretti`). Se si incolla il codice della pagina (F12), `daCodice()` ne prende il `<pre>` con `DOMParser`, che non esegue niente.
     Intestazione di un sito (almeno 2 righe riconosciute da `MARCHIO`, come «267,838 views» o «Tuning: …»): restano solo titolo e artista,
     tutto il resto prima della prima sezione o dei primi accordi si toglie. Capisce anche il testo copiato con i link Markdown e le lettere
     cirilliche nascoste. Se la tonalità del sito non va con gli accordi (`keyFit`) vince quella degli accordi, e l'app propone il capo (`capoForse`).
     Non usare espressioni regolari con lookbehind (`(?<=`): sugli iPhone prima di iOS 16.4 bloccano tutta l'app.
   - `capoToSound`: sui siti «Capo 2» vuol dire che gli accordi scritti sono le **forme**. La bozza (`forme:true`) li mostra così;
     al salvataggio diventano gli accordi che si sentono, come vuole il formato dei dati. Non vale per i file ChordPro, dove restano come sono.
   - `parseChordPro`, `wordsOf`: righe pronte da disegnare; ogni parola è un blocco che non va a capo,
     così l'accordo non si stacca dalla sua sillaba.
   - `semisBetween` (la strada più corta tra due tonalità, −5…+6), `keyName` (nome della tonalità spostata), `songToChordPro`.
2. **App**: database, stato `S`, pagine (`repHTML`, `songViewHTML`, `editHTML`, `datiHTML`), azioni in `ACT`
   (i pulsanti hanno `data-act`, un solo gestore dei clic), avvio in `boot()`.
   Viste del Repertorio (`S.view`): `list` (con `S.pl` = playlist scelta), `song` (con `sc` e `i` se aperto da una scaletta),
   `edit`, `scaletta` (ordina, rinomina, elimina una playlist).
3. **Vista grande** («Canta», `S.big`, `grandeHTML`, motore in `P`): è la **stessa pagina** del brano, con la barra dei pulsanti e il menu in basso;
   restano anche titolo grande, tonalità −/+, «Capo» (apre il foglio «Vista») e A−/A+ (`.bigbar`, scorre via con il testo); la canzone occupa il resto. Niente strati sopra l'app (il vecchio «palco» è stato tolto: ad Alberto non piaceva).
   Ricordata in `ct-grande`. `gSync()` (chiamata da `render()`) accende e spegne schermo acceso e pulsante `#gfab`.
   Scorrimento della pagina calcolato dal tempo passato; un tocco sul testo lo ferma; si ferma alla fine del brano. Due dita = grandezza (`ct-pdim`).
   Cambiando vista o grandezza la riga che stai leggendo resta al suo posto (`gRiga`/`gTorna`).
   Tastiera e pedali: spazio = scorri/pausa, ←/→ = brano prima/dopo nella playlist, PagSu/PagGiù = mezza pagina, Esc = vista normale.
   Con `index.html?prove` l'app non parte (niente database né service worker): serve a `test.html`.

4. **Cose comuni a tutte le pagine** (dalla `canto-v5`):
   - **Barra in basso** (`#dock`, `dock()`): registrazione in corso, ascolto (posizione, −10 s, chiudi), riscaldamento lasciato aperto.
     È l'unico posto per fermare una registrazione.
   - **Gesto «indietro»**: quando si è dentro qualcosa c'è **una** voce finta nella cronologia; `popstate` fa la stessa cosa del pulsante «‹»
     (chiude il pannello, mette in pausa l'esercizio, chiede prima di buttare un brano non salvato).
   - `go()` = cambia pagina (fuoco sul titolo, posizione dell'elenco ricordata); `render()` = ridisegna e rimette il fuoco dov'era (`focusSel`/`refocus`).
   - Sotto un pannello la pagina è `inert`. `say()` annuncia ai lettori di schermo. `openSheet`/`closeSheet` per i pannelli.
   - Icone: solo `ic('nome')` (SVG in `IC`); pulsante con la sola icona: `ib()`, che vuole sempre l'etichetta. Niente emoji nell'interfaccia.
   - PC (da 900 px): nel Repertorio elenco a sinistra e brano a destra (`.split`, `WIDE`).

## Regole di aspetto e accessibilità
- Contrasto del testo almeno 4,5:1 nei due temi; pulsanti almeno 44 × 44; niente scorrimento di lato nemmeno a 320 px con le scritte al 130%.
- Campi di testo da almeno 16 px (sotto, l'iPhone ingrandisce la pagina). Niente informazioni date solo con il colore.
- Le misure delle scritte sono in `rem`: così «Grandezza delle scritte» vale per tutta l'app.
- Un solo pulsante giallo (`.pri`) per zona: è l'azione più probabile.

## Limiti dell'iPhone (da tenere a mente)
- Salvare un file: sul telefono `navigator.share({files})` («Salva su File»); sul PC `<a download>`;
  nell'app installata se la condivisione non va → copia negli appunti → testo selezionabile.
- L'app sulla Home ha una memoria separata da Safari; se si elimina l'icona i dati spariscono: per questo il backup.
- Dalla tappa 3: l'audio parte solo dopo un tocco (`AudioContext` creato o ripreso nel gestore del tocco);
  interruttore silenzioso → `navigator.audioSession.type = 'playback'` dove c'è; con lo schermo bloccato JavaScript si ferma
  (i tempi si calcolano dall'ora d'inizio). Dalla tappa 4: microfono con `echoCancellation`, `noiseSuppression`,
  `autoGainControl` spenti. Memo: `MediaRecorder` in AAC/mp4 dove si può
  (iPhone e Chrome recente: si sente ovunque), altrimenti `audio/webm`. Prima di chiedere il microfono `audioSession.type` va messo a
  `'play-and-record'`, e dopo di nuovo a `'playback'`: con `'playback'` l'iPhone non dà il microfono.
- Condividere un file pesante: se prepararlo dura troppo, il tocco «scade» (`NotAllowedError`): `saveFile` mostra «Il file è pronto» e chiede un altro tocco.

## Come si prova
1. Server locale: `.claude/launch.json` → configurazione `canto` (`python -m http.server 8765 --bind 127.0.0.1`).
   Nel browser integrato: `http://localhost:8765/`.
2. Il service worker serve prima la copia: durante le prove, prima di ricaricare, togli la registrazione e svuota le cache
   (`navigator.serviceWorker.getRegistrations()` → `unregister()`, `caches.keys()` → `caches.delete()`).
3. Prova a **375 × 812** e a **1280 × 800**, con dati di prova che poi cancelli (alla fine: `indexedDB.deleteDatabase('canto-db')`
   e le chiavi `ct-*` del localStorage di localhost). Nessun errore nella console.
4. Prove senza browser: `node .claude/prove.js` (esegue `test.html`; solo sul disco). Controllo automatico di contrasti, etichette, grandezza dei pulsanti e sbordi su 23 schermate: `.claude/seed.js` (dati inventati) e `.claude/a11y.js`,
   da eseguire nella console (solo sul disco, fuori da git). `window.LARGO` = larghezza dello schermo; risultato in `window.A11Y`.
5. `http://localhost:8765/test.html`: devono passare tutte le prove («Tutte le N prove passate»).
   A ogni funzione di calcolo nuova (es. il riconoscimento della nota nella tappa 4) si aggiungono prove con casi veri.

## Come si pubblica
- Repository pubblico `albertocestola-collab/Canto`, ramo `main`, GitHub Pages da `main` / root.
- Git configurato **solo in questo repository**: nome `albertocestola-collab`, email `albertocestola-collab@users.noreply.github.com`.
  Non toccare la configurazione generale di git. Messaggi di commit in italiano.
- Prima del commit: `sw.js` con la `CACHE` nuova, prove passate, `STATO.md` e `memorie/` aggiornati.
- `git push` si lancia **in background**: si apre la finestra di accesso di GitHub e la completa Alberto. Mai inserire password.
- Dopo il push controlla che `https://albertocestola-collab.github.io/Canto/` risponda con la versione nuova (può volerci un minuto).
