---
name: decisione-quaderno
description: Scelte fatte nel Quaderno (tappa 5) e perché
metadata:
  type: project
---
- **Tappa 5 prima della 4**: il 16/12/2026 Alberto ha scritto «sezione quaderno». Manca ancora la tappa 4 (l'orecchio), e Alberto
  non ha ancora detto se la tappa 3 funziona sul telefono.
- **Si salva da solo**, senza pulsante «Salva»: un'idea non si deve perdere. Per lo stesso motivo uscire durante una registrazione la salva.
- **Testo e brano hanno lo stesso id**: spostandolo nel Repertorio i memo restano attaccati senza copiarli, e il backup capisce
  che è lo stesso.
- **Importando vince il testo più recente** (i brani invece prendono sempre la versione del file): i testi si scrivono un po' qui e un po' là.
- **Memo nel backup accesi di base**: pesano poco (circa 0,7 MB al minuto, un terzo in più nel file) e perderli sarebbe peggio.
- **Microfono**: per i memo `autoGainControl` è acceso (volume più regolare). Nella tappa 4 va spento, perché lì serve il suono vero.

**Why:** la proposta chiede di partire con un tocco; i dati stanno solo sul dispositivo.
**How to apply:** chi tocca l'editor non deve chiamare `render()` mentre si scrive. Vedi [[decisione-tappa3]] per l'audio.
