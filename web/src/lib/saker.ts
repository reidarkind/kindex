import type { Sak, Sakskatalog } from '@kindex/motor/modell';

const base = `${import.meta.env.BASE_URL}saker/`;

let katalogLøfte: Promise<Sakskatalog> | null = null;

/** Saksbiblioteket: oversikten (web/public/saker/index.json). */
export function hentSakskatalog(): Promise<Sakskatalog> {
  katalogLøfte ??= fetch(`${base}index.json`).then((r) => {
    if (!r.ok) {
      katalogLøfte = null;
      throw new Error(`Fant ikke saksbiblioteket (${r.status}).`);
    }
    return r.json() as Promise<Sakskatalog>;
  });
  return katalogLøfte;
}

const sakCache = new Map<string, Promise<Sak>>();

/** Én sak med alle tre lagene. */
export function hentSak(fil: string): Promise<Sak> {
  let p = sakCache.get(fil);
  if (!p) {
    p = fetch(base + fil).then((r) => {
      if (!r.ok) {
        sakCache.delete(fil);
        throw new Error(`Fant ikke ${fil} (${r.status}).`);
      }
      return r.json() as Promise<Sak>;
    });
    sakCache.set(fil, p);
  }
  return p;
}
