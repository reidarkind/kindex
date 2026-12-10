import { Fragment, type ReactNode } from 'react';

const MØNSTER = /([A-Za-zΛ])_([a-z0-9])|e\^\(([^)]+)\)|e\^([A-Za-z])/g;

/**
 * Setter matematisk notasjon i ren tekst: «h_t» blir h med senket t, «e^K» og «e^(−h_t)» blir e med
 * hevet eksponent. Skjermlesere får den samme teksten som før, i samme rekkefølge.
 */
export function notasjon(tekst: string): ReactNode {
  const deler: ReactNode[] = [];
  let forrige = 0;
  for (const m of tekst.matchAll(MØNSTER)) {
    const start = m.index ?? 0;
    if (start > forrige) deler.push(tekst.slice(forrige, start));
    if (m[1] !== undefined)
      deler.push(
        <Fragment key={start}>
          {m[1]}
          <sub>{m[2]}</sub>
        </Fragment>,
      );
    else
      deler.push(
        <Fragment key={start}>
          e<sup>{notasjon(m[3] ?? m[4]!)}</sup>
        </Fragment>,
      );
    forrige = start + m[0].length;
  }
  if (forrige === 0) return tekst;
  if (forrige < tekst.length) deler.push(tekst.slice(forrige));
  return <>{deler}</>;
}

/** Tekst med notasjon, se notasjon(). */
export function Notasjon({ children }: { children: string }) {
  return <>{notasjon(children)}</>;
}
