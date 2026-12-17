import { lazy, Suspense, useEffect, useRef } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Forside } from './sider/Forside';
import { IkkeFunnet } from './sider/IkkeFunnet';
import { ForklaringTilbyder } from './komponenter/Forklaring';
import { Feilgrense } from './komponenter/Feilgrense';
import { useSprak, useT, type Sprak } from './i18n';

const KatalogSide = lazy(() => import('./sider/KatalogSide').then((m) => ({ default: m.KatalogSide })));
const KjedeSide = lazy(() => import('./sider/KjedeSide').then((m) => ({ default: m.KjedeSide })));
const MineMarkeder = lazy(() => import('./sider/MineMarkeder').then((m) => ({ default: m.MineMarkeder })));
const MarkedSide = lazy(() => import('./sider/MarkedSide').then((m) => ({ default: m.MarkedSide })));
const Metode = lazy(() => import('./sider/Metode').then((m) => ({ default: m.Metode })));
const Grossisttilgang = lazy(() => import('./sider/Grossisttilgang').then((m) => ({ default: m.Grossisttilgang })));
const Arbeidsnotat = lazy(() => import('./sider/Arbeidsnotat').then((m) => ({ default: m.Arbeidsnotat })));
const SakerSide = lazy(() => import('./sider/SakerSide').then((m) => ({ default: m.SakerSide })));
const SakSide = lazy(() => import('./sider/SakSide').then((m) => ({ default: m.SakSide })));
const Begreper = lazy(() => import('./sider/Begreper').then((m) => ({ default: m.Begreper })));
const Grenseverdier = lazy(() => import('./sider/Grenseverdier').then((m) => ({ default: m.Grenseverdier })));

/** Ordmerket «Kindex»: K i aksentfarge, «ind» i tekstfarge, «ex» dempet. */
export function Ordmerke() {
  return (
    <span className="ordmerke">
      <span aria-hidden="true">
        <span className="om-k">K</span>
        <span className="om-ind">ind</span>
        <span className="om-ex">ex</span>
      </span>
    </span>
  );
}

/** Siden uten årstallet i katalogen: å bytte år på en kjede er ikke en ny side. */
export const sidenokkel = (sti: string): string => sti.replace(/^(\/katalog\/[^/]+)\/\d+$/, '$1');

function TilToppen() {
  const { pathname: sti, hash } = useLocation();
  const pathname = sidenokkel(sti);
  const forrige = useRef(pathname);
  useEffect(() => {
    if (forrige.current !== pathname && !hash) {
      window.scrollTo?.(0, 0);
      // Flytt fokus til innholdet, så tastatur- og skjermleserbrukere starter øverst på den nye siden.
      document.getElementById('innhold')?.focus({ preventScroll: true });
    }
    forrige.current = pathname;
  }, [pathname, hash]);
  return null;
}

function Sprakvelger() {
  const o = useT();
  const { sprak, settSprak } = useSprak();
  return (
    <div className="sprakvelger" role="group" aria-label={o.app.sprak}>
      {(['nb', 'en'] as Sprak[]).map((s) => (
        <button key={s} type="button" lang={s} aria-pressed={sprak === s} aria-label={o.app.sprakNavn[s]} onClick={() => settSprak(s)}>
          {s === 'nb' ? 'NO' : 'EN'}
        </button>
      ))}
    </div>
  );
}

export function App() {
  const { pathname } = useLocation();
  const o = useT();
  return (
    <ForklaringTilbyder>
      <TilToppen />
      <div className="ramme">
        <a href="#innhold" className="hopp" onClick={(e) => (e.preventDefault(), document.getElementById('innhold')?.focus())}>
          {o.app.hopp}
        </a>
        <header className="topp">
          <NavLink to="/" className="merke" end aria-label={o.app.tilForsiden}>
            <img src={`${import.meta.env.BASE_URL}kindex-symbol.svg`} alt="" width={28} height={28} />
            <Ordmerke />
          </NavLink>
          <nav aria-label={o.app.hovedmeny}>
            <NavLink to="/katalog">{o.app.nav.katalog}</NavLink>
            <NavLink to="/saker">{o.app.nav.saker}</NavLink>
            <NavLink to="/mine">{o.app.nav.mine}</NavLink>
            <NavLink to="/grenseverdier">{o.app.nav.grenseverdier}</NavLink>
            <NavLink to="/metode">{o.app.nav.metode}</NavLink>
            <NavLink to="/begreper">{o.app.nav.begreper}</NavLink>
          </nav>
          <Sprakvelger />
        </header>
        <main id="innhold" tabIndex={-1}>
          <Feilgrense nøkkel={pathname}>
            <Suspense
              fallback={
                <p className="laster" role="status">
                  {o.app.lasterSide}
                </p>
              }
            >
              <Routes>
                <Route path="/" element={<Forside />} />
                <Route path="/katalog" element={<KatalogSide />} />
                <Route path="/katalog/:kjedeId" element={<KjedeSide />} />
                <Route path="/katalog/:kjedeId/:aar" element={<KjedeSide />} />
                <Route path="/saker" element={<SakerSide />} />
                <Route path="/saker/:id" element={<SakSide />} />
                <Route path="/mine" element={<MineMarkeder />} />
                <Route path="/mine/:id" element={<MarkedSide />} />
                <Route path="/grenseverdier" element={<Grenseverdier />} />
                <Route path="/metode" element={<Metode />} />
                <Route path="/arbeidsnotat" element={<Arbeidsnotat />} />
                <Route path="/grossisttilgang" element={<Grossisttilgang />} />
                <Route path="/begreper" element={<Begreper />} />
                <Route path="*" element={<IkkeFunnet />} />
              </Routes>
            </Suspense>
          </Feilgrense>
        </main>
        <footer className="bunn">
          {o.app.bunntekst} <NavLink to={{ pathname: '/', hash: 'om' }}>{o.app.omLenke}</NavLink> ·{' '}
          <a href="https://github.com/reidarkind/kindex" target="_blank" rel="noreferrer">
            {o.app.kildekode}
          </a>
        </footer>
      </div>
    </ForklaringTilbyder>
  );
}
