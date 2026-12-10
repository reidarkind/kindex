/**
 * Motorfunksjonene webflaten kaller. Kjøres i en Web Worker (motor.worker.ts), eller direkte
 * når Worker mangler (tester, svært gamle nettlesere).
 */
import * as motor from '@kindex/motor';

export type Funksjonsnavn = 'analyser' | 'sammenlign' | 'simulerFusjon' | 'vurderSak' | 'vurderEtterTerskelsett' | 'vurderScenarioEtterTerskelsett';

export interface Forespørsel {
  id: number;
  fn: Funksjonsnavn;
  args: unknown[];
}

export type Svar = { id: number; ok: true; resultat: unknown } | { id: number; ok: false; feil: string };

export function kjorFunksjon(fn: Funksjonsnavn, args: unknown[]): unknown {
  // simulerFusjon legges til i motoren separat; slå opp dynamisk så webflaten bygger uansett.
  const f = (motor as unknown as Record<string, unknown>)[fn];
  if (typeof f !== 'function') throw new Error(`Motoren har ikke funksjonen ${fn} ennå.`);
  return (f as (...a: unknown[]) => unknown)(...args);
}

export function harFunksjon(fn: Funksjonsnavn): boolean {
  return typeof (motor as unknown as Record<string, unknown>)[fn] === 'function';
}
