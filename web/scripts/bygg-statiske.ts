/**
 * Skriver de statiske sidene (statiske-sider.ts) til dist/ og kontrollerer resultatet.
 * Kjøres etter `vite build` av scripts/kjor-statiske.mjs. Feiler kontrollen, feiler bygget.
 *
 * Miljøvariabler:
 *   KINDEX_BASE                   basestien (som i vite.config.ts), standard /kindex/
 *   KINDEX_OPPHAV                 opphavet, standard https://reidarkind.github.io
 *   KINDEX_GOOGLE_VERIFICATION    innholdet i <meta name="google-site-verification"> på forsiden
 *   KINDEX_BING_VERIFICATION      innholdet i <meta name="msvalidate.01"> på forsiden
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Katalog, Kjede, Sak, Sakskatalog } from '@kindex/motor';
import { esc, lagSider, type Grunnlag } from './statiske-sider';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const rot = join(web, '..');
const les = <T>(fil: string): T => JSON.parse(readFileSync(fil, 'utf8')) as T;

/** Siste commit-dato per fil, fra én `git log`. Uten git (eller fil utenfor historikken): dagens dato. */
export function gitDatoer(): (kilder: string[]) => string {
  const idag = new Date().toISOString().slice(0, 10);
  const dato = new Map<string, string>();
  try {
    const ut = execFileSync('git', ['log', '--format=%x00%cs', '--name-only', '--', 'data', 'docs', 'motor/src', 'web/public', 'web/src', 'web/index.html'], {
      cwd: rot,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    for (const blokk of ut.split('\0')) {
      const [d, ...filer] = blokk.split('\n').map((x) => x.trim());
      if (!d) continue;
      for (const f of filer) if (f && !dato.has(f)) dato.set(f, d);
    }
  } catch {
    /* ingen git: dagens dato */
  }
  return (kilder) => {
    let best = '';
    for (const k of kilder) {
      if (k.endsWith('/')) {
        for (const [f, d] of dato) if (f.startsWith(k) && d > best) best = d;
      } else {
        const d = dato.get(k);
        if (d && d > best) best = d;
      }
    }
    return best || idag;
  };
}

export function lesGrunnlag(): Omit<Grunnlag, 'base' | 'opphav' | 'sistEndret'> {
  const pub = join(web, 'public');
  const saksindeks = les<Sakskatalog>(join(pub, 'saker', 'index.json'));
  const saker = saksindeks.saker.map((s) => les<Sak>(join(pub, 'saker', s.fil)));
  const katalog = les<Katalog>(join(pub, 'katalog', 'index.json'));
  const kjedefiler: Record<string, Kjede> = {};
  for (const k of katalog.kjeder) for (const a of k.aar) kjedefiler[a.fil] = les<Kjede>(join(pub, 'katalog', a.fil));
  const enFil = join(rot, 'docs', 'teori', 'foundation-paper.en.md');
  return {
    saksindeks,
    saker,
    katalog,
    kjedefiler,
    artikkel: { nb: readFileSync(join(rot, 'docs', 'teori', 'grunnlagsartikkel.md'), 'utf8'), en: existsSync(enFil) ? readFileSync(enFil, 'utf8') : null },
    arbeidsnotat: readFileSync(join(rot, 'docs', 'teori', 'working-paper.en.md'), 'utf8'),
  };
}

/** Alle filer under en mappe, relativt til mappen. */
function filer(mappe: string): string[] {
  const ut: string[] = [];
  const gå = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) gå(p);
      else ut.push(relative(mappe, p).replace(/\\/g, '/'));
    }
  };
  gå(mappe);
  return ut;
}

/**
 * Kontrollerer dist: hver URL i sitemap.xml finnes, hver side har tittel, beskrivelse, canonical
 * lik egen URL og hreflang, og interne lenker peker på filer som finnes. Gir listen over feil.
 */
export function kontroller(dist: string, base: string, opphav: string): string[] {
  const feil: string[] = [];
  const nettsted = opphav + base;
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const loc = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(/&amp;/g, '&'));
  if (loc.length === 0) feil.push('sitemap.xml har ingen URL-er');
  const finnes = new Set(filer(dist));
  const tilFil = (sti: string): string | null => {
    const s = decodeURIComponent(sti.split('#')[0]!.split('?')[0]!);
    if (s === '' || s.endsWith('/')) return finnes.has(`${s}index.html`) ? `${s}index.html` : null;
    return finnes.has(s) ? s : finnes.has(`${s}/index.html`) ? `${s}/index.html` : null;
  };
  for (const u of loc) {
    if (!u.startsWith(nettsted)) {
      feil.push(`sitemap: ${u} er utenfor ${nettsted}`);
      continue;
    }
    const fil = tilFil(u.slice(nettsted.length));
    if (!fil) {
      feil.push(`sitemap: ${u} finnes ikke i dist`);
      continue;
    }
    const html = readFileSync(join(dist, fil), 'utf8');
    const titler = [...html.matchAll(/<title>([^<]*)<\/title>/g)];
    if (titler.length !== 1 || !titler[0]![1]!.trim()) feil.push(`${u}: mangler <title>`);
    const beskr = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
    if (beskr.length < 50 || beskr.length > 200) feil.push(`${u}: beskrivelsen har ${beskr.length} tegn (50–200)`);
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    if (canonical !== u) feil.push(`${u}: canonical er ${canonical ?? 'ingen'}`);
    for (const h of ['nb', 'en', 'x-default']) if (!html.includes(`hreflang="${h}"`)) feil.push(`${u}: mangler hreflang ${h}`);
    if (!/<script type="application\/ld\+json">/.test(html)) feil.push(`${u}: mangler JSON-LD`);
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      let h = m[1]!.replace(/&amp;/g, '&');
      if (h.startsWith(nettsted)) h = base + h.slice(nettsted.length);
      if (!h.startsWith(base) || h.includes('#/')) continue; // eksterne lenker og lenker inn i appen
      if (!tilFil(h.slice(base.length))) feil.push(`${u}: intern lenke ${m[1]} finnes ikke`);
    }
  }
  return feil;
}

export function bygg(): void {
  const base = process.env.KINDEX_BASE ?? '/kindex/';
  const opphav = (process.env.KINDEX_OPPHAV ?? 'https://reidarkind.github.io').replace(/\/$/, '');
  const dist = join(web, 'dist');
  if (!existsSync(join(dist, 'index.html'))) throw new Error('Fant ikke dist/index.html. Kjør vite build først.');
  const t = Date.now();
  const r = lagSider({ base, opphav, sistEndret: gitDatoer(), ...lesGrunnlag() });
  for (const s of r.sider) {
    const mappe = join(dist, s.sti);
    mkdirSync(mappe, { recursive: true });
    writeFileSync(join(mappe, 'index.html'), s.html);
  }
  mkdirSync(join(dist, 'statisk'), { recursive: true });
  writeFileSync(join(dist, 'statisk', 'stil.css'), r.css);
  writeFileSync(join(dist, 'sitemap.xml'), r.sitemap);
  writeFileSync(join(dist, 'robots.txt'), r.robots);

  // Forsiden: lenkene til de statiske sidene og eventuelle verifiseringskoder.
  let index = readFileSync(join(dist, 'index.html'), 'utf8');
  if (!index.includes('<!--statiske-lenker-->')) throw new Error('index.html mangler <!--statiske-lenker-->');
  index = index.replace('<!--statiske-lenker-->', r.forsidelenker);
  const verifisering = [
    ['google-site-verification', process.env.KINDEX_GOOGLE_VERIFICATION],
    ['msvalidate.01', process.env.KINDEX_BING_VERIFICATION],
  ]
    .filter(([, v]) => v)
    .map(([n, v]) => `<meta name="${n}" content="${esc(v!)}" />`)
    .join('\n    ');
  if (verifisering) index = index.replace('</head>', `  ${verifisering}\n  </head>`);
  writeFileSync(join(dist, 'index.html'), index);

  const feil = kontroller(dist, base, opphav);
  if (feil.length) {
    console.error(`Statiske sider: ${feil.length} feil\n${feil.join('\n')}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Statiske sider: ${r.sider.length} sider, sitemap med ${r.sider.length + 1} URL-er (${Date.now() - t} ms)`);
}
