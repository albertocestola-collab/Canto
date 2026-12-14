---
name: decisione-parser
description: Come il parser decide se una riga è di accordi o di testo
---
- Gli accordi italiani si riconoscono solo con la maiuscola (`La`, `LA`, `Lam`), perché `la`, `mi`, `si`, `do` sono parole.
- Ogni parola della riga è: accordo, «permessa» (`x2`, `|`, `Intro:`, `N.C.`, numeri) o parola vera.
  Solo accordi → riga di accordi (dubbia se sono solo 1–3 note italiane nude come «La» o «Mi», che possono essere testo).
  Accordi ≥ 75% → accordi, ma dubbia. Almeno 2 accordi e ≥ 40% → testo, ma dubbia. Altrimenti testo.
- Il titolo si prende dalla prima riga solo se è testo e ha una riga vuota sotto; «Titolo - Artista» si divide.
- Le parentesi quadre e graffe nel testo diventano tonde, altrimenti sembrerebbero accordi o direttive ChordPro.
- Un `Rit.` da solo seguito da riga vuota diventa `{chorus}` (ripeti il ritornello).
