/**
 * Kaller regnemotoren i en Web Worker, med cache. analyser() kan ta om lag ett sekund på store
 * kjeder (torsk), så den må ikke gå i hovedtråden. To køer: «interaktiv» for det brukeren ser på
 * nå, og «bakgrunn» for historikk og følsomhet, så de ikke blokkerer hverandre.
 */
import { useEffect, useState } from 'react';
import type { Analyse, Analysevalg, Kjede, Sak, Saksvalg, Saksvurdering, Sammenligning, Sammenligningsvalg, Scenariosteg, Terskelsettvalg2, Terskelsettvurdering } from '@kindex/motor';
import type { Forespørsel, Funksjonsnavn, Svar } from './motorFunksjoner';
import { hash } from './format';
import type { Lasting } from './bruk';

type Kø = 'interaktiv' | 'bakgrunn';

interface Venter {
  ok: (v: unknown) => void;
  feil: (e: Error) => void;
}

class Arbeider {
  private worker: Worker | null = null;
  private neste = 1;
  private venter = new Map<number, Venter>();

  private start(): Worker {
    if (this.worker) return this.worker;
    const w = new Worker(new URL('./motor.worker.ts', import.meta.url), { type: 'module', name: 'kindex-motor' });
    w.onmessage = (e: MessageEvent<Svar>) => {
      const v = this.venter.get(e.data.id);
      if (!v) return;
      this.venter.delete(e.data.id);
      if (e.data.ok) v.ok(e.data.resultat);
      else v.feil(new Error(e.data.feil));
    };
    w.onerror = (e) => {
      e.preventDefault();
      const feil = new Error(`Regnemotoren stoppet: ${e.message || 'ukjent feil'}`);
      for (const v of this.venter.values()) v.feil(feil);
      this.venter.clear();
      this.worker?.terminate();
      this.worker = null;
    };
    this.worker = w;
    return w;
  }

  kall(fn: Funksjonsnavn, args: unknown[]): Promise<unknown> {
    const id = this.neste++;
    return new Promise((ok, feil) => {
      this.venter.set(id, { ok, feil });
      const f: Forespørsel = { id, fn, args };
      this.start().postMessage(f);
    });
  }
}

const arbeidere: Partial<Record<Kø, Arbeider>> = {};

async function kallDirekte(fn: Funksjonsnavn, args: unknown[]): Promise<unknown> {
  const m = await import('./motorFunksjoner');
  // La hovedtråden puste før et tungt kall.
  await new Promise((r) => setTimeout(r, 0));
  return m.kjorFunksjon(fn, args);
}

const MAKS_CACHE = 80;
const cache = new Map<string, Promise<unknown>>();

/** Kaller en motorfunksjon. Samme nøkkel gir samme svar fra cachen. */
export function kall<R>(fn: Funksjonsnavn, args: unknown[], valg: { kø?: Kø; nokkel?: string } = {}): Promise<R> {
  const nokkel = `${fn}:${valg.nokkel ?? hash(JSON.stringify(args))}`;
  const fins = cache.get(nokkel);
  if (fins) {
    // Flytt bakerst (sist brukt).
    cache.delete(nokkel);
    cache.set(nokkel, fins);
    return fins as Promise<R>;
  }
  const kø = valg.kø ?? 'interaktiv';
  let p: Promise<unknown>;
  if (typeof Worker === 'undefined') p = kallDirekte(fn, args);
  else p = (arbeidere[kø] ??= new Arbeider()).kall(fn, args);
  p = p.catch((e: unknown) => {
    cache.delete(nokkel);
    throw e;
  });
  cache.set(nokkel, p);
  while (cache.size > MAKS_CACHE) cache.delete(cache.keys().next().value!);
  return p as Promise<R>;
}

export function analyser(kjede: Kjede, valg: Analysevalg = {}, opt: { kø?: Kø; nokkel?: string } = {}): Promise<Analyse> {
  return kall<Analyse>('analyser', [kjede, valg], {
    ...opt,
    nokkel: opt.nokkel ? `${opt.nokkel}:${hash(JSON.stringify(valg))}` : undefined,
  });
}

export function sammenlign(f: Kjede, e: Kjede, valg: Sammenligningsvalg = {}): Promise<Sammenligning> {
  return kall<Sammenligning>('sammenlign', [f, e, valg]);
}

/** Kindex-beslutningen og nøkkeltallene for en sak (saksbiblioteket). */
export function vurderSak(sak: Sak, valg: Saksvalg = {}): Promise<Saksvurdering> {
  return kall<Saksvurdering>('vurderSak', [sak, valg], { nokkel: `${sak.id}:${hash(JSON.stringify([sak, valg]))}` });
}

/** Saken under hvert terskelsett, med Kindex-beslutningen per sett (motoren: vurderEtterTerskelsett). */
export function vurderEtterTerskelsett(sak: Sak, valg: Terskelsettvalg2 = {}): Promise<Terskelsettvurdering> {
  return kall<Terskelsettvurdering>('vurderEtterTerskelsett', [sak, valg], { kø: 'bakgrunn', nokkel: `${sak.id}:${hash(JSON.stringify([sak, valg]))}` });
}

/** Et scenario på et marked under hvert terskelsett (motoren: vurderScenarioEtterTerskelsett). */
export function vurderScenarioEtterTerskelsett(kjede: Kjede, steg: Scenariosteg[], valg: Terskelsettvalg2 = {}): Promise<Terskelsettvurdering> {
  return kall<Terskelsettvurdering>('vurderScenarioEtterTerskelsett', [kjede, steg, valg], { kø: 'bakgrunn' });
}

/**
 * Kjører et motorkall når nøkkelen endres. Nøkkelen bør være stabil (f.eks. en hash av inndataene).
 * Returnerer forrige resultat mens et nytt regnes (`forrige`), så siden ikke blinker.
 */
export function useMotor<T>(nokkel: string | null, fn: () => Promise<T>): Lasting<T> & { forrige?: T } {
  const [tilstand, settTilstand] = useState<Lasting<T> & { forrige?: T }>({ status: 'laster' });
  useEffect(() => {
    if (nokkel === null) return;
    let aktiv = true;
    settTilstand((t) => ({ status: 'laster', forrige: t.status === 'ok' ? t.data : t.forrige }));
    fn().then(
      (data) => aktiv && settTilstand({ status: 'ok', data }),
      (e: unknown) => aktiv && settTilstand({ status: 'feil', feil: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      aktiv = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nokkel]);
  return tilstand;
}
