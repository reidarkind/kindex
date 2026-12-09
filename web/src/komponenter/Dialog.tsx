import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useT } from '../i18n';

/** Modal dialog med fokusfelle, Escape og fokus tilbake til det som åpnet den. */
export function Dialog({ tittel, onLukk, children }: { tittel: ReactNode; onLukk: () => void; children: ReactNode }) {
  const o = useT();
  const ref = useRef<HTMLDivElement>(null);
  const tittelId = useId();
  useEffect(() => {
    const forrige = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const tast = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onLukk();
      }
      if (e.key === 'Tab' && ref.current) {
        const fokuserbare = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!fokuserbare.length) return;
        const første = fokuserbare[0]!;
        const siste = fokuserbare[fokuserbare.length - 1]!;
        if (e.shiftKey && (document.activeElement === første || document.activeElement === ref.current)) {
          e.preventDefault();
          siste.focus();
        } else if (!e.shiftKey && document.activeElement === siste) {
          e.preventDefault();
          første.focus();
        }
      }
    };
    document.addEventListener('keydown', tast);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tast);
      document.body.style.overflow = overflow;
      forrige?.focus?.();
    };
  }, [onLukk]);
  return (
    <div className="dialog-bakgrunn" onMouseDown={(e) => e.target === e.currentTarget && onLukk()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={tittelId} tabIndex={-1} ref={ref}>
        <div className="dialog-topp">
          <h2 id={tittelId}>{tittel}</h2>
          <button className="lukk" onClick={onLukk} aria-label={o.felles.lukk}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
