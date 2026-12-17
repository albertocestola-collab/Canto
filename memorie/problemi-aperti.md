---
name: problemi-aperti
description: Cose note da verificare o sistemare
---
- Da verificare sull'iPhone vero: «Salva il backup» con Condividi → Salva su File; importazione da File; tema scuro
  con la barra di stato `black-translucent`.
- `navigator.storage.persist()` nel browser integrato di prova risponde «no»: sull'iPhone con l'app installata di solito è «sì».
- Da verificare sull'iPhone: lo schermo resta acceso nella vista grande (Wake Lock nell'app installata funziona bene da iOS 18.4;
  se non va, l'app avvisa una volta «tocca ogni tanto»). Il browser integrato di prova rallenta le animazioni: lì lo scorrimento sembra lento.
- Accordi `6/9` (es. `C6/9`) non sono riconosciuti: il `/` viene letto come basso.
- Quando un accordo è più largo della sillaba sotto, la parola si allarga (spazio dentro la parola): è voluto, per non accavallare gli accordi.
- Da verificare sull'iPhone (tappa 3): si sente l'audio con l'interruttore silenzioso attivo (`navigator.audioSession` c'è da iOS 17);
  le note gravi (La2 ≈ 110 Hz) si capiscono dall'altoparlante; la pausa automatica quando si blocca lo schermo; il volume del pianoforte.
- Il browser integrato di prova non fa sentire l'audio a chi prova: controllato solo che l'`AudioContext` sia «running» e che le note programmate siano giuste.
- Pulizia del testo dai siti (`canto-v6`): provata con un brano vero di Ultimate Guitar (`canto-v7`); per gli altri siti solo con testi inventati. Se un sito vero lascia righe strane,
  aggiungere il caso a `pasteClean` con una prova (frasi inventate, mai il brano vero).
- Un file `.cho` scaricato da fuori con `{capo}` può avere le forme e non gli accordi che si sentono: oggi resta com'è scritto.
- Da verificare sull'iPhone (`canto-v8`): ingrandire con due dita e lo scorrimento da solo della pagina (provati solo con tocchi simulati sul PC).
- Da verificare sull'iPhone (`canto-v5`): il gesto indietro nell'app installata, la registrazione mentre si scorre, VoiceOver
  (provato solo con controlli automatici e tastiera, non con un lettore di schermo vero).
- Da verificare sull'iPhone (Quaderno): il permesso del microfono nell'app installata, il volume dei memo registrati e riascoltati,
  la riga degli accordi sopra il testo con la tastiera aperta, la condivisione di un memo. Provato solo con un microfono simulato nel browser integrato.
