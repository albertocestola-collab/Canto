---
name: decisione-tappa3
description: Scelte fatte nella tappa 3 (riscaldamento) e perché
metadata:
  type: project
---
- **Estensione di base La2–Mi4** (MIDI 45–64): comoda per un baritono che si scalda. Alberto la cambia in Voce → «La tua voce»;
  la tappa 4 la misurerà con il microfono e potrà proporre di aggiornarla.
- **Suono sintetizzato**, niente file audio: rispetta «nessuna rete» e niente download. Pianoforte morbido = triangolo + armoniche
  con filtro che si chiude; sotto i 180 Hz più armoniche, perché l'altoparlante del telefono non suona la fondamentale.
- **Pausa automatica quando l'app va in secondo piano**: con lo schermo bloccato l'iPhone ferma JavaScript e l'audio programmato
  si esaurisce. Meglio una pausa vera (il tempo è fermo) che una routine che «finisce» senza suono.
- **Diario solo da 30 secondi in su**: un tocco per provare non deve sporcare il diario. Messaggi mai colpevolizzanti:
  «Si riparte da oggi» dopo più di 2 giorni di pausa; niente serie spezzate.
- **Routine**: finché Alberto non ne cambia una, si usano quelle di `CantoCore.ROUTINE` (così una versione nuova dell'app
  le può migliorare). Alla prima modifica tutte vengono copiate nell'impostazione `routine`.

**Why:** la proposta chiede un'app che parte con un tocco e non fa sentire in colpa; l'iPhone ha limiti precisi sull'audio.
**How to apply:** nella tappa 4 riusare `audioStart()` e `tone()`; aggiornare `voceMin`/`voceMax` solo dopo il sì di Alberto.
