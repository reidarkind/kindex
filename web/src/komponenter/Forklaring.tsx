import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ForklaringId } from '@kindex/motor/forklaringer';
import type { Tall } from '@kindex/motor';
import { Dialog } from './Dialog';
import { Tex } from './Tex';
import { Merkelapp } from './Merkelapp';
import { visIntervall, type Visningsvalg } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { forklaringPa } from '../lib/sprakMotor';
import { notasjon } from './Notasjon';

export interface ForklaringVisning {
  tall?: Tall;
  forklaring: ForklaringId;
  visning?: Visningsvalg;
  /** Hva tallet gjelder, f.eks. «Grossist». */
  kontekst?: string;
}

const Ctx = createContext<(v: ForklaringVisning) => void>(() => {});

export const useForklar = () => useContext(Ctx);

export function erMarkup(id: string): boolean {
  return id.startsWith('markup_') || id.startsWith('kjede_cournot') || id === 'delta_markup';
}

export function ForklaringInnhold({ v }: { v: ForklaringVisning }) {
  const o = useT();
  const { sprak } = useSprak();
  const f = forklaringPa(v.forklaring, sprak);
  const anker = f.anker;
  const klasse = v.tall?.klasse ?? f.klasse;
  return (
    <div className="forklaring">
      <p className="forklaring-klasse">
        <Merkelapp klasse={klasse} /> {erMarkup(v.forklaring) && <strong>{o.forklaring.nedreGrenseIkkeAnslag}</strong>}
      </p>
      {v.tall && (
        <p className="forklaring-verdi">
          {v.kontekst && <span className="dempet">{v.kontekst}: </span>}
          <strong>
            {erMarkup(v.forklaring) ? '≥ ' : ''}
            {visIntervall(v.tall.verdi, v.visning)}
          </strong>
          {f.enhet && <span className="dempet"> ({f.enhet})</span>}
          {v.tall.verdi.lav !== v.tall.verdi.hoy && (
            <span className="dempet"> {o.forklaring.intervall}</span>
          )}
        </p>
      )}
      {v.tall?.merknad && <p className="dempet">{notasjon(v.tall.merknad)}</p>}
      <p>{notasjon(f.beskrivelse)}</p>
      <h3>{o.forklaring.formel}</h3>
      <Tex latex={f.latex} tekst={f.formel} blokk />
      <dl className="forklaring-fakta">
        <dt>{o.forklaring.sats}</dt>
        <dd>
          {anker ? (
            <Link to={{ pathname: '/metode', hash: anker }}>{f.sats}</Link>
          ) : (
            <>
              {f.sats} <span className="dempet">{o.forklaring.regnemotor}</span>
            </>
          )}
        </dd>
        <dt>{o.forklaring.status}</dt>
        <dd>{o.forklaring.statusnavn[f.status]}</dd>
        {f.lean.length > 0 && (
          <>
            <dt>{o.forklaring.lean}</dt>
            <dd>
              {f.lean.map((n, i) => (
                <span key={n}>
                  {i > 0 && ', '}
                  <code>{n}</code>
                </span>
              ))}
            </dd>
          </>
        )}
        <dt>{o.forklaring.forutsetning}</dt>
        <dd>{notasjon(f.forutsetning)}</dd>
        {f.enhet && (
          <>
            <dt>{o.forklaring.enhet}</dt>
            <dd>{f.enhet}</dd>
          </>
        )}
      </dl>
    </div>
  );
}

export function ForklaringTilbyder({ children }: { children: ReactNode }) {
  const [vis, settVis] = useState<ForklaringVisning | null>(null);
  const { sprak } = useSprak();
  const lukk = useCallback(() => settVis(null), []);
  const åpne = useCallback((v: ForklaringVisning) => settVis(v), []);
  const verdi = useMemo(() => åpne, [åpne]);
  return (
    <Ctx.Provider value={verdi}>
      {children}
      {vis && (
        <Dialog tittel={notasjon(forklaringPa(vis.forklaring, sprak).navn)} onLukk={lukk}>
          <ForklaringInnhold v={vis} />
        </Dialog>
      )}
    </Ctx.Provider>
  );
}
