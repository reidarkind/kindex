import { useId, useState } from 'react';
import { useT } from '../i18n';

interface Enhet {
  organisasjonsnummer: string;
  navn: string;
  organisasjonsform?: { beskrivelse?: string };
  forretningsadresse?: { poststed?: string };
  konkurs?: boolean;
  underAvvikling?: boolean;
}

const URL_ENHETER = 'https://data.brreg.no/enhetsregisteret/api/enheter';

export async function sokBrreg(navn: string, feiltekst: (s: number) => string, signal?: AbortSignal): Promise<Enhet[]> {
  const r = await fetch(`${URL_ENHETER}?navn=${encodeURIComponent(navn)}&size=10`, { signal, headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(feiltekst(r.status));
  const data = (await r.json()) as { _embedded?: { enheter?: Enhet[] } };
  return data._embedded?.enheter ?? [];
}

/** Valgfritt oppslag i Enhetsregisteret for å finne organisasjonsnummeret til en aktør. */
export function BrregOppslag({ navn, onVelg }: { navn: string; onVelg: (e: { orgnr: string; navn: string }) => void }) {
  const o = useT();
  const b = o.brreg;
  const [åpen, settÅpen] = useState(false);
  const [sok, settSok] = useState(navn);
  const [tilstand, settTilstand] = useState<{ s: 'klar' } | { s: 'laster' } | { s: 'feil'; f: string } | { s: 'ok'; r: Enhet[] }>({ s: 'klar' });
  const id = useId();
  if (!åpen)
    return (
      <button
        type="button"
        className="lenkeknapp"
        onClick={() => {
          settSok(navn);
          settÅpen(true);
        }}
      >
        {b.sla}
      </button>
    );
  async function søk() {
    if (sok.trim().length < 2) return;
    settTilstand({ s: 'laster' });
    try {
      settTilstand({ s: 'ok', r: await sokBrreg(sok.trim(), b.svarte) });
    } catch (e) {
      settTilstand({ s: 'feil', f: e instanceof Error ? e.message : String(e) });
    }
  }
  return (
    <div className="brreg" role="group" aria-labelledby={id}>
      <p id={id} className="liten dempet">
        {b.info}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void søk();
        }}
      >
        <input type="text" value={sok} onChange={(e) => settSok(e.target.value)} aria-label={b.navn} />{' '}
        <button type="submit">{b.sok}</button>{' '}
        <button type="button" className="lenkeknapp" onClick={() => settÅpen(false)}>
          {o.felles.lukk}
        </button>
      </form>
      {tilstand.s === 'laster' && <p role="status">{b.soker}</p>}
      {tilstand.s === 'feil' && (
        <p className="feil" role="alert">
          {b.feil(tilstand.f)}
        </p>
      )}
      {tilstand.s === 'ok' && tilstand.r.length === 0 && <p className="dempet">{b.ingen}</p>}
      {tilstand.s === 'ok' && tilstand.r.length > 0 && (
        <ul className="treff">
          {tilstand.r.map((e) => (
            <li key={e.organisasjonsnummer}>
              <button
                type="button"
                className="lenkeknapp"
                onClick={() => {
                  onVelg({ orgnr: e.organisasjonsnummer, navn: e.navn });
                  settÅpen(false);
                }}
              >
                {e.navn}
              </button>{' '}
              <span className="dempet liten">
                {e.organisasjonsnummer} · {e.organisasjonsform?.beskrivelse ?? ''} {e.forretningsadresse?.poststed ?? ''}
                {e.konkurs ? b.konkurs : ''}
                {e.underAvvikling ? b.avvikling : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
