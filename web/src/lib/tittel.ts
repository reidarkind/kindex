import { useEffect } from 'react';

/** Setter <title> for siden. */
export function useTittel(tittel: string | null | undefined): void {
  useEffect(() => {
    document.title = tittel ? `${tittel} – Kindex` : 'Kindex';
  }, [tittel]);
}
