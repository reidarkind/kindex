/** Rene funksjoner for å redigere en kjede i Mine markeder. Alle returnerer en ny kjede. */
import type { Aktor, Kjede, Ledd } from '@kindex/motor';
import type { Ordbok } from '../i18n/nb';

export function kortId(prefiks: string): string {
  return `${prefiks}${Math.random().toString(36).slice(2, 8)}`;
}

/** Dekningsgraden følger summen av andelene (klippet til 1). */
function medDekning(l: Ledd): Ledd {
  const sum = l.aktorer.reduce((s, a) => s + a.andel, 0);
  return { ...l, dekningsgrad: Math.min(1, Math.round(sum * 1e9) / 1e9) };
}

export function nyttLedd(navn: string): Ledd {
  return { id: kortId('l'), navn, aktorer: [], malegrunnlag: 'volum', konkurranseform: 'ukjent', dekningsgrad: 0, restantakelse: 'som_observert' };
}

export function leggTilLedd(k: Kjede, navn = 'Nytt ledd'): Kjede {
  const ledd = [...k.ledd, nyttLedd(navn)];
  const leddpar = ledd.length > 1 ? [...k.leddpar, { t: ledd.length - 2, tilgang: [] }] : [];
  return { ...k, ledd, leddpar };
}

export function fjernLedd(k: Kjede, t: number): Kjede {
  const ledd = k.ledd.filter((_, i) => i !== t);
  let leddpar = [...k.leddpar];
  if (k.ledd.length <= 1) leddpar = [];
  else if (t === 0) leddpar.splice(0, 1);
  else if (t === k.ledd.length - 1) leddpar.splice(t - 1, 1);
  else leddpar.splice(t - 1, 2, { t: t - 1, tilgang: [] });
  return { ...k, ledd, leddpar: leddpar.map((p, i) => ({ ...p, t: i })) };
}

export function endreLedd(k: Kjede, t: number, f: (l: Ledd) => Ledd): Kjede {
  return { ...k, ledd: k.ledd.map((l, i) => (i === t ? medDekning(f(l)) : l)) };
}

export function leggTilAktor(k: Kjede, t: number, navn = 'Ny aktør', andel = 0): Kjede {
  return endreLedd(k, t, (l) => ({ ...l, aktorer: [...l.aktorer, { id: kortId('a'), navn, andel }] }));
}

export function endreAktor(k: Kjede, t: number, id: string, endring: Partial<Aktor>): Kjede {
  return endreLedd(k, t, (l) => ({ ...l, aktorer: l.aktorer.map((a) => (a.id === id ? { ...a, ...endring } : a)) }));
}

/** Fjerner en aktør og alle lenker og strømmer den inngår i. */
export function fjernAktor(k: Kjede, t: number, id: string): Kjede {
  const k2 = endreLedd(k, t, (l) => ({ ...l, aktorer: l.aktorer.filter((a) => a.id !== id) }));
  return {
    ...k2,
    leddpar: k2.leddpar.map((p, i) => {
      if (i !== t && i !== t - 1) return p;
      const side = i === t ? 'fra' : 'til';
      return {
        ...p,
        tilgang: p.tilgang.filter((l) => l[side] !== id),
        ...(p.strommer ? { strommer: p.strommer.filter((s) => s[side] !== id) } : {}),
      };
    }),
  };
}

/** Kontroller som ikke stopper lagring, men som brukeren bør se. */
export function sjekk(k: Kjede, o: Ordbok): string[] {
  const ut: string[] = [];
  const sj = o.rediger.sjekk;
  if (k.ledd.length === 0) ut.push(sj.ingenLedd);
  k.ledd.forEach((l) => {
    const sum = l.aktorer.reduce((s, a) => s + a.andel, 0);
    if (sum > 1.01) ut.push(sj.over(l.navn, `${(sum * 100).toLocaleString(o.locale, { maximumFractionDigits: 1 })} %`));
    if (l.aktorer.some((a) => !(a.andel >= 0 && a.andel <= 1))) ut.push(sj.utenfor(l.navn));
    if (!l.navn.trim()) ut.push(sj.utenNavn);
  });
  return ut;
}
