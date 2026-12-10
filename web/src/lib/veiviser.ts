/**
 * Veiviseren i Mine markeder: om den er lukket, og hvilket steg brukeren står på. Lagres i
 * localStorage, så den ikke kommer tilbake etter at den er lukket.
 */
import { useSyncExternalStore } from 'react';

export interface Veivisertilstand {
  lukket: boolean;
  steg: number;
}

export const VEIVISER_NOKKEL = 'kindex:veiviser';
export const VEIVISERSTEG = ['ledd', 'aktorer', 'tilgang', 'analyse', 'fusjon'] as const;
export type Veivisersteg = (typeof VEIVISERSTEG)[number];

const START: Veivisertilstand = { lukket: false, steg: 0 };
const lyttere = new Set<() => void>();
let gjeldende: Veivisertilstand | null = null;

function les(): Veivisertilstand {
  try {
    const v = JSON.parse(localStorage.getItem(VEIVISER_NOKKEL) ?? 'null') as Partial<Veivisertilstand> | null;
    if (!v) return START;
    const steg = Number.isInteger(v.steg) ? Math.max(0, Math.min(VEIVISERSTEG.length - 1, v.steg!)) : 0;
    return { lukket: v.lukket === true, steg };
  } catch {
    return START;
  }
}

export function settVeiviser(ny: Partial<Veivisertilstand>): void {
  gjeldende = { ...(gjeldende ?? les()), ...ny };
  try {
    localStorage.setItem(VEIVISER_NOKKEL, JSON.stringify(gjeldende));
  } catch {
    /* gjelder bare denne økten */
  }
  lyttere.forEach((l) => l());
}

/** Leser tilstanden på nytt fra localStorage (til tester). */
export function nullstillVeiviser(): void {
  gjeldende = null;
  lyttere.forEach((l) => l());
}

export function useVeiviser(): Veivisertilstand {
  return useSyncExternalStore(
    (l) => {
      lyttere.add(l);
      return () => lyttere.delete(l);
    },
    () => (gjeldende ??= les()),
  );
}
