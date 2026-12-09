import type { Tallklasse } from '@kindex/motor';
import { useT } from '../i18n';

export function Merkelapp({ klasse }: { klasse: Tallklasse }) {
  const o = useT();
  return (
    <span className={`merkelapp ${klasse}`} title={o.tallklasse.hjelp[klasse]}>
      {o.tallklasse[klasse]}
    </span>
  );
}

export function NedreGrense() {
  const o = useT();
  return (
    <span className="merkelapp grense" title={o.tallklasse.nedreGrenseHjelp}>
      {o.tallklasse.nedreGrense}
    </span>
  );
}
