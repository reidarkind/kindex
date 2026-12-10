/**
 * Språk: norsk bokmål (standard) og engelsk. useT() gir ordboken for valgt språk; valget lagres i
 * localStorage og settes på <html lang>. Tallformatet følger språket (lib/format.ts).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { nb, type Ordbok } from './nb';
import { en } from './en';
import { settTallsprak } from '../lib/format';

export type Sprak = 'nb' | 'en';
export const ORDBOKER: Record<Sprak, Ordbok> = { nb, en };
const NOKKEL = 'kindex:sprak';

function lesSprak(): Sprak {
  try {
    // ?lang=en (fra de statiske sidene) velger språket og lagres; parameteren fjernes fra adressen.
    const url = new URL(window.location.href);
    const lang = url.searchParams.get('lang');
    if (lang === 'en' || lang === 'nb') {
      localStorage.setItem(NOKKEL, lang);
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      return lang;
    }
    const s = localStorage.getItem(NOKKEL);
    return s === 'en' ? 'en' : 'nb';
  } catch {
    return 'nb';
  }
}

interface Kontekst {
  sprak: Sprak;
  settSprak: (s: Sprak) => void;
}

const Ctx = createContext<Kontekst>({ sprak: 'nb', settSprak: () => {} });

export function SprakTilbyder({ children, start }: { children: ReactNode; start?: Sprak }) {
  const [sprak, settState] = useState<Sprak>(() => start ?? lesSprak());
  settTallsprak(ORDBOKER[sprak].locale);
  useEffect(() => {
    document.documentElement.lang = sprak === 'en' ? 'en' : 'nb';
  }, [sprak]);
  const settSprak = useCallback((s: Sprak) => {
    try {
      localStorage.setItem(NOKKEL, s);
    } catch {
      /* gjelder bare denne økten */
    }
    settState(s);
  }, []);
  const verdi = useMemo(() => ({ sprak, settSprak }), [sprak, settSprak]);
  return <Ctx.Provider value={verdi}>{children}</Ctx.Provider>;
}

export const useSprak = () => useContext(Ctx);
export const useT = (): Ordbok => ORDBOKER[useContext(Ctx).sprak];
export type { Ordbok };
