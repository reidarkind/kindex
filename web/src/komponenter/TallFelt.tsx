import { useEffect, useId, useState, type InputHTMLAttributes } from 'react';
import { useT } from '../i18n';
import { tallsprak } from '../lib/format';

/** Tolker et tall skrevet med komma eller punktum, med eller uten mellomrom. */
export function lesTall(tekst: string): number | null {
  const t = tekst.replace(/\s/g, '').replace(/−/g, '-').replace(',', '.');
  if (t === '') return null;
  const x = Number(t);
  return Number.isFinite(x) ? x : null;
}

function vis(x: number | null | undefined, desimaler: number): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return '';
  const t = String(Math.round(x * 10 ** desimaler) / 10 ** desimaler);
  return tallsprak().startsWith('en') ? t : t.replace('.', ',');
}

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  verdi: number | null | undefined;
  onEndre: (x: number | null) => void;
  /** Visningen multipliseres med skala (f.eks. 100 for prosent); verdien deles tilbake. */
  skala?: number;
  desimaler?: number;
  min?: number;
  max?: number;
}

/**
 * Tallfelt som godtar norsk desimalkomma. Verdien lagres når feltet forlates eller ved Enter.
 * Et ugyldig tall lagres ikke; feltet sier hva som er galt.
 */
export function TallFelt({ verdi, onEndre, skala = 1, desimaler = 4, min, max, className, ...rest }: Props) {
  const [tekst, settTekst] = useState(vis(verdi === null || verdi === undefined ? verdi : verdi * skala, desimaler));
  const [ugyldig, settUgyldig] = useState(false);
  const o = useT();
  const feilId = useId();
  const tekstAv = (x: number) => x.toLocaleString(o.locale);
  const feiltekst =
    lesTall(tekst) === null
      ? o.felles.ugyldigTall
      : min !== undefined && max !== undefined
        ? o.felles.tallMellom(tekstAv(min), tekstAv(max))
        : min !== undefined
          ? o.felles.tallMinst(tekstAv(min))
          : o.felles.tallHoyst(tekstAv(max ?? 0));
  useEffect(() => {
    settTekst(vis(verdi === null || verdi === undefined ? verdi : verdi * skala, desimaler));
  }, [verdi, skala, desimaler]);
  const lagre = () => {
    const x = lesTall(tekst);
    if (x === null) {
      settUgyldig(false);
      if (tekst.trim() === '') onEndre(null);
      else settUgyldig(true);
      return;
    }
    const ut = (min !== undefined && x < min) || (max !== undefined && x > max);
    settUgyldig(ut);
    if (!ut) onEndre(x / skala);
  };
  return (
    <>
      <input
        type="text"
        inputMode="decimal"
        className={`tallfelt${ugyldig ? ' ugyldig' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={ugyldig || undefined}
        aria-describedby={ugyldig ? feilId : undefined}
        value={tekst}
        onChange={(e) => settTekst(e.target.value)}
        onBlur={lagre}
        onKeyDown={(e) => e.key === 'Enter' && lagre()}
        {...rest}
      />
      {ugyldig && (
        <span id={feilId} className="feltfeil" role="alert">
          {feiltekst}
        </span>
      )}
    </>
  );
}
