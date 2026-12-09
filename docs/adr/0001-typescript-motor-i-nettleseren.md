# Regnemotoren er skrevet i TypeScript og kjører i nettleseren

Appen skal hostes på GitHub Pages, som bare serverer statiske filer, og bedrifters egne tall skal ikke forlate brukerens maskin. Regnemotoren kjører derfor i nettleseren, skrevet i TypeScript sammen med webflaten. Motoren trenger bare Sinkhorn-iterasjon, maks-flyt for døde lenker, rotfinning og små likevektsløsere, og det er kort kode å skrive selv. Python-skriptene i `skript/` beholdes som referanse, og motorens tester sammenlignes med dem.

## Considered Options

- **Python via Pyodide:** forkastet fordi første lasting er 10–20 MB og fordi typene må dupliseres mellom Python og TypeScript. Fordelen var gjenbruk av numpy/scipy-skriptene.
- **Forhåndsberegnet katalog uten motor i nettleseren:** forkastet fordi brukerne da ikke kan bygge egne markeder og scenarier.

## Consequences

- Katalogbyggingen (kildedata til kjedefiler) kan fortsatt være Python, fordi den kjøres offline.
- Numeriske rutiner skrives og testes selv. De maskinbeviste identitetene og eksemplene i grunnlagsartikkelen er testgrunnlaget.
