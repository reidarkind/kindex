import { useRef, type ReactNode } from 'react';

export interface Fane {
  id: string;
  navn: ReactNode;
}

/** Faner etter ARIA-mønsteret: piltaster flytter mellom fanene. */
export function Faner({ faner, aktiv, onVelg, etikett }: { faner: Fane[]; aktiv: string; onVelg: (id: string) => void; etikett: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const flytt = (retning: number, til?: number) => {
    const i = faner.findIndex((f) => f.id === aktiv);
    const ny = faner[til ?? (i + retning + faner.length) % faner.length]!;
    onVelg(ny.id);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLButtonElement>(`#fane-${ny.id}`)?.focus());
  };
  return (
    <div className="faner" role="tablist" aria-label={etikett} ref={ref}>
      {faner.map((f) => (
        <button
          key={f.id}
          id={`fane-${f.id}`}
          type="button"
          role="tab"
          aria-selected={f.id === aktiv}
          aria-controls={`panel-${f.id}`}
          tabIndex={f.id === aktiv ? 0 : -1}
          className={f.id === aktiv ? 'aktiv' : undefined}
          onClick={() => onVelg(f.id)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') flytt(1);
            if (e.key === 'ArrowLeft') flytt(-1);
            if (e.key === 'Home') (e.preventDefault(), flytt(0, 0));
            if (e.key === 'End') (e.preventDefault(), flytt(0, faner.length - 1));
          }}
        >
          {f.navn}
        </button>
      ))}
    </div>
  );
}

export function Fanepanel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`fane-${id}`} tabIndex={0} className="fanepanel">
      {children}
    </div>
  );
}
