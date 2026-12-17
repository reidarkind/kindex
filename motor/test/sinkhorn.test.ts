/**
 * Sinkhorn med Newton-fase (regnemotoren pkt. 3). Dårlig betingede koblinger, der den vanlige
 * iterasjonen trenger hundretusener av runder, skal løses raskt og bestå kontrollen mot A9.
 * Sikringen skal avvise Newton når det ikke finnes noen kobling på produktform.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { analyser, kontrollerA9, sinkhorn, type Kjede } from '../src/index.js';
import { prng } from './hjelp.js';

/**
 * Nesten mettet delmengde: selger 0 (andel 0,3) når kunde 0 (andel 0,3) og kunde 2, selger 1
 * (andel 1e-6) er åpen mot alle. Bare 1e-6 kan gå utenom, så koblingen er nesten delt i to, og
 * den andre singulærverdien ligger like under 1. Som selger 36 / kunde 30 i torsk 2019.
 */
const r = [0.3, 1e-6, 0.7 - 1e-6];
const c = [0.3, 0.4, 0.3];
const B = [0.003, 0, 1, 1, 1, 1, 0, 1, 1];

describe('Sinkhorn', () => {
  it('dårlig betinget: vanlig iterasjon når ikke målet på 5000 runder, Newton-fasen gjør det', () => {
    const ren = sinkhorn(B, r, c, 1e-12, 5000, { newton: false });
    expect(ren.iterasjoner).toBe(5000);
    expect(ren.maksAvvik).toBeGreaterThan(1e-9);
    expect(kontrollerA9(B, r, c, ren.u, ren.v, ren.P).ok).toBe(false);

    const sk = sinkhorn(B, r, c, 1e-12, 5000);
    expect(sk.newtonSteg).toBeGreaterThan(0);
    expect(sk.iterasjoner).toBeLessThan(1000);
    expect(sk.maksAvvik).toBeLessThan(1e-12);
    expect(kontrollerA9(B, r, c, sk.u, sk.v, sk.P).ok).toBe(true);
    // Samme kobling som den vanlige iterasjonen gir når den får gå lenge nok (A5: den er entydig).
    const lang = sinkhorn(B, r, c, 1e-13, 5_000_000, { newton: false });
    expect(lang.iterasjoner).toBeGreaterThan(100_000);
    for (let k = 0; k < B.length; k++) expect(Math.abs(sk.P[k]! - lang.P[k]!)).toBeLessThan(1e-11);
  });

  it('sikring: uten kobling på produktform (død lenke ikke fjernet) avvises Newton, og svaret er som før', () => {
    // Eksempelet i tillegg A.2: selger 2 kan bare levere til kunde 2, så lenken (1, 2) er død.
    const Bd = [1, 1, 0, 1];
    const h = [0.5, 0.5];
    const med = sinkhorn(Bd, h, h, 1e-12, 5000);
    const uten = sinkhorn(Bd, h, h, 1e-12, 5000, { newton: false });
    expect(med.newtonSteg).toBe(0);
    expect(Array.from(med.P)).toEqual(Array.from(uten.P));
    expect(Array.from(med.u)).toEqual(Array.from(uten.u));
    for (const x of [...med.u, ...med.v]) expect(Number.isFinite(x) && x > 0).toBe(true);
    expect(kontrollerA9(Bd, h, h, med.u, med.v, med.P).ok).toBe(false);
  });

  it('tilfeldige koblinger: samme svar med og uten Newton-fasen', () => {
    const rnd = prng(11);
    let medNewton = 0;
    for (let k = 0; k < 60; k++) {
      const n = 3 + Math.floor(rnd() * 12);
      const m = 3 + Math.floor(rnd() * 12);
      // Positiv flyt på et tilfeldig mønster gir tillatte marginaler; vektene spenner mange dekader.
      const F = Array.from({ length: n * m }, () => (rnd() < 0.4 ? Math.exp(-20 * rnd()) : 0));
      for (let i = 0; i < n; i++) F[i * m + (i % m)] = 1;
      for (let j = 0; j < m; j++) F[(j % n) * m + j] = 1;
      const tot = F.reduce((a, b) => a + b, 0);
      const rr = Array.from({ length: n }, (_, i) => F.slice(i * m, (i + 1) * m).reduce((a, b) => a + b, 0) / tot);
      const cc = Array.from({ length: m }, (_, j) => F.reduce((s, x, q) => (q % m === j ? s + x : s), 0) / tot);
      const Bk = F.map((x) => (x > 0 ? Math.exp(-15 * rnd()) : 0));
      const a = sinkhorn(Bk, rr, cc, 1e-12, 20000);
      const b = sinkhorn(Bk, rr, cc, 1e-12, 2_000_000, { newton: false });
      if (a.newtonSteg > 0) medNewton++;
      expect(kontrollerA9(Bk, rr, cc, a.u, a.v, a.P).ok).toBe(true);
      if (b.maksAvvik <= 1e-12) for (let q = 0; q < n * m; q++) expect(Math.abs(a.P[q]! - b.P[q]!)).toBeLessThan(1e-10);
    }
    expect(medNewton).toBeGreaterThan(0);
  });
});

const fil = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'public', 'katalog', 'torsk', '2019.json');

describe.skipIf(!existsSync(fil))('Torsk 2019 (katalogen)', () => {
  it('friksjonsnivået konvergerer og består kontrollen', () => {
    const hel: Kjede = JSON.parse(readFileSync(fil, 'utf8'));
    // Bare fartøy → kjøper, der strømmene er observert. Det anslåtte eksportleddet har ingen strømmer,
    // og da regner motoren ikke K på friksjonsnivå for hele kjeden.
    const kjede: Kjede = { ...hel, ledd: hel.ledd.slice(0, 2), leddpar: hel.leddpar.slice(0, 1) };
    const t0 = performance.now();
    const a = analyser(kjede);
    const ms = performance.now() - t0;
    expect(a.status, JSON.stringify(a.feil)).toBe('ok');
    expect(a.varsler.map((v) => v.kode)).not.toContain('ikke_konvergert');
    expect(a.nivaer.friksjon).not.toBeNull();
    // Etter at lageret Vesterålen Shipping regnes som uobservert kjøper (desember 2026); før 5,670519720302.
    expect(a.nivaer.friksjon!.verdi.punkt).toBeCloseTo(6.519466197442, 9);
    expect(ms).toBeLessThan(2000);
  });
});
