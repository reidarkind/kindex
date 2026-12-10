/**
 * Skriver saksbiblioteket: én JSON-fil per sak i web/public/saker/ og web/public/saker/index.json.
 *
 *   npx tsx data/saker/bygg.ts && npx tsx data/saker/kontroller.ts
 *
 * Sakene ligger i data/saker/saker/<id>.ts som `Sak`, så `npx tsc -p data/saker` kontrollerer typen.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Sak, Sakskatalog } from '../../motor/src/modell.js';
import { kjedekort } from './hjelp.js';
import { kindexIEttertid, myndighetenIEttertid } from '../../motor/src/saksvurdering.js';
import { SAKER } from './saker/index.js';

const rot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const mappe = join(rot, 'web', 'public', 'saker');
mkdirSync(mappe, { recursive: true });

const sortert: Sak[] = [...SAKER].sort((a, b) => a.aar - b.aar || a.id.localeCompare(b.id));
for (const s of sortert) writeFileSync(join(mappe, `${s.id}.json`), JSON.stringify(s, null, 1) + '\n');

const katalog: Sakskatalog = {
  versjon: 1,
  generert: new Date().toISOString().replace(/\.\d{3}Z$/, '+00:00'),
  saker: sortert.map((s) => ({
    id: s.id,
    fil: `${s.id}.json`,
    tittel: s.tittel,
    myndighet: s.myndighet,
    aar: s.aar,
    land: s.land,
    sakstype: s.sakstype,
    utfall: s.utfall,
    ...(s.kindex ? { beslutning: s.kindex.beslutning } : {}),
    ...(s.etterpa
      ? {
          utvikling: s.etterpa.utvikling,
          ...(s.etterpa.omgjort ? { omgjort: true } : {}),
          myndighetenIEttertid: myndighetenIEttertid(s).dom,
          // kontroller.ts sjekker at beslutningen i filen er den motoren regner.
          ...(s.kindex ? { kindexIEttertid: kindexIEttertid(s, s.kindex.beslutning).dom } : {}),
        }
      : {}),
    ...(s.etterpa?.katalogkjede ? { katalogkjede: s.etterpa.katalogkjede } : {}),
    kjede: kjedekort(s),
  })),
};
writeFileSync(join(mappe, 'index.json'), JSON.stringify(katalog, null, 1) + '\n');
console.log(`Skrev ${sortert.length} saker til ${mappe}`);
