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
      const tabell = screen.getAllByRole('table').at(-1)!;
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
        expect(screen.queryByText(/Noe gikk galt|Something went wrong/)).toBeNull();
        expect(document.title).toBe(`${tittel} – Kindex`);
      });
    }
  }

  it('filteret snevrer inn listen', async () => {
    vis(<App />, { sti: '/saker?myndighet=konkurransetilsynet' });
    const n = sakskatalog.saker.filter((s) => s.myndighet === 'konkurransetilsynet').length;
    expect(await screen.findByText(`${n} av ${sakskatalog.saker.length} saker`, {}, T)).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'Coop');
    expect(await screen.findByText(`1 av ${sakskatalog.saker.length} saker`)).toBeInTheDocument();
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
