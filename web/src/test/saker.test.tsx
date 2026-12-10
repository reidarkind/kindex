import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { vis } from './hjelp';
import sakskatalog from '../../public/saker/index.json';

const T = { timeout: 30000 };

describe('saksbiblioteket', () => {
  for (const sprak of ['nb', 'en'] as const) {
    it(`listen og matrisen (${sprak})`, async () => {
      vis(<App />, { sti: '/saker', sprak });
      expect(await screen.findByRole('heading', { level: 1, name: sprak === 'nb' ? 'Saker' : 'Cases' }, T)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: sprak === 'nb' ? 'Myndigheten, Kindex og ettertiden' : 'The authority, Kindex and hindsight' })).toBeInTheDocument();
      const tabell = screen.getByRole('table', { name: sprak === 'nb' ? 'Sakene som liste' : 'The cases as a list' });
      expect(within(tabell).getAllByRole('row')).toHaveLength(sakskatalog.saker.length + 1);
      expect(screen.queryByText(/Noe gikk galt|Something went wrong/)).toBeNull();
      expect(document.title).toMatch(/Kindex$/);
    });

    for (const s of sakskatalog.saker) {
      it(`${s.id} (${sprak})`, async () => {
        vis(<App />, { sti: `/saker/${s.id}`, sprak });
        const tittel = sprak === 'en' ? (s.tittel.en ?? s.tittel.nb) : s.tittel.nb;
        expect(await screen.findByRole('heading', { level: 1, name: tittel }, T)).toBeInTheDocument();
        // De tre lagene i rekkefølge, og kildelisten til slutt.
        const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '');
        const lag = sprak === 'nb' ? ['Hva myndigheten gjorde', 'Hva Kindex ville konkludert', 'I etterpåklokskapens lys', 'Kilder'] : ['What the authority did', 'What Kindex would have concluded', 'With hindsight', 'Sources'];
        const plass = lag.map((l) => h2.findIndex((x) => x.includes(l)));
        expect(plass.every((i) => i >= 0)).toBe(true);
        expect([...plass].sort((a, b) => a - b)).toEqual(plass);
        expect(document.getElementById('kilde-K1')).not.toBeNull();
        // Uavklarte saker forklarer hvorfor, og hva som ville avgjort dem.
        if (s.utvikling === 'uavklart') {
          expect(screen.getByRole('heading', { name: sprak === 'nb' ? 'Hvorfor uavklart?' : 'Why unresolved?' })).toBeInTheDocument();
          expect(screen.getByRole('heading', { name: sprak === 'nb' ? 'Hva ville avgjort saken?' : 'What would settle it?' })).toBeInTheDocument();
        }
        expect(screen.queryByText(/Noe gikk galt|Something went wrong/)).toBeNull();
        expect(document.title).toBe(`${tittel} – Kindex`);
      });
    }
  }

  it('filteret snevrer inn listen', async () => {
    vis(<App />, { sti: '/saker?myndighet=konkurransetilsynet' });
    const n = sakskatalog.saker.filter((s) => s.myndighet === 'konkurransetilsynet').length;
    expect(await screen.findByText(`${n} av ${sakskatalog.saker.length} saker`, {}, T)).toBeInTheDocument();
    // Søket dekker også markedet, så «Coop» treffer flere dagligvaresaker; «Coop ICA 2015» treffer én.
    await userEvent.type(screen.getByRole('searchbox'), 'Coop ICA 2015');
    expect(await screen.findByText(`1 av ${sakskatalog.saker.length} saker`)).toBeInTheDocument();
  });

  it('snarveien viser sakene der myndigheten bommet, og filteret står i adressen', async () => {
    vis(<App />, { sti: '/saker' });
    const n = sakskatalog.saker.filter((s) => s.myndighetenIEttertid === 'bommet').length;
    expect(n).toBeGreaterThan(0);
    await userEvent.click(await screen.findByRole('link', { name: `Saker der myndigheten bommet (${n})` }, T));
    expect(await screen.findByText(`${n} av ${sakskatalog.saker.length} saker`)).toBeInTheDocument();
    const tabell = screen.getByRole('table', { name: 'Sakene som liste' });
    expect(within(tabell).getAllByRole('row')).toHaveLength(n + 1);
    expect(within(tabell).getAllByText('Bommet').length).toBeGreaterThanOrEqual(n);
  });

  it('listen har kolonnene for hva som skjedde og de to dommene', async () => {
    vis(<App />, { sti: '/saker', sprak: 'en' });
    await screen.findByRole('heading', { level: 1, name: 'Cases' }, T);
    const tabell = screen.getByRole('table', { name: 'The cases as a list' });
    for (const k of ['What happened', 'The authority in hindsight', 'Kindex in hindsight']) expect(within(tabell).getByRole('columnheader', { name: k })).toBeInTheDocument();
  });

  it('lag 3 viser utviklingen og begge dommene med begrunnelse fra regelen', async () => {
    vis(<App />, { sti: '/saker/sats-elixia-2014' });
    expect(await screen.findByRole('heading', { name: 'Dommene i ettertid' }, T)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hva skjedde med konkurransen' })).toBeInTheDocument();
    expect(screen.getAllByText('Konkurransen svekket').length).toBeGreaterThan(0);
    expect(await screen.findByText(/vilkårene strakk ikke til/, {}, T)).toBeInTheDocument();
    expect(screen.getByText(/Kindex ga «grunnlag for inngrep», og konkurransen svekket seg/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hvordan dommene regnes' })).toBeInTheDocument();
  });

  it('uavklart sak: hvorfor uavklart, og hva som ville avgjort den, med dommene fra motoren', async () => {
    vis(<App />, { sti: '/saker/svedala-skega-1995' });
    const h = await screen.findByRole('heading', { name: 'Hva ville avgjort saken?' }, T);
    expect(screen.getByRole('heading', { name: 'Hvorfor uavklart?' })).toBeInTheDocument();
    const rader = within(h.closest('section')!).getAllByRole('listitem');
    expect(rader).toHaveLength(2);
    // Godkjent uten tiltak, Kindex «grunnlag for inngrep»: svekket ⇒ myndigheten bommet, Kindex traff; holdt ⇒ omvendt.
    expect(within(rader[0]!).getByText('Konkurransen svekket')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('Hvis')).toBeInTheDocument();
    expect(await within(rader[0]!).findByTitle('Myndigheten i ettertid: Bommet', {}, T)).toBeInTheDocument();
    expect(within(rader[0]!).getByTitle('Kindex i ettertid: Traff')).toBeInTheDocument();
    expect(within(rader[1]!).getByTitle('Myndigheten i ettertid: Traff')).toBeInTheDocument();
    expect(within(rader[1]!).getByTitle('Kindex i ettertid: Bommet')).toBeInTheDocument();
  });

  it('avgjort sak med svakt grunnlag: hva kunne snudd dommen (en)', async () => {
    vis(<App />, { sti: '/saker/sats-elixia-2014', sprak: 'en' });
    const h = await screen.findByRole('heading', { name: 'What could overturn the verdict?' }, T);
    expect(screen.queryByRole('heading', { name: 'Why unresolved?' })).toBeNull();
    const rader = within(h.closest('section')!).getAllByRole('listitem');
    expect(rader).toHaveLength(2);
    expect(within(rader[1]!).getByText('If')).toBeInTheDocument();
    expect(await within(rader[1]!).findByTitle('The authority in hindsight: Hit', {}, T)).toBeInTheDocument();
  });

  it('omgjort vedtak vises med grunn, og myndigheten bommet uansett utviklingen', async () => {
    vis(<App />, { sti: '/saker/airtours-first-choice-1999', sprak: 'en' });
    expect(await screen.findByRole('heading', { name: 'Overturned' }, T)).toBeInTheDocument();
    expect(screen.getByText(/The decision was overturned by the Court of First Instance \(T-342\/99\) in 2002\./)).toBeInTheDocument();
    expect(await screen.findByText(/Under the rule that is a miss, whatever happened in the market/, {}, T)).toBeInTheDocument();
  });

  it('fotnotelenkene hopper til kildelisten, og kildelisten lenker ut', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015' });
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    const lenker = screen.getAllByRole('link', { name: 'Kilde K1' });
    expect(lenker.length).toBeGreaterThan(3);
    await userEvent.click(lenker[0]!);
    const mål = document.getElementById('kilde-K1')!;
    expect(document.activeElement).toBe(mål);
    const ut = within(mål).getByRole('link');
    expect(ut).toHaveAttribute('href', expect.stringMatching(/^https:\/\/konkurransetilsynet\.no\//));
    expect(ut).toHaveAttribute('target', '_blank');
    // Hver fotnote har lenker; ingen henvisning står igjen som rå tekst i et avsnitt.
    const fotnoter = document.querySelectorAll('sup.fotnote');
    expect(fotnoter.length).toBeGreaterThan(10);
    fotnoter.forEach((f) => expect(f.querySelector('a')).not.toBeNull());
    document.querySelectorAll('.saklag p').forEach((p) => {
      const ren = [...p.childNodes].map((n) => (n.nodeType === 3 ? n.textContent : '')).join('');
      expect(ren).not.toMatch(/\[K\d/);
    });
  });

  it('fotnotelenken er en gyldig rute, så den virker i ny fane og når den kopieres', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015' });
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    const lenke = screen.getAllByRole('link', { name: 'Kilde K1' })[0]!;
    expect(lenke).toHaveAttribute('href', '/saker/coop-ica-2015?kilde=K1');
    // Ctrl-klikk overlates til nettleseren (ny fane); siden hopper ikke.
    const bruker = userEvent.setup();
    await bruker.keyboard('{Control>}');
    await bruker.click(lenke);
    await bruker.keyboard('{/Control}');
    expect(document.activeElement).not.toBe(document.getElementById('kilde-K1'));
  });

  it('en adresse med ?kilde= hopper til kilden når saken er lastet', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015?kilde=K2' });
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    expect(document.activeElement).toBe(document.getElementById('kilde-K2'));
  });

  it('saksiden viser Kindex-beslutningen fra motoren med begrunnelse', async () => {
    vis(<App />, { sti: '/saker/telia-tele2-2015', sprak: 'en' });
    const boks = (await screen.findByRole('heading', { name: 'The Kindex decision' }, T)).closest('div')!;
    expect(within(boks).getByText('Should be investigated')).toBeInTheDocument();
    expect(within(boks).getByText(/outside EU 2004/)).toBeInTheDocument();
    expect(screen.getAllByText('ICE').length).toBeGreaterThan(0);
  });

  it('forsiden har et inngangskort til sakene', async () => {
    vis(<App />, { sti: '/' });
    expect(await screen.findByRole('link', { name: /Sakene/ }, T)).toHaveAttribute('href', '/saker');
  });

  it('kjedesiden lenker til sakene om kjeden', async () => {
    vis(<App />, { sti: '/katalog/dagligvare/2015' });
    expect(await screen.findByRole('link', { name: 'Coop / ICA Norge' }, T)).toHaveAttribute('href', '/saker/coop-ica-2015');
  });
});
