/**
 * Kontrollerer saksbiblioteket i web/public/saker og regner nøkkeltallene med motoren.
 *
 *   npx tsx data/saker/kontroller.ts            # alle saker
 *   npx tsx data/saker/kontroller.ts coop-ica   # én sak
 *
 * For hver sak: formatkontroll (Sak og Sakskatalog i motor/src/modell.ts), analyser() på kjeden
 * og hvert scenario, sammenlign() mot kjeden, fusjonssimulering for hvert horisontale fusjonssteg
 * og Kindex-beslutningen fra motoren (vurderSak, motor/src/saksvurdering.ts). Avslutter med kode 1 ved feil.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyser, vurderSak, sakensTerskelsett, type Analyse, type Beslutning, type Saksvurdering, type Tall } from '../../motor/src/index.js';
import type { Kilde, Kjede, Ledd, Sak, Sakskatalog, Tospraklig } from '../../motor/src/modell.js';
import { kjedekort } from './hjelp.js';

const rot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sakmappe = join(rot, 'web', 'public', 'saker');

// ---------------------------------------------------------------------------------------------
// Formatkontroll (runtime, fordi JSON-importer mister litteraltypene)
// ---------------------------------------------------------------------------------------------

const MYNDIGHET = ['konkurransetilsynet', 'konkurrensverket', 'europakommisjonen', 'ftc', 'doj', 'cma', 'domstol', 'annen'];
const SAKSTYPE = ['horisontal_fusjon', 'vertikal_fusjon', 'samarbeid', 'oppsplitting', 'atferd'];
const UTFALL = ['godkjent', 'godkjent_med_vilkar', 'forbudt', 'trukket', 'stanset', 'oppsplitting_palagt', 'oppsplitting_vurdert_ikke_palagt', 'under_behandling'];
const UTVIKLING = ['konkurransen_svekket', 'konkurransen_holdt', 'uavklart'];
const BESLUTNING = ['ingen_grunn_til_inngrep', 'bor_undersokes', 'grunnlag_for_inngrep'];
const FORM = ['cournot', 'logit', 'ces', 'ukjent'];
const MALEGRUNNLAG = ['volum', 'omsetning', 'abonnement', 'trafikk', 'annet'];
const TILGANGSTYPE = ['eksklusiv_selgerkrav', 'eksklusiv_kjoperkrav', 'leveringsnekt', 'eierbinding', 'friksjon', 'annet'];

function sjekkTo(f: string[], sti: string, x: unknown): void {
  const t = x as Tospraklig | undefined;
  if (!t || typeof t.nb !== 'string' || !t.nb.trim()) f.push(`${sti}.nb mangler`);
  if (!t || typeof t.en !== 'string' || !t.en.trim()) f.push(`${sti}.en mangler`);
}

function sjekkKilde(f: string[], sti: string, k: unknown, krevUrl = false): void {
  const x = k as { tekst?: unknown; url?: unknown; dato?: unknown } | undefined;
  if (!x || typeof x.tekst !== 'string' || !x.tekst) return void f.push(`${sti}.tekst mangler`);
  if (krevUrl && typeof x.url !== 'string') f.push(`${sti}.url mangler`);
  if (x.url !== undefined && (typeof x.url !== 'string' || !/^https?:\/\//.test(x.url))) f.push(`${sti}.url ugyldig`);
  if (x.dato !== undefined && (typeof x.dato !== 'string' || !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(x.dato))) f.push(`${sti}.dato ugyldig: ${String(x.dato)}`);
}

function sjekkKjede(f: string[], k: Kjede): void {
  if (!k.id || !k.navn || typeof k.aar !== 'number') f.push('kjede: id, navn eller aar mangler');
  if (!Array.isArray(k.ledd) || k.ledd.length === 0) return void f.push('kjede.ledd tom');
  if (!Array.isArray(k.leddpar) || k.leddpar.length !== k.ledd.length - 1) f.push('kjede.leddpar må ha lengde ledd.length − 1');
  const leddId = new Set<string>();
  k.ledd.forEach((l: Ledd, t) => {
    const s = `ledd[${t}] ${l.id}`;
    if (leddId.has(l.id)) f.push(`${s}: dobbel ledd-id`);
    leddId.add(l.id);
    if (!FORM.includes(l.konkurranseform)) f.push(`${s}: ugyldig konkurranseform`);
    if (!MALEGRUNNLAG.includes(l.malegrunnlag)) f.push(`${s}: ugyldig malegrunnlag`);
    if (l.parameter && !['epsilon', 'alpha', 'sigma'].includes(l.parameter.type ?? '')) f.push(`${s}: parameter.type mangler`);
    const ids = new Set<string>();
    let sum = 0;
    for (const a of l.aktorer) {
      if (ids.has(a.id)) f.push(`${s}: dobbel aktør-id ${a.id}`);
      ids.add(a.id);
      if (!(a.andel >= 0 && a.andel <= 1)) f.push(`${s}: andel utenfor 0–1 for ${a.id}`);
      sum += a.andel;
      if (a.kilde) sjekkKilde(f, `${s}.${a.id}.kilde`, a.kilde);
      if (a.anslatt && !a.kilde?.merknad) f.push(`${s}: ${a.id} er anslått uten kilde.merknad`);
    }
    if (sum > 1.01) f.push(`${s}: andelene summerer til ${sum.toFixed(3)}`);
    if (l.dekningsgrad !== undefined && Math.abs(l.dekningsgrad - sum) > 0.011) f.push(`${s}: dekningsgrad ${l.dekningsgrad} ≠ sum ${sum.toFixed(3)}`);
  });
  k.leddpar.forEach((p, i) => {
    if (p.t !== i) f.push(`leddpar[${i}].t = ${p.t}`);
    const fra = new Set(k.ledd[i]?.aktorer.map((a) => a.id));
    const til = new Set(k.ledd[i + 1]?.aktorer.map((a) => a.id));
    for (const l of p.tilgang) {
      if (!fra.has(l.fra) || !til.has(l.til)) f.push(`leddpar[${i}]: lenke ${l.fra}→${l.til} viser til ukjent aktør`);
      if (l.type && !TILGANGSTYPE.includes(l.type)) f.push(`leddpar[${i}]: ugyldig tilgangstype ${l.type}`);
    }
  });
  if (k.kilder) k.kilder.forEach((x, i) => sjekkKilde(f, `kjede.kilder[${i}]`, x));
}

const HENVISNING = /\[(K\d+(?:\s*,\s*K\d+)*)\]/g;

/** Kilde-id-ene en tekst viser til med [K1] eller [K1, K4]. */
function henvisninger(tekst: string | undefined): string[] {
  const ut: string[] = [];
  for (const m of (tekst ?? '').matchAll(HENVISNING)) ut.push(...m[1]!.split(',').map((x) => x.trim()));
  return ut;
}

/**
 * Kildekravene: alle kilder i sak.kilder med unik id, tekst, url og dato; hver [Kn] i tekstene
 * finnes; tekstfeltene med faktapåstander har minst én henvisning og samme id-er på nb og en;
 * kilder i myndighetensTall, aktører, ledd og etterpa.kilder har id som finnes i sak.kilder;
 * hver kilde i sak.kilder er brukt minst én gang.
 */
function sjekkHenvisninger(f: string[], s: Sak): void {
  const kilder = new Map<string, Kilde>();
  (s.kilder ?? []).forEach((k, i) => {
    if (!k.id || !/^K\d+$/.test(k.id)) f.push(`kilder[${i}]: id mangler eller er ikke på formen Kn`);
    else if (kilder.has(k.id)) f.push(`kilder: dobbel id ${k.id}`);
    else kilder.set(k.id, k);
    if (!k.dato) f.push(`kilder[${i}] (${k.id}): dato mangler`);
  });
  const brukt = new Set<string>();
  const tekster: [string, Tospraklig | undefined, boolean][] = [
    ['marked', s.marked, false],
    ['sammendrag', s.sammendrag, true],
    ['vurdering', s.vurdering, true],
    ['datakvalitet', s.datakvalitet, false],
    ['kindex.prediksjon', s.kindex?.prediksjon, false],
    ['kindex.motMyndigheten', s.kindex?.motMyndigheten, false],
    ['etterpa.tekst', s.etterpa?.tekst, true],
    ['etterpa.begrunnelse', s.etterpa?.begrunnelse, true],
    ['etterpa.omgjort.grunn', s.etterpa?.omgjort?.grunn, true],
    ['etterpa.omgjort.av', s.etterpa?.omgjort?.av, false],
    ['etterpa.hvorforUavklart', s.etterpa?.hvorforUavklart, true],
    ['etterpa.avgjorende.svekket', s.etterpa?.avgjorende?.svekket, false],
    ['etterpa.avgjorende.holdt', s.etterpa?.avgjorende?.holdt, false],
    ...s.scenarier.map((sc): [string, Tospraklig | undefined, boolean] => [`scenario ${sc.id}.beskrivelse`, sc.beskrivelse, false]),
    ...(s.myndighetensTall ?? []).map((m, i): [string, Tospraklig | undefined, boolean] => [`myndighetensTall[${i}].navn`, m.navn, false]),
  ];
  for (const [navn, t, krev] of tekster) {
    if (!t) continue;
    const nb = henvisninger(t.nb);
    const en = henvisninger(t.en);
    if (krev && nb.length === 0) f.push(`${navn}: ingen kildehenvisning [Kn]`);
    const a = [...new Set(nb)].sort().join(',');
    const b = [...new Set(en)].sort().join(',');
    if (t.en !== undefined && a !== b) f.push(`${navn}: ulike henvisninger på nb (${a}) og en (${b})`);
    for (const id of [...nb, ...en]) {
      if (!kilder.has(id)) f.push(`${navn}: [${id}] finnes ikke i sak.kilder`);
      brukt.add(id);
    }
  }
  const viaId = (sti: string, k: Kilde | undefined): void => {
    if (!k) return;
    if (!k.id) return void f.push(`${sti}: kilde uten id`);
    if (!kilder.has(k.id)) f.push(`${sti}: kilde ${k.id} finnes ikke i sak.kilder`);
    brukt.add(k.id);
  };
  (s.myndighetensTall ?? []).forEach((m, i) => viaId(`myndighetensTall[${i}]`, m.kilde));
  s.kjede.ledd.forEach((l) => {
    if (l.kilde) viaId(`ledd ${l.id}`, l.kilde);
    l.aktorer.forEach((a) => viaId(`ledd ${l.id}.${a.id}`, a.kilde));
  });
  s.kjede.leddpar.forEach((p, t) => p.tilgang.forEach((l) => l.kilde && viaId(`leddpar ${t} ${l.fra}→${l.til}`, l.kilde)));
  (s.kjede.kilder ?? []).forEach((k, i) => viaId(`kjede.kilder[${i}]`, k));
  (s.etterpa?.kilder ?? []).forEach((k, i) => viaId(`etterpa.kilder[${i}]`, k));
  for (const id of kilder.keys()) if (!brukt.has(id)) f.push(`kilde ${id} er ikke brukt`);
}

function sjekkSak(s: Sak, fil: string): string[] {
  const f: string[] = [];
  if (!s.id || `${s.id}.json` !== fil) f.push(`id ${s.id} stemmer ikke med filnavnet ${fil}`);
  sjekkTo(f, 'tittel', s.tittel);
  if (!MYNDIGHET.includes(s.myndighet)) f.push(`ugyldig myndighet ${s.myndighet}`);
  if (!SAKSTYPE.includes(s.sakstype)) f.push(`ugyldig sakstype ${s.sakstype}`);
  if (!UTFALL.includes(s.utfall)) f.push(`ugyldig utfall ${s.utfall}`);
  if (s.utfall === 'under_behandling') {
    if (s.etterpa?.utvikling !== 'uavklart') f.push('sak under behandling må ha etterpa.utvikling uavklart');
    if (!s.etterpa?.avgjorende) f.push('sak under behandling må ha etterpa.avgjorende (hva som vil avgjøre dommene)');
    if (!s.dato) f.push('sak under behandling må ha dato (når Kindex-beslutningen ble låst)');
  }
  if (typeof s.aar !== 'number') f.push('aar mangler');
  if (s.dato && !/^\d{4}-\d{2}-\d{2}$/.test(s.dato)) f.push(`dato ugyldig ${s.dato}`);
  if (!s.land) f.push('land mangler');
  for (const k of ['marked', 'sammendrag', 'vurdering', 'datakvalitet'] as const) sjekkTo(f, k, s[k]);
  (s.myndighetensTall ?? []).forEach((m, i) => {
    sjekkTo(f, `myndighetensTall[${i}].navn`, m.navn);
    if (typeof m.verdi !== 'string' || !m.verdi) f.push(`myndighetensTall[${i}].verdi mangler`);
    sjekkKilde(f, `myndighetensTall[${i}].kilde`, m.kilde, true);
  });
  if (!s.myndighetensTall?.length) f.push('myndighetensTall mangler');
  sjekkKjede(f, s.kjede);
  const sid = new Set<string>();
  if (!s.scenarier?.length) f.push('scenarier mangler');
  for (const sc of s.scenarier ?? []) {
    if (sid.has(sc.id)) f.push(`dobbel scenario-id ${sc.id}`);
    sid.add(sc.id);
    sjekkTo(f, `scenario ${sc.id}.navn`, sc.navn);
    if (sc.beskrivelse) sjekkTo(f, `scenario ${sc.id}.beskrivelse`, sc.beskrivelse);
  }
  if (!s.etterpa) f.push('etterpa mangler');
  else {
    sjekkTo(f, 'etterpa.tekst', s.etterpa.tekst);
    (s.etterpa.kilder ?? []).forEach((k, i) => sjekkKilde(f, `etterpa.kilder[${i}]`, k, true));
    if (!UTVIKLING.includes(s.etterpa.utvikling)) f.push(`etterpa.utvikling mangler eller ugyldig: ${String(s.etterpa.utvikling)}`);
    sjekkTo(f, 'etterpa.begrunnelse', s.etterpa.begrunnelse);
    if ('dom' in s.etterpa) f.push('etterpa.dom er erstattet av etterpa.utvikling og etterpa.begrunnelse');
    const o = s.etterpa.omgjort;
    if (o) {
      sjekkTo(f, 'etterpa.omgjort.av', o.av);
      sjekkTo(f, 'etterpa.omgjort.grunn', o.grunn);
      if (typeof o.aar !== 'number' || o.aar < s.aar) f.push(`etterpa.omgjort.aar ugyldig: ${String(o.aar)}`);
      if (o.feilGrunnlag !== undefined && typeof o.feilGrunnlag !== 'boolean') f.push('etterpa.omgjort.feilGrunnlag må være boolsk');
    }
    const uavklart = s.etterpa.utvikling === 'uavklart';
    if (s.etterpa.hvorforUavklart) sjekkTo(f, 'etterpa.hvorforUavklart', s.etterpa.hvorforUavklart);
    else if (uavklart) f.push('etterpa.hvorforUavklart mangler (påkrevd når utvikling er uavklart)');
    const a = s.etterpa.avgjorende;
    if (a) {
      sjekkTo(f, 'etterpa.avgjorende.svekket', a.svekket);
      sjekkTo(f, 'etterpa.avgjorende.holdt', a.holdt);
      for (const k of Object.keys(a)) if (!['svekket', 'holdt'].includes(k)) f.push(`etterpa.avgjorende: ukjent felt ${k}`);
    } else if (uavklart) f.push('etterpa.avgjorende mangler (påkrevd når utvikling er uavklart)');
    for (const k of Object.keys(s.etterpa))
      if (!['tekst', 'katalogkjede', 'kilder', 'utvikling', 'begrunnelse', 'omgjort', 'hvorforUavklart', 'avgjorende'].includes(k)) f.push(`etterpa: ukjent felt ${k}`);
  }
  if (!s.kindex) f.push('kindex mangler');
  else {
    if (!BESLUTNING.includes(s.kindex.beslutning)) f.push(`ugyldig kindex.beslutning ${s.kindex.beslutning}`);
    sjekkTo(f, 'kindex.prediksjon', s.kindex.prediksjon);
    sjekkTo(f, 'kindex.motMyndigheten', s.kindex.motMyndigheten);
  }
  if (!s.kilder?.length) f.push('kilder mangler');
  (s.kilder ?? []).forEach((k, i) => sjekkKilde(f, `kilder[${i}]`, k, true));
  sjekkHenvisninger(f, s);
  const tillatt = new Set([
    'id', 'tittel', 'myndighet', 'saksnummer', 'aar', 'dato', 'land', 'sakstype', 'utfall', 'marked', 'sammendrag', 'vurdering',
    'myndighetensTall', 'kjede', 'scenarier', 'etterpa', 'kindex', 'kilder', 'antakelser', 'antakelserEn', 'datakvalitet',
  ]);
  for (const k of Object.keys(s)) if (!tillatt.has(k)) f.push(`ukjent felt ${k}`);
  return f;
}

// ---------------------------------------------------------------------------------------------
// Kjøring: nøkkeltall og Kindex-beslutningen fra motoren (vurderSak)
// ---------------------------------------------------------------------------------------------

const f2 = (x: number | null | undefined, d = 3): string => (x === null || x === undefined || Number.isNaN(x) ? '–' : x.toFixed(d));
const pkt = (x: number | null | undefined): string => (x === null || x === undefined ? '–' : String(Math.round(x * 1e4)));
const spenn = (t: Tall | null, d = 1): string => (t ? `${f2(t.verdi.punkt, d)} [${f2(t.verdi.lav, d)}–${f2(t.verdi.hoy, d)}]` : '–');

function oppsummerAnalyse(a: Analyse, k: Kjede): string[] {
  const ut: string[] = [];
  a.ledd.forEach((l, t) => {
    const hhi = l.HHI.verdi;
    const h = l.h?.verdi;
    ut.push(
      `    ${k.ledd[t]!.id}: HHI ${pkt(hhi.punkt)} [${pkt(hhi.lav)}–${pkt(hhi.hoy)}], e^H ${f2(l.effektiveAktorer.verdi.punkt, 2)}, h ${f2(h?.punkt)}, HHI^kunde ${pkt(l.hhiKunde?.verdi.punkt)}`,
    );
  });
  a.leddpar.forEach((p, t) => {
    if (p.dodeLenker.length) ut.push(`    leddpar ${t}: ${p.dodeLenker.length} døde lenker: ${p.dodeLenker.map((d) => `${d.fra}→${d.til}`).join(', ')}`);
  });
  ut.push(`    K ${f2(a.kjedemal.K?.verdi.punkt)} (e^K ${f2(a.kjedemal.eK?.verdi.punkt, 2)})`);
  return ut;
}

function kjor(sak: Sak): { feil: string[]; beslutning?: Beslutning; sett?: string; vurdering?: Saksvurdering } {
  const feil: string[] = [];
  const sett = sakensTerskelsett(sak);
  const a0 = analyser(sak.kjede, { terskelsett: [sett] });
  console.log(`\n=== ${sak.id} (${sak.myndighet} ${sak.aar}, ${sak.utfall}; terskelsett ${sett}) ===`);
  if (a0.status === 'feil') {
    feil.push(`analyse av kjeden feilet: ${a0.feil.map((x) => x.tekst).join('; ')}`);
    return { feil };
  }
  for (const v of a0.varsler) console.log(`  varsel: ${v.tekst}`);
  console.log('  Kjeden før:');
  oppsummerAnalyse(a0, sak.kjede).forEach((x) => console.log(x));

  const vurdering = vurderSak(sak);
  for (const sc of vurdering.scenarier) {
    const def = sak.scenarier.find((x) => x.id === sc.id)!;
    if (sc.status === 'feil') {
      feil.push(`scenario ${sc.id}: ${sc.feil}`);
      continue;
    }
    for (const f of sc.fusjoner) {
      console.log(
        `  [${sc.id}] fusjon ${f.parter.join('+')} på ${f.ledd}: ΔHHI ${pkt(f.deltaHHI.verdi.punkt)}, HHI etter ${pkt(f.hhiEtter.verdi.punkt)} [${pkt(f.hhiEtter.verdi.lav)}–${pkt(f.hhiEtter.verdi.hoy)}]; ${sett} trygg havn: ${f.tryggHavn}`,
      );
      if (!f.snittprisendring) console.log(`    ${f.ingenSimulering}`);
      else
        console.log(
          `    simulering: snittpris ${spenn(f.snittprisendring)} %, partene ${spenn(f.parterPrisendring)} %, tap ${spenn(f.tapProsent, 2)} % av omsetningen` +
            (f.tapMnok ? `, ${spenn(f.tapMnok, 0)} mill. kr` : '') +
            `, kompenserende kostnadsreduksjon ${f2(f.kompenserende?.verdi.punkt, 1)} %`,
        );
    }
    for (const t of sc.tiltak) {
      const salg = t.salg.map((x) => `${x.selger}→${x.kjoper} ${f2(x.andel * 100, 1)} p.`).join(', ');
      console.log(`  [${sc.id}] fusjon med salg på ${t.ledd} (${salg}): ΔHHI ${pkt(t.deltaHHI.verdi.punkt)}`);
      if (!t.snittprisendring) console.log(`    ${t.ingenSimulering}`);
      else
        console.log(
          `    simulering med tiltak: snittpris ${spenn(t.snittprisendring)} % (uten tiltak ${spenn(t.utenTiltak)} %), ${t.fusjonert} ${spenn(t.parterPrisendring)} %, tap ${spenn(t.tapProsent, 2)} % av omsetningen` +
            (t.tapMnok ? `, ${spenn(t.tapMnok, 0)} mill. kr` : '') +
            `, kompenserende kostnadsreduksjon ${f2(t.kompenserende?.verdi.punkt, 1)} %`,
        );
    }
    if (sc.status === 'umulig_lukking') {
      console.log(`  Scenario ${sc.id}: LUKKINGEN ER UMULIG Å OPPFYLLE: ${sc.feil}`);
      continue;
    }
    console.log(`  Scenario ${sc.id} (${def.steg.length} steg): ΔK ${f2(sc.deltaK?.verdi.punkt)}, døde lenker ${sc.dodeLenker}`);
    sc.internvolum.forEach((iv) => console.log(`    leddpar ${iv.t}: internvolum ${f2(iv.for?.verdi.punkt)} → ${f2(iv.etter?.verdi.punkt)}`));
    sc.ledd.forEach((l) => console.log(`    ${l.id}: HHI ${pkt(l.hhiFor.verdi.punkt)} → ${pkt(l.hhiEtter.verdi.punkt)} (Δ ${pkt(l.deltaHHI.verdi.punkt)}), Δh ${f2(l.deltah?.verdi.punkt)}`));
    for (const v of sc.vertikale)
      console.log(
        `    leddpar ${v.t}: nye døde ${v.nyeDodeLenker}, døde etter ${v.dodeLenkerEtter}, rivalenes maks HHI^kunde ${pkt(v.rivalHhiFor)} → ${pkt(v.rivalHhiEtter?.verdi.punkt ?? v.rivalHhiEtter?.verdi.hoy)} (${v.rivalMaks || '–'})`,
      );
  }
  if (vurdering.statusQuo)
    for (const v of vurdering.statusQuo.vertikale)
      console.log(`  status quo leddpar ${v.t}: døde lenker ${v.dodeLenkerEtter}, rivalenes maks HHI^kunde ${pkt(v.rivalHhiEtter?.verdi.punkt)} (${v.rivalMaks || '–'})`);
  console.log(`  KINDEX-BESLUTNING (${vurdering.grunnlag === 'status_quo' ? 'status quo' : vurdering.scenario}, ${vurdering.terskelsett.navn}): ${vurdering.beslutning}`);
  for (const b of vurdering.begrunnelser) console.log(`    – ${b.tekst}`);
  if (sak.kindex && sak.kindex.beslutning !== vurdering.beslutning)
    feil.push(`kindex.beslutning i filen (${sak.kindex.beslutning}) ≠ regelen (${vurdering.beslutning})`);
  if (vurdering.myndighetenIEttertid) console.log(`  MYNDIGHETEN I ETTERTID: ${vurdering.myndighetenIEttertid.dom} (${vurdering.myndighetenIEttertid.kode})`);
  if (vurdering.kindexIEttertid) console.log(`  KINDEX I ETTERTID: ${vurdering.kindexIEttertid.dom} (${vurdering.kindexIEttertid.kode})`);
  return { feil, beslutning: vurdering.beslutning, sett, vurdering };
}

function main(): void {
  const katalog = JSON.parse(readFileSync(join(sakmappe, 'index.json'), 'utf8')) as Sakskatalog;
  const feil: string[] = [];
  if (katalog.versjon !== 1 || typeof katalog.generert !== 'string') feil.push('index.json: versjon/generert');
  const filter = process.argv[2];
  const ider = new Set<string>();
  const tabell: string[] = [];
  for (const o of katalog.saker) {
    if (ider.has(o.id)) feil.push(`index.json: dobbel id ${o.id}`);
    ider.add(o.id);
    if (filter && o.id !== filter) continue;
    let sak: Sak;
    try {
      sak = JSON.parse(readFileSync(join(sakmappe, o.fil), 'utf8')) as Sak;
    } catch (e) {
      feil.push(`${o.fil}: ${(e as Error).message}`);
      continue;
    }
    const f = sjekkSak(sak, o.fil);
    for (const k of ['id', 'myndighet', 'aar', 'land', 'sakstype', 'utfall'] as const)
      if (o[k] !== sak[k]) f.push(`index.json avviker for ${k}: ${String(o[k])} ≠ ${String(sak[k])}`);
    if (o.beslutning !== sak.kindex?.beslutning) f.push('index.json avviker for beslutning');
    if (o.utvikling !== sak.etterpa?.utvikling) f.push('index.json avviker for utvikling');
    if (!!o.omgjort !== !!sak.etterpa?.omgjort) f.push('index.json avviker for omgjort');
    if (o.katalogkjede !== sak.etterpa?.katalogkjede) f.push('index.json avviker for katalogkjede');
    if (o.tittel.nb !== sak.tittel.nb || o.tittel.en !== sak.tittel.en) f.push('index.json: tittel avviker');
    if (JSON.stringify(o.kjede) !== JSON.stringify(kjedekort(sak))) f.push('index.json avviker for kjede (kjedekortet)');
    const r = kjor(sak);
    f.push(...r.feil);
    if (o.myndighetenIEttertid !== r.vurdering?.myndighetenIEttertid?.dom) f.push('index.json avviker for myndighetenIEttertid');
    if (o.kindexIEttertid !== r.vurdering?.kindexIEttertid?.dom) f.push('index.json avviker for kindexIEttertid');
    feil.push(...f.map((x) => `${sak.id}: ${x}`));
    tabell.push(`${sak.id.padEnd(28)} ${sak.myndighet.padEnd(19)} ${sak.aar} ${(r.sett ?? '').padEnd(8)} ${sak.utfall.padEnd(34)} ${(r.beslutning ?? '–').padEnd(24)} ${(sak.etterpa?.utvikling ?? '–').padEnd(21)} ${(r.vurdering?.myndighetenIEttertid?.dom ?? '–').padEnd(9)} ${r.vurdering?.kindexIEttertid?.dom ?? '–'}`);
  }
  console.log('\nSak                          Myndighet           År   Sett     Utfall                             Kindex                   Utvikling             Myndighet Kindex');
  tabell.forEach((x) => console.log(x));
  if (feil.length) {
    console.log(`\n${feil.length} feil:`);
    feil.forEach((x) => console.log(`  - ${x}`));
    process.exit(1);
  }
  console.log(`\nAlle ${tabell.length} saker er kontrollert uten feil.`);
}

main();
