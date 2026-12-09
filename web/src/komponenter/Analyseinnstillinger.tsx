import { Link } from 'react-router-dom';
import type { Analyse, Restantakelse } from '@kindex/motor';
import { egneSomSett, useInnstillinger } from '../lib/innstillinger';
import type { Lasting } from '../lib/bruk';
import { useSprak, useT } from '../i18n';
import { settPa } from '../lib/sprakMotor';

/** Valg som gjelder analysen på siden: restantakelse og (globalt) terskelsett. */
export function Analyseinnstillinger({
  restantakelse,
  onRestantakelse,
  harRest,
}: {
  restantakelse: Restantakelse | '';
  onRestantakelse: (r: Restantakelse | '') => void;
  harRest: boolean;
}) {
  const o = useT();
  const { sprak } = useSprak();
  const inn = useInnstillinger();
  const sett = [...inn.terskelsett.map((s) => settPa(s, sprak).navn), ...(inn.brukEgne ? [egneSomSett(inn.egne, o).navn] : [])];
  return (
    <div className="innstillinger">
      {harRest && (
        <label>
          {o.innstillinger.rest}{' '}
          <select value={restantakelse} onChange={(e) => onRestantakelse(e.target.value as Restantakelse | '')}>
            <option value="">{o.innstillinger.somAngitt}</option>
            {Object.entries(o.restantakelse).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      <span>
        {o.innstillinger.terskelsett}: {sett.join(', ')} · <Link to="/grenseverdier">{o.innstillinger.endre}</Link>
      </span>
    </div>
  );
}

export function Analysestatus({ tilstand }: { tilstand: Lasting<Analyse> & { forrige?: Analyse } }) {
  const o = useT();
  if (tilstand.status === 'laster')
    return (
      <p className="laster" role="status">
        {o.innstillinger.regner}
      </p>
    );
  if (tilstand.status === 'feil')
    return (
      <p className="feil" role="alert">
        {o.innstillinger.motorFeil(tilstand.feil)}
      </p>
    );
  return null;
}
