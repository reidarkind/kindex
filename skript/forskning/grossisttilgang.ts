/**
 * Grossisttilgang for uavhengige dagligvarebutikker: K, h_t og I_t på dagligvarekjeden 2025
 * med og uten stengte lenker fra Rema Distribusjon og Coop Norge Handel, og med og uten en
 * importvei. Notat: docs/forskning/grossisttilgang_uavhengige.md.
 *
 * Kjør fra repoet (esbuild ligger i rotens node_modules):
 *   npx esbuild skript/forskning/grossisttilgang.ts --bundle --platform=node --format=esm \
 *     --outfile=/tmp/grossisttilgang.mjs && node /tmp/grossisttilgang.mjs   (fra repoets rot)
 *
 * Endrer ikke katalogen. Leser web/public/katalog/dagligvare/2025.json og legger scenariene på en kopi.
 */
import { readFileSync } from 'node:fs';
import { analyser, sammenlign, type Kjede, type Tall, type Tilgang } from '../../motor/src/index.js';

// Stien er relativ til repoets rot (kjør fra roten).
const KATALOG = 'web/public/katalog/dagligvare/2025.json';
const base = JSON.parse(readFileSync(KATALOG, 'utf8')) as Kjede;

const klon = (k: Kjede): Kjede => JSON.parse(JSON.stringify(k)) as Kjede;
const p = (t: Tall | null | undefined): string => {
  if (!t) return '–';
  const v = t.verdi;
  const f = (x: number | null | undefined) => (x === null || x === undefined ? '?' : x.toFixed(4));
  return v.punkt !== undefined ? `${f(v.punkt)} [${f(v.lav)}, ${f(v.hoy)}]` : `[${f(v.lav)}, ${f(v.hoy)}]`;
};

interface Valg {
  /** Andelen til de uavhengige på kjedeleddet. */
  su: number;
  /** Rema Distribusjon og Coop Norge Handel stengt mot de uavhengige (dagens praksis ifølge eieren). */
  stengt: boolean;
  /**
   * Hvordan de uavhengiges innkjøp fordeler seg på grossistleddet (summerer til 1). Volumet legges
   * til grossistens andel, så marginalene på grossistleddet følger strømmen.
   */
  fordeling: { asko: number; coop?: number; rema?: number; import?: number };
}

/** Bygger kjeden med de uavhengige som aktør på kjedeleddet. */
function medUavhengige({ su, stengt, fordeling }: Valg): Kjede {
  const k = klon(base);
  const [, gross, kjede] = k.ledd as [Kjede['ledd'][0], Kjede['ledd'][0], Kjede['ledd'][0]];
  // Kjedeleddet: de fire skaleres med (1 − su), de uavhengige får su.
  for (const a of kjede.aktorer) a.andel *= 1 - su;
  kjede.aktorer.push({ id: 'uavhengige', navn: 'Uavhengige butikker', andel: su });
  // Grossistleddet: hver grossist beholder egen kjedes andel (skalert) og får sin del av de uavhengiges innkjøp.
  for (const a of gross.aktorer) a.andel *= 1 - su;
  const legg = (id: string, x = 0) => {
    const a = gross.aktorer.find((g) => g.id === id)!;
    a.andel += su * x;
  };
  legg('asko', fordeling.asko);
  legg('coop-grossist', fordeling.coop);
  legg('rema-distribusjon', fordeling.rema);
  const imp = su * (fordeling.import ?? 0);
  if (imp > 0) gross.aktorer.push({ id: 'import', navn: 'Import (svensk grossist)', andel: imp });
  // Leverandør → import: importen kjøper fra utenlandske kilder, som ligger i leverandørleddets
  // uobserverte rest. Ingen stengte lenker der.
  const t1: Tilgang[] = k.leddpar.find((x) => x.t === 1)!.tilgang;
  if (stengt) {
    t1.push({ fra: 'coop-grossist', til: 'uavhengige', verdi: 0, type: 'annet' });
    t1.push({ fra: 'rema-distribusjon', til: 'uavhengige', verdi: 0, type: 'annet' });
  }
  // Kjedebutikkene kjøper ikke via svensk grossist.
  if (imp > 0) for (const c of ['ng', 'coop', 'rema', 'bunnpris']) t1.push({ fra: 'import', til: c, verdi: 0, type: 'annet' });
  return k;
}

function rad(navn: string, k: Kjede) {
  const a = analyser(k);
  if (a.status !== 'ok') {
    console.log(navn.padEnd(46), 'FEIL', a.feil.map((f) => f.kode).join('; '));
    return;
  }
  const l = a.ledd;
  const par = a.leddpar[1]!;
  const dode = par.dodeLenker.map((d) => `${d.fra}→${d.til}`);
  const u = par.perKunde.find((x) => x.id === 'uavhengige');
  console.log(
    `${navn.padEnd(46)} K=${p(a.kjedemal.K)}  h1=${p(l[1]!.h)}  I1=${p(l[1]!.I)}  I0=${p(l[0]!.I)}` +
      (u ? `  HHI-kunde(uavh)=${p(u.hhi)}` : '') +
      (dode.length ? `  døde: ${dode.join(', ')}` : ''),
  );
}

function sml(navn: string, f: Kjede, e: Kjede) {
  const s = sammenlign(f, e);
  if (s.status !== 'ok') return console.log('  Δ', navn, 'FEIL', s.feil.map((x) => x.kode).join('; '));
  const l1 = s.ledd[1]!;
  console.log(`  Δ ${navn.padEnd(42)} ΔK=${p(s.deltaK)}  Δh1=${p(l1.deltah)}  ΔI1=${p(l1.deltaI)}`);
}

console.log('Dagligvare 2025 fra katalogen, ingen uavhengige:');
rad('katalog 2025', base);
for (const su of [0.002, 0.01, 0.03]) {
  console.log(`\nUavhengige med andel ${su} på kjedeleddet (import = 20 % av innkjøpene der den er med):`);
  const iDag = medUavhengige({ su, stengt: true, fordeling: { asko: 1 } });
  const aapenSamme = medUavhengige({ su, stengt: false, fordeling: { asko: 1 } });
  const aapenSpredt = medUavhengige({ su, stengt: false, fordeling: { asko: 1 / 3, coop: 1 / 3, rema: 1 / 3 } });
  const stengtSpredt = medUavhengige({ su, stengt: true, fordeling: { asko: 1 / 3, coop: 1 / 3, rema: 1 / 3 } });
  const iDagImp = medUavhengige({ su, stengt: true, fordeling: { asko: 0.8, import: 0.2 } });
  const aapenSpredtImp = medUavhengige({ su, stengt: false, fordeling: { asko: 0.8 / 3, coop: 0.8 / 3, rema: 0.8 / 3, import: 0.2 } });
  rad('A i dag: stengt, alt via ASKO', iDag);
  rad('B forskrift, volumet fortsatt via ASKO', aapenSamme);
  rad('C forskrift, volumet spredt likt på tre', aapenSpredt);
  rad('C* stengt, men volumet spredt (motsigelse)', stengtSpredt);
  rad('D i dag med import', iDagImp);
  rad('E forskrift spredt, med import', aapenSpredtImp);
  sml('A → B (bare åpne lenkene)', iDag, aapenSamme);
  sml('A → C (åpne og flytte volum)', iDag, aapenSpredt);
  sml('A → D (legge til importveien)', iDag, iDagImp);
  sml('A → E (begge)', iDag, aapenSpredtImp);
}
