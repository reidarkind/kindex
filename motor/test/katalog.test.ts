/**
 * Kjører analysen på alle kjedefilene i katalogen (web/public/katalog, bare lesing) for å sikre
 * at ingenting krasjer, at koblingene består kontrollen og at ytelsen er grei.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { analyser, type Katalog, type Kjede } from '../src/index.js';

const mappe = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'public', 'katalog');
/**
 * Kjente avvik i katalogdataene der motoren skal si fra i stedet for å gi tall. Tom nå: mobil 2015
 * og 2016 ga tidligere `ingen_tillatt_kobling` fordi Telia-aggregatet (med Phonero, som var MVNO på
 * Telenors nett til 2017) var bundet til Telia-nettet. data/bygg/mobil.py åpner nå den lenken.
 */
const KJENTE_DATAFEIL = new Set<string>();
const finnes = existsSync(join(mappe, 'index.json'));

describe.skipIf(!finnes)('Katalogen', () => {
  const katalog: Katalog = finnes ? JSON.parse(readFileSync(join(mappe, 'index.json'), 'utf8')) : { versjon: 1, generert: '', kjeder: [] };
  for (const kk of katalog.kjeder)
    for (const { aar, fil } of kk.aar)
      it(`${kk.id} ${aar}`, () => {
        const kjede: Kjede = JSON.parse(readFileSync(join(mappe, fil), 'utf8'));
        const t0 = performance.now();
        const a = analyser(kjede);
        const ms = performance.now() - t0;
        if (process.env.KATALOG_LOGG)
          appendFileSync(
            process.env.KATALOG_LOGG,
            `${kk.id} ${aar}: ${a.status} ${ms.toFixed(0)} ms, it=${a.leddpar.map((p) => p.sinkhorn?.iterasjoner).join(',')} K=${JSON.stringify(a.kjedemal.K?.verdi)} friksjon=${JSON.stringify(a.nivaer.friksjon?.verdi)} realisert=${JSON.stringify(a.nivaer.realisert?.verdi)} varsler=${a.varsler.map((v) => v.kode).join('|')}\n`,
          );
        if (KJENTE_DATAFEIL.has(`${kk.id}/${aar}`)) {
          // Kjent avvik i katalogdataene: motoren skal si fra, ikke gi tall.
          expect(a.status).toBe('feil');
          expect(a.feil[0]!.kode).toBe('ingen_tillatt_kobling');
          expect(a.kjedemal.K).toBeNull();
          return;
        }
        expect(a.status, JSON.stringify(a.feil)).toBe('ok');
        expect(a.kjedemal.K).not.toBeNull();
        expect(JSON.parse(JSON.stringify(a)).versjon).toBe(1);
        expect(ms).toBeLessThan(5000);
      });
});
