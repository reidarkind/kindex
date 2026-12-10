import type { Katalog, Kjede } from '@kindex/motor/modell';

const base = `${import.meta.env.BASE_URL}katalog/`;

/** Feilmeldingene følger språket som er valgt i appen (SprakTilbyder setter <html lang>). */
const engelsk = () => typeof document !== 'undefined' && document.documentElement.lang === 'en';
const fantIkkeKatalog = (status: number) => (engelsk() ? `Could not find the catalogue (${status}).` : `Fant ikke katalogen (${status}).`);
const fantIkkeFil = (fil: string, status: number) => (engelsk() ? `Could not find ${fil} (${status}).` : `Fant ikke ${fil} (${status}).`);

let katalogLøfte: Promise<Katalog> | null = null;

export function hentKatalog(): Promise<Katalog> {
  katalogLøfte ??= fetch(`${base}index.json`).then((r) => {
    if (!r.ok) throw new Error(fantIkkeKatalog(r.status));
    return r.json() as Promise<Katalog>;
  });
  return katalogLøfte;
}

const kjedeCache = new Map<string, Promise<Kjede>>();

export function hentKjedefil(fil: string): Promise<Kjede> {
  let p = kjedeCache.get(fil);
  if (!p) {
    p = fetch(base + fil).then((r) => {
      if (!r.ok) throw new Error(fantIkkeFil(fil, r.status));
      return r.json() as Promise<Kjede>;
    });
    kjedeCache.set(fil, p);
  }
  return p;
}
