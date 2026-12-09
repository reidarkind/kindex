/**
 * Ufullstendige data (regnemotoren pkt. 10; grunnlagsartikkelen del 9, sats 14 og 15).
 *
 * Den uobserverte resten r = 1 − c på et ledd føres som én samlet aktør i koblingen, åpen mot
 * alle. Restens egen sammensetning q er ukjent. Alle mål motoren regner er affine i to tall
 * per ledd: entropien X = H(q) og HHI-en Y = Σ q². Splittes resten i del-aktører med samme
 * tilgang, får de proporsjonale rader og kolonner i den strukturelle koblingen, og da gjelder
 *
 *   H_t      = H_t(samlet) + r_t·X_t          HHI_t        = Σ_obs s² + r_t²·Y_t
 *   h_t      = h_t(samlet) + r_t·X_t          HHI^kunde_t  = a + b·Y_t
 *   g_t      = g_t(samlet) + r_{t+1}·X_{t+1}  HHI^kjøper_t = a + b·Y_{t+1}
 *   I_t      = I_t(samlet)
 *
 * X og Y avgrenses av sats 14 og 15, og punktverdien følger restantakelsen.
 */
import type { Ledd, Restantakelse } from './modell.js';
import { entropi, hhi } from './entropi.js';
import type { Restparametre } from './tall.js';
import { tx, type Sprak } from './sprak.js';

export interface Restoppsett {
  /** Observerte andeler, i aktørrekkefølge. */
  andeler: number[];
  /** Dekningsgraden c. */
  dekning: number;
  params: Restparametre;
  restantakelse: Restantakelse;
  varsler: string[];
}

const TOL = 1e-9;

/** HHI-intervallet i sats 14. `storsteObservert` gir m = minste observerte andel, ellers m = r. */
export function hhiIntervall(observert: number[], storsteObservert = false): { lav: number; hoy: number } {
  const c = observert.reduce((a, b) => a + b, 0);
  const r = Math.max(0, 1 - c);
  const m = storsteObservert && observert.length ? Math.min(...observert) : r;
  const lav = hhi(observert);
  return { lav, hoy: lav + Math.min(m, r) * r };
}

/**
 * Entropi-intervallet i sats 15. `uobservertTak` er taket N på antall uobserverte aktører;
 * uten tak er øvre grense uendelig.
 */
export function entropiIntervall(
  observert: number[],
  storsteObservert = false,
  uobservertTak?: number,
): { lav: number; hoy: number } {
  const c = observert.reduce((a, b) => a + b, 0);
  const r = Math.max(0, 1 - c);
  const Hobs = entropi(observert);
  if (r <= TOL) return { lav: Hobs, hoy: Hobs };
  const m = storsteObservert && observert.length ? Math.min(...observert) : r;
  const lav = Hobs + r * Math.log(1 / Math.min(m, r));
  const hoy = uobservertTak === undefined ? Infinity : Hobs + r * Math.log(uobservertTak / r);
  return { lav, hoy: Math.max(lav, hoy) };
}

/** Punktanslaget for HHI når resten har samme fordeling som de observerte: Σ s² + r²·Σ (s/c)². */
export function hhiPunktSomObservert(observert: number[]): number {
  const c = observert.reduce((a, b) => a + b, 0);
  const r = Math.max(0, 1 - c);
  return hhi(observert) + r * r * hhi(observert.map((s) => s / c));
}

/** Setter opp restparametrene for et ledd. */
export function restoppsett(ledd: Ledd, overstyrAntakelse?: Restantakelse, sprak?: Sprak): Restoppsett {
  const varsler: string[] = [];
  const v = tx(sprak);
  let andeler = ledd.aktorer.map((a) => a.andel);
  let c = andeler.reduce((a, b) => a + b, 0);
  if (c > 1 + 1e-6)
    varsler.push(
      v(
        `Andelene på ${ledd.navn} summerer til ${c.toFixed(4)}; de er skalert ned til sum 1 (avrunding i kildene).`,
        `The shares at ${ledd.navn} sum to ${c.toFixed(4)}; they have been scaled down to sum 1 (rounding in the sources).`,
      ),
    );
  if (c > 1 - 1e-6 && c !== 1) {
    andeler = andeler.map((s) => s / c);
    c = 1;
  }
  if (ledd.dekningsgrad !== undefined && Math.abs(ledd.dekningsgrad - c) > 1e-6)
    varsler.push(
      v(
        `Oppgitt dekningsgrad ${ledd.dekningsgrad} avviker fra summen av andelene ${c.toFixed(6)}; motoren bruker summen.`,
        `The stated coverage ${ledd.dekningsgrad} differs from the sum of the shares ${c.toFixed(6)}; the engine uses the sum.`,
      ),
    );
  const r = c >= 1 ? 0 : 1 - c;
  const antakelse: Restantakelse = overstyrAntakelse ?? ledd.restantakelse ?? 'som_observert';
  const nObs = andeler.filter((s) => s > 0).length;
  if (r <= TOL) {
    return {
      andeler,
      dekning: 1,
      params: { r: 0, X: { lav: 0, hoy: 0, punkt: 0 }, Y: { lav: 0, hoy: 0, punkt: 0 } },
      restantakelse: antakelse,
      varsler,
    };
  }
  const obsPos = andeler.filter((s) => s > 0);
  const mObs = obsPos.length ? Math.min(...obsPos) : r;
  const mm = ledd.storsteObservert ? Math.min(mObs, r) : r;
  // Sats 14: Y ∈ [0, min(m, r)/r]. Sats 15: X ∈ [ln(r/min(m, r)), ln N].
  const Yhoy = mm / r;
  const Xlav = Math.log(r / mm);
  let Xhoy = Infinity;
  let Nu: number | undefined;
  if (ledd.antallTak !== undefined) {
    Nu = ledd.antallTak - nObs;
    if (Nu < 1) {
      varsler.push(
        v(
          `Taket på antall aktører (${ledd.antallTak}) er ikke større enn antallet observerte (${nObs}), men resten er ${r.toFixed(4)}. Taket ignoreres.`,
          `The cap on the number of actors (${ledd.antallTak}) is not larger than the number observed (${nObs}), but the unobserved remainder is ${r.toFixed(4)}. The cap is ignored.`,
        ),
      );
      Nu = undefined;
    } else {
      Xhoy = Math.log(Nu);
      if (Xhoy < Xlav) {
        varsler.push(
          v(
            `Taket på antall aktører er for lavt til at ingen uobservert aktør er større enn den minste observerte; øvre entropigrense settes lik nedre.`,
            `The cap on the number of actors is too low for no unobserved actor to be larger than the smallest observed one; the upper entropy bound is set equal to the lower.`,
          ),
        );
        Xhoy = Xlav;
      }
    }
  }
  let Xp: number | undefined;
  let Yp: number;
  switch (antakelse) {
    case 'atomistisk':
      Yp = 0;
      Xp = Nu === undefined ? undefined : Math.log(Nu);
      if (Nu === undefined)
        varsler.push(
          v(
            'Atomistisk rest uten tak på antall aktører: entropien er ubegrenset, og punktanslaget for entropimålene mangler.',
            'Atomistic remainder without a cap on the number of actors: the entropy is unbounded, and there is no point estimate for the entropy measures.',
          ),
        );
      break;
    case 'en_aktor': {
      // Én aktør med hele resten; er de største observert, så få aktører som mulig, hver ≤ m.
      const k = Math.floor(r / mm + 1e-12);
      const rest = Math.max(0, r - k * mm);
      const q = [...new Array<number>(k).fill(mm / r), ...(rest > TOL ? [rest / r] : [])];
      Yp = hhi(q);
      Xp = entropi(q);
      break;
    }
    case 'som_observert': {
      if (c <= 0) {
        Yp = 1;
        Xp = 0;
        varsler.push(
          v(
            'Ingen observerte andeler; restantakelsen «som observert» kan ikke brukes, og resten regnes som én aktør.',
            'No observed shares; the remainder assumption “as observed” cannot be used, and the remainder is treated as one actor.',
          ),
        );
        break;
      }
      const q = andeler.map((s) => s / c);
      Yp = hhi(q);
      Xp = entropi(q);
      break;
    }
  }
  const klem = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
  if (Yp > Yhoy + TOL || Yp < -TOL || (Xp !== undefined && (Xp < Xlav - TOL || Xp > Xhoy + TOL)))
    varsler.push(
      v(
        `Restantakelsen «${antakelse}» gir et punktanslag utenfor intervallet i sats 14–15; punktet er flyttet inn i intervallet.`,
        `The remainder assumption “${antakelse}” gives a point estimate outside the interval in Theorems 14–15; the point has been moved into the interval.`,
      ),
    );
  return {
    andeler,
    dekning: c,
    params: {
      r,
      X: { lav: Xlav, hoy: Xhoy, ...(Xp === undefined ? {} : { punkt: klem(Xp, Xlav, Xhoy) }) },
      Y: { lav: 0, hoy: Yhoy, punkt: klem(Yp, 0, Yhoy) },
    },
    restantakelse: antakelse,
    varsler,
  };
}
