import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';

export interface Sidepunkt {
  /** Id-en til overskriften eller seksjonen på siden. */
  id: string;
  navn: string;
}

const BRED = '(min-width: 1100px)';

/** Hopper til en seksjon: åpner den hvis den er sammenfoldet, ruller dit og flytter fokus. */
export function gaaTil(id: string): void {
  const mål = document.getElementById(id);
  if (!mål) return;
  // Sammenfoldede seksjoner (details) rundt målet åpnes, ellers er det ingenting å se.
  for (let el: HTMLElement | null = mål; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
  const fokus = mål instanceof HTMLDetailsElement ? (mål.querySelector('summary') ?? mål) : mål;
  if (!fokus.hasAttribute('tabindex') && fokus.tagName !== 'SUMMARY') fokus.setAttribute('tabindex', '-1');
  mål.scrollIntoView?.({ block: 'start' });
  fokus.focus({ preventScroll: true });
}

/**
 * Innholdsliste for en lang side. På brede skjermer står den fast i margen; på smale er den
 * sammenfoldet øverst. Bare punktene som finnes på siden akkurat nå, vises. HashRouter eier
 * adressens #, så punktene er knapper som ruller og flytter fokus, ikke lenker.
 */
export function Sideinnhold({ punkter }: { punkter: Sidepunkt[] }) {
  const o = useT();
  const [bred, settBred] = useState(() => (typeof window.matchMedia === 'function' ? window.matchMedia(BRED).matches : false));
  const [åpen, settÅpen] = useState(bred);
  const [finnes, settFinnes] = useState('');
  const [aktiv, settAktiv] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(BRED);
    const lytt = () => {
      settBred(mq.matches);
      settÅpen(mq.matches);
    };
    mq.addEventListener('change', lytt);
    return () => mq.removeEventListener('change', lytt);
  }, []);

  // Seksjonene kommer og går med analysen; følg med på innholdet ved siden av listen.
  const ref = useRef<HTMLElement>(null);
  const alle = punkter.map((p) => p.id).join(' ');
  useEffect(() => {
    const se = () => settFinnes(alle.split(' ').filter((id) => document.getElementById(id)).join(' '));
    se();
    const omrade = ref.current?.parentElement;
    if (!omrade || typeof MutationObserver !== 'function') return;
    const obs = new MutationObserver(se);
    obs.observe(omrade, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [alle]);

  // Marker seksjonen leseren står i.
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function' || !finnes) return;
    const synlige = new Set<string>();
    const obs = new IntersectionObserver(
      (rader) => {
        for (const r of rader) (r.isIntersecting ? synlige.add(r.target.id) : synlige.delete(r.target.id));
        const første = finnes.split(' ').find((id) => synlige.has(id));
        if (første) settAktiv(første);
      },
      { rootMargin: '-80px 0px -60% 0px' },
    );
    for (const id of finnes.split(' ')) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [finnes]);

  const ider = new Set(finnes.split(' '));
  const synlige = punkter.filter((p) => ider.has(p.id));
  return (
    <nav className="sideinnhold" aria-label={o.felles.paSiden} ref={ref} hidden={synlige.length < 2}>
      <details open={åpen} onToggle={(e) => settÅpen(e.currentTarget.open)}>
        <summary>{o.felles.paSiden}</summary>
        <ul>
          {synlige.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={`lenkeknapp${aktiv === p.id ? ' aktiv' : ''}`}
                aria-current={aktiv === p.id ? 'location' : undefined}
                onClick={() => {
                  gaaTil(p.id);
                  settAktiv(p.id);
                  if (!bred) settÅpen(false);
                }}
              >
                {p.navn}
              </button>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
