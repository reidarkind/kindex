/**
 * Tester for forslagene fra brukervennlighetsgjennomgangen: salg og oppsplitting i scenarier,
 * notasjon og tastatur i grafene, synlig forklaring av trygg havn, sortering og blaing i sakene,
 * innholdsliste, enklere fanenavn, ordliste, veiviser og sletting med angre.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Kjede } from '@kindex/motor';
import { App } from '../App';
import { vis } from './hjelp';
import { Scenarier } from '../komponenter/Scenarier';
import { Linjegraf } from '../komponenter/Linjegraf';
import { notasjon, notasjonSvg } from '../komponenter/Notasjon';
import { BegrepTekst } from '../komponenter/Begrep';
import { hentAlle, lagre, type LagretMarked } from '../lib/lagring';
import { synligeSaker } from '../lib/sakliste';
import { ORDLISTE } from '../lib/ordliste';
import { VEIVISER_NOKKEL, nullstillVeiviser } from '../lib/veiviser';
import { nb } from '../i18n/nb';
import { en } from '../i18n/en';
import sakskatalog from '../../public/saker/index.json';
import type { Sakskatalog } from '@kindex/motor/modell';

const T = { timeout: 30000 };
const saker = (sakskatalog as unknown as Sakskatalog).saker;

function kjede(): Kjede {
  return {
    id: 'k',
    navn: 'Test',
    aar: 2026,
    ledd: [
      {
        id: 'l1',
        navn: 'Produsent',
        malegrunnlag: 'volum',
        konkurranseform: 'ukjent',
        aktorer: [
          { id: 'a', navn: 'Produsent A', andel: 0.5 },
          { id: 'b', navn: 'Produsent B', andel: 0.3 },
          { id: 'c', navn: 'Produsent C', andel: 0.2 },
        ],
      },
      { id: 'l2', navn: 'Detaljist', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: [{ id: 'd', navn: 'Detaljist A', andel: 0.6 }, { id: 'e', navn: 'Detaljist B', andel: 0.4 }] },
    ],
    leddpar: [{ t: 0, tilgang: [] }],
  };
}

const marked = (scenarier: LagretMarked['scenarier'] = []): LagretMarked => ({ id: 'm', navn: 'Testmarked', endret: '', kjede: kjede(), scenarier });

beforeEach(() => {
  localStorage.clear();
  nullstillVeiviser();
});

describe('salg og oppsplitting i scenarier', () => {
  it('lager et salg mellom to aktører på samme ledd', async () => {
    let siste: LagretMarked | null = null;
    vis(<Scenarier marked={marked()} valg={{}} onEndre={(m) => (siste = m)} />);
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'salg');
    expect(screen.getByText(/selger en del av virksomheten/)).toBeInTheDocument();
    // Kjøperen velges blant de andre aktørene på leddet, aldri selgeren selv eller et annet ledd.
    const kjoper = screen.getByLabelText('Kjøper (aktør på samme ledd)');
    expect(within(kjoper).getAllByRole('option').map((x) => x.textContent)).toEqual(['Produsent B', 'Produsent C']);
    await userEvent.selectOptions(kjoper, 'c');
    const andel = screen.getByLabelText('Andel av leddet som selges (%)');
    await userEvent.clear(andel);
    await userEvent.type(andel, '20');
    await userEvent.click(screen.getByRole('button', { name: 'Lag scenario' }));
    expect(siste!.scenarier).toHaveLength(1);
    const s = siste!.scenarier[0]!;
    expect(s.steg).toEqual([{ type: 'salg', ledd: 'l1', selger: 'a', kjoper: 'c', andel: 0.2 }]);
    expect(s.navn).toBe('Salg på Produsent: Produsent A overfører 20 % til Produsent C');
    expect(s.kjede.ledd[0]!.aktorer.map((a) => a.andel)).toEqual([0.3, 0.3, 0.4]);
  });

  it('stopper et salg som er større enn selgerens andel', async () => {
    let kalt = false;
    vis(<Scenarier marked={marked()} valg={{}} onEndre={() => (kalt = true)} />);
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'salg');
    const andel = screen.getByLabelText('Andel av leddet som selges (%)');
    await userEvent.clear(andel);
    await userEvent.type(andel, '60');
    await userEvent.click(screen.getByRole('button', { name: 'Lag scenario' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Andelen som selges, må være over 0 og høyst det Produsent A har (50 %).');
    expect(kalt).toBe(false);
  });

  it('krever at andelene i en oppsplitting summerer til aktørens andel', async () => {
    let siste: LagretMarked | null = null;
    vis(<Scenarier marked={marked()} valg={{}} onEndre={(m) => (siste = m)} />);
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'oppsplitting');
    // Forslaget deler aktøren i to like store enheter.
    expect(screen.getByDisplayValue('Produsent A 1')).toBeInTheDocument();
    expect(screen.getByText('Sum for enhetene: 50 % av 50 %.')).toBeInTheDocument();
    const andel2 = screen.getByLabelText('Andel av leddet for enhet 2 (%)');
    await userEvent.clear(andel2);
    await userEvent.type(andel2, '10');
    await userEvent.click(screen.getByRole('button', { name: 'Lag scenario' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Andelene til enhetene summerer til 35 %, men Produsent A har 50 %. Summen må være lik.');
    expect(siste).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Gi resten til siste enhet' }));
    expect(screen.getByText('Sum for enhetene: 50 % av 50 %.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Lag scenario' }));
    const s = siste!.scenarier[0]!;
    expect(s.steg).toEqual([{ type: 'oppsplitting', ledd: 'l1', aktor: 'a', nye: [{ navn: 'Produsent A 1', andel: 0.25 }, { navn: 'Produsent A 2', andel: 0.25 }] }]);
    expect(s.kjede.ledd[0]!.aktorer.map((a) => a.navn)).toEqual(['Produsent A 1', 'Produsent A 2', 'Produsent B', 'Produsent C']);
  });

  it('har skjemaene på engelsk', async () => {
    vis(<Scenarier marked={marked()} valg={{}} onEndre={() => {}} />, { sprak: 'en' });
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'oppsplitting');
    expect(screen.getByText(/divided into several independent units/)).toBeInTheDocument();
    expect(screen.getByLabelText('Share of the stage for unit 1 (%)')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'salg');
    expect(screen.getByLabelText('Buyer (firm at the same stage)')).toBeInTheDocument();
  });

  it('viser samme resultatvisning som de andre stegene, med vurdering etter grenseverdier', async () => {
    const salg = { type: 'salg', ledd: 'l1', selger: 'a', kjoper: 'c', andel: 0.2 } as const;
    await lagre({ ...marked([{ id: 's1', navn: 'Salg til C', kjede: kjede(), endringer: [], steg: [salg], vis: true }]), id: 'salg-test' });
    vis(<App />, { sti: '/mine/salg-test?fane=scenarier' });
    expect(await screen.findByRole('heading', { name: 'Vurdering etter grenseverdier' }, T)).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Før og etter, side ved side' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Endrede andeler' })).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: 'Vurdering etter grenseverdier' }, T)).toBeInTheDocument();
  });
});

describe('grafene', () => {
  const serier = [
    { navn: 'h_t Grossist', punkter: [{ x: 2020, y: 1 }, { x: 2021, y: 2 }, { x: 2022, y: 1.5 }] },
    { navn: 'K', stiplet: true, punkter: [{ x: 2020, y: 2 }, { x: 2021, y: 3 }, { x: 2022, y: 2.5 }] },
  ];

  it('setter indekser og eksponenter i SVG-etiketter', () => {
    const { container } = vis(<Linjegraf tittel="Historikk" xNavn="År" yNavn="nats" serier={serier} />);
    const etikett = [...container.querySelectorAll('svg text.etikett')].find((t) => t.textContent === 'ht Grossist');
    expect(etikett).toBeDefined();
    expect(etikett!.querySelector('tspan.senket')?.textContent).toBe('t');
    // Tegnforklaringen bruker <sub>.
    expect(container.querySelector('.tegnforklaring sub')?.textContent).toBe('t');
  });

  it('notasjonSvg hever eksponenter og flytter teksten etterpå tilbake', () => {
    const { container } = render(<svg><text>{notasjonSvg('e^K veier og h_t')}</text></svg>);
    expect(container.textContent).toBe('eK veier og ht');
    expect(container.querySelector('tspan.hevet')?.textContent).toBe('K');
    const tilbake = container.querySelector('tspan.hevet')!.nextElementSibling!;
    expect(Number.parseFloat(tilbake.getAttribute('dy')!)).toBeGreaterThan(0);
    expect(notasjonSvg('Grossist')).toBe('Grossist');
  });

  it('lar id-er med understrek fra motoren stå', () => {
    const { container } = render(<p>{notasjon('Fant ikke aktøren ledd_a; HHI_t og h_t')}</p>);
    expect(container.textContent).toBe('Fant ikke aktøren ledd_a; HHIt og ht');
    expect(container.querySelectorAll('sub')).toHaveLength(2);
  });

  it('velger år med tastaturet: piltaster flytter, Enter velger', async () => {
    const valgt: number[] = [];
    vis(<Linjegraf tittel="Historikk" xNavn="År" yNavn="nats" serier={serier} merketX={2021} onVelgX={(x) => valgt.push(x)} />);
    const graf = screen.getByRole('slider', { name: 'Velg år i grafen: Historikk' });
    expect(graf).toHaveAttribute('aria-valuenow', '2021');
    expect(graf).toHaveAttribute('aria-valuetext', '2021 (valgt)');
    expect(graf).toHaveAccessibleDescription(/piltastene flytter mellom verdiene, Enter velger/);
    graf.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(graf).toHaveAttribute('aria-valuenow', '2021');
    await userEvent.keyboard('{ArrowRight}');
    expect(graf).toHaveAttribute('aria-valuenow', '2022');
    // Verktøytipset følger siktet, så verdiene kan leses uten mus.
    expect(screen.getByRole('status')).toHaveTextContent('År 2022');
    await userEvent.keyboard('{Enter}');
    expect(valgt).toEqual([2022]);
    await userEvent.keyboard('{Home}{Enter}');
    expect(valgt).toEqual([2022, 2020]);
  });

  it('er ikke en glidebryter når grafen ikke har noe å velge', () => {
    vis(<Linjegraf tittel="Historikk" xNavn="År" yNavn="nats" serier={serier} />);
    expect(screen.queryByRole('slider')).toBeNull();
  });
});

describe('sakene', () => {
  it('søker også i myndighet, land og marked', () => {
    const treff = (sok: string, o = nb) => synligeSaker(saker, new URLSearchParams({ sok }), o).map((s) => s.id);
    expect(treff('konkurransetilsynet')).toHaveLength(saker.filter((s) => s.myndighet === 'konkurransetilsynet').length);
    expect(treff('sverige').length).toBe(saker.filter((s) => s.land === 'SE').length);
    expect(treff('sweden', en).length).toBe(saker.filter((s) => s.land === 'SE').length);
    const medMarked = saker.find((s) => s.kjede?.navn)!;
    expect(treff(medMarked.kjede!.navn)).toContain(medMarked.id);
    // Alle ordene må finnes.
    expect(treff('konkurransetilsynet finnesikke')).toEqual([]);
  });

  it('sorterer etter år, myndighet og land', () => {
    const rekke = (sorter: string) => synligeSaker(saker, new URLSearchParams(sorter ? { sorter } : {}), nb);
    const aar = (l: typeof saker) => l.map((s) => s.aar);
    expect(aar(rekke(''))).toEqual([...aar(saker)].sort((a, b) => b - a));
    expect(aar(rekke('eldst'))).toEqual([...aar(saker)].sort((a, b) => a - b));
    const myndigheter = rekke('myndighet').map((s) => nb.saker.myndighet[s.myndighet]!);
    expect(myndigheter).toEqual([...myndigheter].sort((a, b) => a.localeCompare(b, 'nb-NO')));
    const land = rekke('land').map((s) => nb.saker.land[s.land]!);
    expect(land).toEqual([...land].sort((a, b) => a.localeCompare(b, 'nb-NO')));
  });

  it('sorteringen velges i sakslisten og følger med til forrige/neste på sakssiden', async () => {
    vis(<App />, { sti: '/saker?myndighet=konkurransetilsynet' });
    const sorter = await screen.findByLabelText('Sorter etter', {}, T);
    await userEvent.selectOptions(sorter, 'eldst');
    const utvalg = synligeSaker(saker, new URLSearchParams({ myndighet: 'konkurransetilsynet', sorter: 'eldst' }), nb);
    const tabell = screen.getByRole('table', { name: 'Sakene som liste' });
    const rader = within(tabell).getAllByRole('row').slice(1);
    expect(rader.map((r) => within(r).getAllByRole('link')[0]!.textContent)).toEqual(utvalg.map((s) => s.tittel.nb));
    // Åpne den andre saken i utvalget: forrige er den første, neste den tredje.
    await userEvent.click(within(rader[1]!).getAllByRole('link')[0]!);
    await screen.findByRole('heading', { level: 1, name: utvalg[1]!.tittel.nb }, T);
    const nav = screen.getByRole('navigation', { name: 'Forrige og neste sak' });
    expect(within(nav).getByText(`Sak 2 av ${utvalg.length} i utvalget ditt`)).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: new RegExp(`^Forrige sak`) })).toHaveAttribute('href', `/saker/${utvalg[0]!.id}`);
    await userEvent.click(within(nav).getByRole('link', { name: /Neste sak/ }));
    await screen.findByRole('heading', { level: 1, name: utvalg[2]!.tittel.nb }, T);
    // Filteret og sorteringen er med videre.
    expect(within(screen.getByRole('navigation', { name: 'Forrige og neste sak' })).getByText(`Sak 3 av ${utvalg.length} i utvalget ditt`)).toBeInTheDocument();
    expect(within(screen.getByRole('navigation', { name: 'Brødsmuler' })).getByRole('link', { name: 'Saker' })).toHaveAttribute('href', '/saker?myndighet=konkurransetilsynet&sorter=eldst');
  });

  it('en sak åpnet direkte blar i hele listen', async () => {
    const alle = synligeSaker(saker, new URLSearchParams(), en);
    vis(<App />, { sti: `/saker/${alle[0]!.id}`, sprak: 'en' });
    const nav = await screen.findByRole('navigation', { name: 'Previous and next case' }, T);
    expect(within(nav).getByText(`Case 1 of ${alle.length}`)).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: /Previous case/ })).toBeNull();
    expect(within(nav).getByRole('link', { name: /Next case/ })).toHaveAttribute('href', `/saker/${alle[1]!.id}`);
  });

  it('forklarer trygg havn i synlig tekst, ikke bare ved hover', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015' });
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    const rad = (await screen.findAllByText('Trygg havn', {}, T))[0]!.closest('.sakrad')!;
    const merknad = rad.querySelector('dd.sakrad-merknad');
    expect(merknad?.textContent?.length).toBeGreaterThan(10);
    expect(rad.querySelector('[title]')).toBeNull();
  });
});

describe('kjedesiden', () => {
  it('har en innholdsliste som hopper til seksjonene', async () => {
    vis(<App />, { sti: '/katalog/dagligvare/2015' });
    await screen.findByRole('heading', { name: 'Kort fortalt' }, T);
    const nav = screen.getByRole('navigation', { name: 'På denne siden' });
    // jsdom har ingen bred skjerm: listen er sammenfoldet til den åpnes.
    fireEvent.click(within(nav).getByText('På denne siden'));
    await waitFor(() =>
      expect(within(nav).getAllByRole('button').map((b) => b.textContent)).toEqual(
        expect.arrayContaining(['Kjeden', 'Kort fortalt', 'Nøkkeltall', 'Per ledd', 'Historikk', 'Hvor robust er svaret?']),
      ),
    );
    await userEvent.click(within(nav).getByRole('button', { name: 'Historikk' }));
    expect(document.activeElement).toBe(document.getElementById('historikk-t'));
    // En sammenfoldet seksjon åpnes når leseren hopper dit.
    const kilder = document.getElementById('kilder-og-dekning') as HTMLDetailsElement;
    expect(kilder.open).toBe(false);
    fireEvent.click(within(nav).getByText('På denne siden'));
    await userEvent.click(within(nav).getByRole('button', { name: 'Kilder og antakelser' }));
    expect(kilder.open).toBe(true);
    expect(document.activeElement).toBe(kilder.querySelector('summary'));
  }, 60000);
});

describe('fanenavn og ordliste', () => {
  it('fanene har enkle navn med fagordet under', async () => {
    await lagre({ ...marked(), id: 'fane-test' });
    vis(<App />, { sti: '/mine/fane-test?fane=analyse' });
    const fane = await screen.findByRole('tab', { name: /Tilpass til observerte marginer/ }, T);
    expect(fane).toHaveTextContent('Kalibrering');
    expect(screen.getByRole('tab', { name: /Hvor robust er svaret\?/ })).toHaveTextContent('Følsomhet for dekningsgrad');
    await userEvent.click(fane);
    expect(screen.getByRole('heading', { level: 2, name: /Tilpass til observerte marginer/ })).toBeInTheDocument();
  });

  it('dekker hvert begrep i GLOSSARY.md', () => {
    const glossar = readFileSync(resolve(process.cwd(), '../GLOSSARY.md'), 'utf-8');
    const oppslag = [...glossar.matchAll(/^\*\*(.+?)\*\*:/gm)].map((m) => m[1]!);
    expect(oppslag.length).toBeGreaterThan(30);
    const dekket = new Set(ORDLISTE.filter((b) => b.glossar !== null).map((b) => b.glossar ?? b.nb.ord));
    expect(oppslag.filter((x) => !dekket.has(x))).toEqual([]);
    // Hvert begrep har tekst på begge språk og en entydig id.
    expect(new Set(ORDLISTE.map((b) => b.id)).size).toBe(ORDLISTE.length);
    for (const b of ORDLISTE) for (const s of ['nb', 'en'] as const) expect(b[s].ord.length * b[s].tekst.length, `${b.id} (${s})`).toBeGreaterThan(0);
  });

  for (const [sprak, tittel, ord, formel] of [
    ['nb', 'Begreper', ['Kundemøtt HHI', 'Død lenke', 'Lukking', 'Friksjonsnivå'], 'Vis formel og sats for Død lenke'],
    ['en', 'Glossary', ['Customer-facing HHI', 'Dead link', 'Closure', 'Friction level'], 'Show formula and theorem for Dead link'],
  ] as const) {
    it(`ordlisten forklarer begrepene og viser veien til formelen (${sprak})`, async () => {
      vis(<App />, { sti: '/begreper', sprak });
      expect(await screen.findByRole('heading', { level: 1, name: tittel }, T)).toBeInTheDocument();
      for (const x of ord) expect(screen.getByText(x, { selector: 'dt' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: tittel })).toHaveAttribute('href', '/begreper');
      await userEvent.click(screen.getByRole('button', { name: formel }));
      expect(within(screen.getByRole('dialog')).getByRole('heading', { level: 2 })).toHaveTextContent(sprak === 'nb' ? 'Død lenke' : 'Dead link');
    });
  }

  it('søket snevrer inn ordlisten, og ?ord= hopper til begrepet', async () => {
    vis(<App />, { sti: '/begreper?ord=dod-lenke' });
    await screen.findByRole('heading', { level: 1, name: 'Begreper' }, T);
    expect(document.activeElement).toBe(document.getElementById('ord-dod-lenke'));
    await userEvent.type(screen.getByRole('searchbox'), 'friksjonsnivå');
    expect(screen.getByText('Friksjonsnivå', { selector: 'dt' })).toBeInTheDocument();
    expect(screen.queryByText('Død lenke', { selector: 'dt' })).toBeNull();
  });

  it('begreper i løpende tekst åpner forklaringen', async () => {
    vis(<BegrepTekst>Er h_t under h*, er kundemøtt HHI over terskelen. Kundemøtt HHI er skarpest.</BegrepTekst>);
    // Bare første forekomst lenkes, og notasjonen i resten av teksten settes som før.
    const knapper = screen.getAllByRole('button');
    expect(knapper).toHaveLength(1);
    expect(knapper[0]).toHaveAccessibleName('kundemøtt HHI: vis forklaring');
    expect(document.querySelector('sub')?.textContent).toBe('t');
    await userEvent.click(knapper[0]!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading')).toHaveTextContent('Kundemøtt HHI');
    expect(within(dialog).getByText(/slik kundene på neste ledd faktisk møter den/)).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'Se alle begrepene' })).toHaveAttribute('href', '/begreper?ord=kundemott-hhi');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(knapper[0]);
  });

  it('lenker ikke hverdagsord', () => {
    vis(<BegrepTekst>Hvert ledd har aktører med en andel, og en lenke til neste ledd.</BegrepTekst>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('veiviseren i Mine markeder', () => {
  it('leder gjennom stegene, kan lukkes, og huskes', async () => {
    await lagre({ ...marked(), id: 'veiviser-test' });
    const { unmount } = vis(<App />, { sti: '/mine/veiviser-test?fane=rediger' });
    const boks = (await screen.findByRole('heading', { name: 'Kom i gang: ditt første marked' }, T)).closest('section')!;
    expect(within(boks).getByRole('heading', { level: 3 })).toHaveTextContent('Steg 1 av 5: Gi leddene navn');
    expect(within(boks).getByRole('button', { name: 'Forrige steg' })).toBeDisabled();
    for (const tittel of ['Legg inn aktører og andeler', 'Sett tilgangen mellom leddene', 'Se analysen']) {
      await userEvent.click(within(boks).getByRole('button', { name: 'Neste steg' }));
      expect(within(boks).getByRole('heading', { level: 3 })).toHaveTextContent(tittel);
    }
    // Steget tar brukeren til riktig fane.
    await userEvent.click(within(boks).getByRole('button', { name: 'Gå til analysen' }));
    expect(screen.getByRole('tab', { name: 'Analyse' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(boks).getByRole('button', { name: 'Neste steg' }));
    await userEvent.click(within(boks).getByRole('button', { name: 'Gå til scenariene' }));
    expect(screen.getByRole('tab', { name: 'Scenarier' })).toHaveAttribute('aria-selected', 'true');
    expect(JSON.parse(localStorage.getItem(VEIVISER_NOKKEL)!)).toEqual({ lukket: false, steg: 4 });
    await userEvent.click(within(boks).getByRole('button', { name: 'Skjul veiledningen' }));
    expect(screen.queryByRole('heading', { name: 'Kom i gang: ditt første marked' })).toBeNull();
    expect(JSON.parse(localStorage.getItem(VEIVISER_NOKKEL)!).lukket).toBe(true);
    // Neste besøk: veiledningen er fortsatt lukket, men kan hentes fram igjen.
    unmount();
    nullstillVeiviser();
    vis(<App />, { sti: '/mine/veiviser-test?fane=rediger', sprak: 'en' });
    const hent = await screen.findByRole('button', { name: 'Show the guide' }, T);
    expect(screen.queryByRole('heading', { name: 'Get started: your first market' })).toBeNull();
    await userEvent.click(hent);
    expect(screen.getByRole('heading', { name: 'Get started: your first market' })).toBeInTheDocument();
  });
});

describe('sletting uten bekreftelsesdialog', () => {
  it('et slettet marked kan hentes tilbake', async () => {
    await lagre({ ...marked(), id: 'slett-test', navn: 'Skal slettes' });
    vis(<App />, { sti: '/mine' });
    await userEvent.click(await screen.findByRole('button', { name: 'Slett Skal slettes' }, T));
    expect(await screen.findByText('«Skal slettes» er slettet fra denne nettleseren.')).toBeInTheDocument();
    expect((await hentAlle()).some((m) => m.id === 'slett-test')).toBe(false);
    const angre = screen.getByRole('button', { name: 'Angre slettingen' });
    expect(document.activeElement).toBe(angre);
    await userEvent.click(angre);
    expect(await screen.findByRole('link', { name: 'Skal slettes' })).toBeInTheDocument();
    expect((await hentAlle()).some((m) => m.id === 'slett-test')).toBe(true);
    expect(screen.queryByText(/er slettet fra denne nettleseren/)).toBeNull();
  });

  it('et slettet scenario kan angres', async () => {
    const fusjon = { type: 'horisontal_fusjon', ledd: 'l1', aktorer: ['a', 'b'] } as const;
    await lagre({ ...marked([{ id: 's1', navn: 'A + B', kjede: kjede(), endringer: [], steg: [{ ...fusjon, aktorer: [...fusjon.aktorer] }], vis: false }]), id: 'slett-scenario' });
    vis(<App />, { sti: '/mine/slett-scenario?fane=scenarier' });
    await userEvent.click(await screen.findByRole('button', { name: 'Slett scenariet A + B' }, T));
    expect(screen.queryByDisplayValue('A + B')).toBeNull();
    const melding = screen.getByText('Scenariet «A + B» er slettet.').closest('p')!;
    await userEvent.click(within(melding).getByRole('button', { name: /Angre/ }));
    expect(screen.getByDisplayValue('A + B')).toBeInTheDocument();
    expect(screen.queryByText('Scenariet «A + B» er slettet.')).toBeNull();
  });
});
