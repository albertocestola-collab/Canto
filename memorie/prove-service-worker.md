---
name: prove-service-worker
description: Durante le prove in locale il service worker serve la versione vecchia
---
Il service worker risponde prima con la copia salvata, quindi dopo una modifica il browser integrato mostra ancora la vecchia
`index.html`. Prima di ricaricare: togliere la registrazione del service worker e svuotare le cache dal javascript della pagina.
Alla fine delle prove cancellare `canto-db` e le chiavi `ct-*` di localhost.

**Perché:** il 14/12/2026 una correzione sembrava non funzionare solo per questo motivo.
