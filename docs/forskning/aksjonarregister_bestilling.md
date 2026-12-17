# Bestilling fra aksjonærregisteret: hvilke selskaper

Dette notatet er en hjelp til å bestille eieropplysninger fra Skatteetatens aksjonærregister for kjøperne i panelet (`docs/forskning/sluttsedler_forhandsregistrering.md`). Målet er å koble kjøperselskaper til konsern per år, der den kildebelagte listen (`data/forskning/kjoperkonsern.csv`) ikke strekker til.

## Slik bestiller du

Bestillingen gjøres på <https://www.skatteetaten.no/deling/aksjonarregisteret/>, under «Bestill aksjeeieropplysninger» (verifisert via URL 15.12.2026).

1. Fyll inn navn, telefon og e-post.
2. Velg **«Konkret aksjeselskap»** og skriv inn organisasjonsnummeret. Skjemaet ser ut til å ta ett nummer per bestilling.
3. Kryss av for årene **2008–2021**.
4. Send. Svaret kommer på e-post innen fem virkedager, med en lenke som virker i én uke.

Velg ikke «Alle aksjeselskap». Det gir hele landets aksjonærer, med navn og fødselsår.

## Liste

Listen står i `data/forskning/aksjonarregister_bestilling.csv`. Den er rangert etter andel av førstehåndsverdien i panelet 2008–2021.

- **Prioritet A (9 selskaper):** selskaper der eierskapet er brukt, men ikke kontrollert. Disse avgjør konsernkoblingen for de største pelagiske kjøperne og for Lerøy-hendelsen.
- **Prioritet B (25 selskaper):** de største kjøperne som i dag står som selvstendige enheter.

Til sammen står de for om lag 43 % av verdien. Start med A.

## Behandling av svaret

- Lagre filene i `data/raw/aksjonarregister/`. Mappen committes aldri.
- Fila inneholder navn, fødselsår og poststed for personlige aksjonærer. Behold bare rader der aksjonæren er et selskap (organisasjonsnummer), og slett resten. Da blir dataene i praksis frie for personopplysninger.
- Den som bestiller, er behandlingsansvarlig etter personvernforordningen. Formålet er forskning på markedsstruktur, og bare selskapseiere brukes videre.
- Koblingene som brukes, føres inn i `kjoperkonsern.csv` med kilde «Skatteetaten, aksjonærregisteret, inntektsår ÅÅÅÅ».
