/**
 * Brukerens valg som gjelder alle analyser: terskelsett og egne terskler. Lagres i localStorage.
 */
import { useSyncExternalStore } from 'react';
import type { Analysevalg, Terskelsett } from '@kindex/motor';
import type { Ordbok } from '../i18n/nb';
import { nb } from '../i18n/nb';

export type SettId = 'eu2004' | 'eu2026' | 'usa1982' | 'usa1992' | 'usa2010' | 'usa2023';
export const SETT_IDER: SettId[] = ['eu2004', 'eu2026', 'usa1982', 'usa1992', 'usa2010', 'usa2023'];

export interface EgneTerskler {
  navn: string;
  /** Nivågrenser i HHI-punkter, stigende. */
  grenser: number[];
  /** Presumpsjon når HHI etter er over `hhiOver` og økningen over `deltaOver` (punkter). */
  hhiOver: number;
  deltaOver: number;
}

export interface Innstillinger {
  terskelsett: SettId[];
  brukEgne: boolean;
  egne: EgneTerskler;
}

export const STANDARD_INNSTILLINGER: Innstillinger = {
  terskelsett: ['eu2026'],
  brukEgne: false,
  egne: { navn: '', grenser: [1500, 2500], hhiOver: 2500, deltaOver: 200 },
};

const NOKKEL = 'kindex:innstillinger';
const lyttere = new Set<() => void>();
let gjeldende: Innstillinger = les();

function les(): Innstillinger {
  try {
    const r = typeof localStorage !== 'undefined' ? localStorage.getItem(NOKKEL) : null;
    if (!r) return STANDARD_INNSTILLINGER;
    const v = JSON.parse(r) as Partial<Innstillinger>;
    const terskelsett = (v.terskelsett ?? []).filter((s): s is SettId => SETT_IDER.includes(s as SettId));
    return {
      terskelsett: terskelsett.length || v.brukEgne ? terskelsett : STANDARD_INNSTILLINGER.terskelsett,
      brukEgne: Boolean(v.brukEgne),
      egne: { ...STANDARD_INNSTILLINGER.egne, ...v.egne },
    };
  } catch {
    return STANDARD_INNSTILLINGER;
  }
}

export function settInnstillinger(i: Innstillinger): void {
  gjeldende = i;
  try {
    localStorage.setItem(NOKKEL, JSON.stringify(i));
  } catch {
    /* privat modus o.l.: valget gjelder bare denne økten */
  }
  lyttere.forEach((l) => l());
}

export function useInnstillinger(): Innstillinger {
  return useSyncExternalStore(
    (l) => {
      lyttere.add(l);
      return () => lyttere.delete(l);
    },
    () => gjeldende,
    () => gjeldende,
  );
}

/** Egne terskler som motorens Terskelsett. */
export function egneSomSett(e: EgneTerskler, o: Ordbok = nb): Terskelsett {
  const g = [...new Set(e.grenser.filter((x) => x > 0 && x < 10000))].sort((a, b) => a - b);
  const kanter = [0, ...g];
  const tekst = (x: number) => x.toLocaleString(o.locale);
  return {
    id: 'egne',
    navn: e.navn || o.grense.egne,
    type: 'presumpsjon',
    status: o.grense.egneStatus,
    kilde: o.grense.egneKilde,
    nivaer: kanter.map((fra, i) => ({
      fra,
      til: kanter[i + 1] ?? null,
      navn: kanter[i + 1] === undefined ? o.grense.over(tekst(fra)) : fra === 0 ? o.grense.under(tekst(kanter[1]!)) : `${tekst(fra)}–${tekst(kanter[i + 1]!)}`,
    })),
    regler: [
      {
        utfall: 'presumpsjon',
        hhiOver: e.hhiOver,
        deltaOver: e.deltaOver,
        tekst: o.grense.egneRegel(tekst(e.hhiOver), tekst(e.deltaOver)),
      },
    ],
  };
}

/** Terskelvalget som analysevalg til motoren. */
export function terskelvalg(i: Innstillinger, o: Ordbok = nb): Pick<Analysevalg, 'terskelsett'> {
  const sett: NonNullable<Analysevalg['terskelsett']> = [...i.terskelsett];
  if (i.brukEgne) sett.push(egneSomSett(i.egne, o));
  return { terskelsett: sett.length ? sett : ['eu2004'] };
}
