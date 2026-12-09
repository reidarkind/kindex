import type { Tall as TallT } from '@kindex/motor';
import { useForklar, erMarkup } from './Forklaring';
import { visIntervall, type Visningsvalg } from '../lib/format';
import { useSprak, useT } from '../i18n';
import { forklaringPa } from '../lib/sprakMotor';

interface Props extends Visningsvalg {
  tall: TallT | null | undefined;
  /** Hva tallet gjelder, vises i dialogen. */
  kontekst?: string;
  /** Tekst når tallet mangler. */
  mangler?: string;
}

/** Et klikkbart tall. Klikk åpner forklaringen: formel, sats, status og forutsetning. */
export function Tall({ tall, kontekst, mangler = '–', ...visning }: Props) {
  const forklar = useForklar();
  const o = useT();
  const { sprak } = useSprak();
  if (!tall)
    return (
      <span className="dempet" title={o.felles.ikkeRegnet}>
        {mangler}
      </span>
    );
  const f = forklaringPa(tall.forklaring, sprak);
  const markup = erMarkup(tall.forklaring);
  const tekst = `${markup ? '≥ ' : ''}${visIntervall(tall.verdi, visning)}`;
  return (
    <button
      type="button"
      className={`tallknapp klasse-${tall.klasse}`}
      onClick={() => forklar({ tall, forklaring: tall.forklaring, visning, kontekst })}
      aria-label={`${f.navn}${kontekst ? `, ${kontekst}` : ''}: ${tekst}. ${o.forklaring.visForklaring}`}
      title={`${f.navn} – ${o.forklaring.klikkHjelp}`}
    >
      {tekst}
    </button>
  );
}
