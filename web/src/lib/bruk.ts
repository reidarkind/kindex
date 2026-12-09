import { useEffect, useState } from 'react';

export type Lasting<T> = { status: 'laster' } | { status: 'feil'; feil: string } | { status: 'ok'; data: T };

/** Kjør et asynkront kall når avhengighetene endres. */
export function useLast<T>(fn: () => Promise<T>, avh: unknown[]): Lasting<T> {
  const [tilstand, settTilstand] = useState<Lasting<T>>({ status: 'laster' });
  useEffect(() => {
    let aktiv = true;
    settTilstand({ status: 'laster' });
    fn().then(
      (data) => aktiv && settTilstand({ status: 'ok', data }),
      (e: unknown) => aktiv && settTilstand({ status: 'feil', feil: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      aktiv = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, avh);
  return tilstand;
}
