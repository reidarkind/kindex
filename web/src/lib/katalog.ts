import type { Katalog, Kjede } from '@kindex/motor/modell';

const base = `${import.meta.env.BASE_URL}katalog/`;

let katalogLøfte: Promise<Katalog> | null = null;

export function hentKatalog(): Promise<Katalog> {
  katalogLøfte ??= fetch(`${base}index.json`).then((r) => {
    if (!r.ok) throw new Error(`Fant ikke katalogen (${r.status}).`);
    return r.json() as Promise<Katalog>;
  });
  return katalogLøfte;
}

const kjedeCache = new Map<string, Promise<Kjede>>();

export function hentKjedefil(fil: string): Promise<Kjede> {
  let p = kjedeCache.get(fil);
  if (!p) {
    p = fetch(base + fil).then((r) => {
      if (!r.ok) throw new Error(`Fant ikke ${fil} (${r.status}).`);
      return r.json() as Promise<Kjede>;
    });
    kjedeCache.set(fil, p);
  }
  return p;
}
