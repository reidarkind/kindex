import { Fragment, type ReactNode } from 'react';

// Indeksen må stå alene («h_t», «HHI_t»), så id-er som «ledd_a» i meldinger fra motoren ikke treffes.
const MØNSTER = /(?<![a-z0-9_])([A-Za-zΛ])_([a-z0-9])(?![A-Za-z0-9_])|(?<![A-Za-z0-9])e\^\(([^)]+)\)|(?<![A-Za-z0-9])e\^([A-Za-z])(?![A-Za-z0-9])/g;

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

const SENK = 0.3;
const HEV = -0.45;
const LITEN = 0.75;

/**
 * Som notasjon(), men for <text> i SVG, der <sub> og <sup> ikke finnes: indekser og eksponenter blir
 * <tspan> med mindre skrift, flyttet ned eller opp med dy. Teksten etterpå flyttes tilbake.
 */
export function notasjonSvg(tekst: string): ReactNode {
  const deler: ReactNode[] = [];
  let forrige = 0;
  // Forskyvningen som står igjen etter forrige indeks eller eksponent, i em av grunnskriften.
  let tilbake = 0;
  const vanlig = (t: string, nokkel: string | number) => {
    if (!t) return;
    deler.push(
      tilbake ? (
        <tspan key={nokkel} dy={`${-tilbake}em`}>
          {t}
        </tspan>
      ) : (
        t
      ),
    );
    tilbake = 0;
  };
  for (const m of tekst.matchAll(MØNSTER)) {
    const start = m.index ?? 0;
    vanlig(tekst.slice(forrige, start), `t${start}`);
    const senket = m[1] !== undefined;
    vanlig(senket ? m[1]! : 'e', `g${start}`);
    const flytt = senket ? SENK : HEV;
    deler.push(
      <tspan key={start} dy={`${flytt}em`} fontSize={`${LITEN}em`} className={senket ? 'senket' : 'hevet'}>
        {senket ? m[2] : (m[3] ?? m[4]!).replace(/_/g, '')}
      </tspan>,
    );
    tilbake = flytt * LITEN;
    forrige = start + m[0].length;
  }
  if (forrige === 0) return tekst;
  vanlig(tekst.slice(forrige), 'slutt');
  return <>{deler}</>;
}

/** Tekst med notasjon, se notasjon(). */
export function Notasjon({ children }: { children: string }) {
  return <>{notasjon(children)}</>;
}
