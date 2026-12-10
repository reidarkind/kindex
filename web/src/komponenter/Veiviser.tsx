import { useT } from '../i18n';
import { VEIVISERSTEG, settVeiviser, useVeiviser, type Veivisersteg } from '../lib/veiviser';

/**
 * Valgfri veiledning for det første markedet: fem korte steg fra ledd til første fusjon. Den kan
 * lukkes, og valget huskes. `onVis` tar brukeren til stedet i appen der steget gjøres.
 */
export function Veiviser({ onVis }: { onVis: (steg: Veivisersteg) => void }) {
  const o = useT();
  const v = o.veiviser;
  const { lukket, steg } = useVeiviser();
  if (lukket) return null;
  const n = VEIVISERSTEG.length;
  const id = VEIVISERSTEG[steg]!;
  return (
    <section className="veiviser panel" aria-labelledby="veiviser-t">
      <div className="veiviser-topp">
        <h2 id="veiviser-t">{v.tittel}</h2>
        <button type="button" className="lenkeknapp" onClick={() => settVeiviser({ lukket: true })}>
          {v.lukk}
        </button>
      </div>
      <ol className="veiviser-steg" aria-label={v.stegene}>
        {VEIVISERSTEG.map((s, i) => (
          <li key={s} className={i === steg ? 'aktiv' : i < steg ? 'ferdig' : undefined} aria-current={i === steg ? 'step' : undefined}>
            <button type="button" onClick={() => settVeiviser({ steg: i })}>
              <span className="veiviser-nr" aria-hidden="true">
                {i < steg ? '✓' : i + 1}
              </span>
              <span className="skjult">{v.stegNr(i + 1, n)}: </span>
              <span className="veiviser-stegnavn">{v.steg[s].tittel}</span>
              {i < steg && <span className="skjult"> ({v.ferdig})</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className="veiviser-innhold" role="status">
        <h3>
          {v.stegNr(steg + 1, n)}: {v.steg[id].tittel}
        </h3>
        <p>{v.steg[id].tekst}</p>
      </div>
      <div className="knapperad">
        <button type="button" onClick={() => onVis(id)}>
          {v.steg[id].vis}
        </button>
        <button type="button" className="sekundær" disabled={steg === 0} onClick={() => settVeiviser({ steg: steg - 1 })}>
          {v.forrige}
        </button>
        {steg < n - 1 ? (
          <button type="button" className="sekundær" onClick={() => settVeiviser({ steg: steg + 1 })}>
            {v.neste}
          </button>
        ) : (
          <button type="button" className="sekundær" onClick={() => settVeiviser({ lukket: true })}>
            {v.ferdigLukk}
          </button>
        )}
      </div>
    </section>
  );
}

/** Knapp som henter veiledningen tilbake etter at den er lukket. */
export function VisVeiviser() {
  const o = useT();
  const { lukket } = useVeiviser();
  if (!lukket) return null;
  return (
    <button type="button" className="sekundær" onClick={() => settVeiviser({ lukket: false, steg: 0 })}>
      {o.veiviser.visIgjen}
    </button>
  );
}
