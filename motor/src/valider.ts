/**
 * Validering av en kjede før analyse. Feil her stopper analysen; mindre avvik gis som varsler
 * underveis i analysen.
 */
import type { Kjede } from './modell.js';
import { REST_ID, type Melding } from './typer.js';
import { tx, type Sprak } from './sprak.js';

const TOL = 1e-6;
/** Største overskridelse av sum 1 som regnes som avrunding; andelene skaleres da ned med varsel. */
const AVRUNDING = 0.01;

/** Returnerer en liste med feil. Tom liste betyr at kjeden kan analyseres. */
export function valider(kjede: Kjede, sprak?: Sprak): Melding[] {
  const feil: Melding[] = [];
  const v = tx(sprak);
  const f = (kode: string, tekst: string, sted: { ledd?: number; leddpar?: number } = {}): void => {
    feil.push({ kode, tekst, ...sted });
  };
  if (!Array.isArray(kjede.ledd) || kjede.ledd.length === 0) {
    f('ingen_ledd', v('Kjeden har ingen ledd.', 'The chain has no stages.'));
    return feil;
  }
  const T = kjede.ledd.length;
  if (!Array.isArray(kjede.leddpar) || kjede.leddpar.length !== T - 1)
    f(
      'leddpar',
      v(
        `Kjeden har ${T} ledd og skal ha ${T - 1} leddpar, men har ${kjede.leddpar?.length ?? 0}.`,
        `The chain has ${T} stages and should have ${T - 1} stage pairs, but has ${kjede.leddpar?.length ?? 0}.`,
      ),
    );
  kjede.ledd.forEach((l, t) => {
    const ider = new Set<string>();
    let sum = 0;
    for (const a of l.aktorer ?? []) {
      if (a.id === REST_ID) f('aktor_id', v(`Id-en ${REST_ID} er reservert for den uobserverte resten.`, `The id ${REST_ID} is reserved for the unobserved remainder.`), { ledd: t });
      if (ider.has(a.id)) f('aktor_id', v(`Aktør-id ${a.id} forekommer flere ganger på ${l.navn}.`, `Actor id ${a.id} occurs more than once at ${l.navn}.`), { ledd: t });
      ider.add(a.id);
      if (!(a.andel >= 0 && a.andel <= 1)) f('andel', v(`Andelen til ${a.navn} på ${l.navn} må ligge mellom 0 og 1.`, `The share of ${a.navn} at ${l.navn} must lie between 0 and 1.`), { ledd: t });
      sum += a.andel;
    }
    if (sum > 1 + AVRUNDING)
      f(
        'andelssum',
        v(
          `Andelene på ${l.navn} summerer til ${sum.toFixed(4)}, over 1 (mer enn avrunding tillater).`,
          `The shares at ${l.navn} sum to ${sum.toFixed(4)}, above 1 (more than rounding allows).`,
        ),
        { ledd: t },
      );
    if (l.dekningsgrad !== undefined && !(l.dekningsgrad >= 0 && l.dekningsgrad <= 1 + TOL))
      f('dekningsgrad', v(`Dekningsgraden på ${l.navn} må ligge mellom 0 og 1.`, `The coverage at ${l.navn} must lie between 0 and 1.`), { ledd: t });
  });
  (kjede.leddpar ?? []).forEach((p, k) => {
    if (p.t !== k) f('leddpar', v(`Leddpar nummer ${k} har t = ${p.t}; forventet ${k}.`, `Stage pair number ${k} has t = ${p.t}; expected ${k}.`), { leddpar: k });
    for (const l of p.tilgang ?? [])
      if (!(l.verdi >= 0 && l.verdi <= 1))
        f(
          'tilgang',
          v(`Tilgangen ${l.fra} → ${l.til} har verdi ${l.verdi}; må ligge mellom 0 og 1.`, `Access ${l.fra} → ${l.til} has value ${l.verdi}; it must lie between 0 and 1.`),
          { leddpar: k },
        );
  });
  return feil;
}
