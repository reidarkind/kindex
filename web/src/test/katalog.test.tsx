import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { vis } from './hjelp';
import { leddFraNavn, passerSok } from '../sider/KatalogSide';
import katalog from '../../public/katalog/index.json';
import sakskatalog from '../../public/saker/index.json';

const T = { timeout: 30000 };
const nFulle = katalog.kjeder.length;
const nSaker = sakskatalog.saker.length;

/** Kortene (lenkene) under en seksjon, funnet via overskriften. */
function kortUnder(overskrift: RegExp) {
  const seksjon = screen.getByRole('heading', { level: 2, name: overskrift }).closest('section')!;
  return within(seksjon).queryAllByRole('link');
}

describe('katalogen', () => {
  it('hjelperne', () => {
    expect(leddFraNavn('Kjøtt: bonde → slakteri → foredling → dagligvarekjede')).toBe(4);
    expect(leddFraNavn('Torsk')).toBe(1);
    expect(passerSok('', ['x'])).toBe(true);
    expect(passerSok('coop ICA', ['Coop / ICA', undefined])).toBe(true);
    expect(passerSok('coop rema', ['Coop / ICA'])).toBe(false);
  });

  it('sakene i index.json har kjedekortet', () => {
    for (const s of sakskatalog.saker) {
      expect(s.kjede, s.id).toBeDefined();
      expect(s.kjede.ledd).toBeGreaterThan(0);
      expect(s.kjede.aktorer).toBeGreaterThan(0);
      expect(s.kjede.storsteAndel).toBeGreaterThan(0);
      expect(s.kjede.storsteAndel).toBeLessThanOrEqual(1);
    }
  });

  for (const sprak of ['nb', 'en'] as const) {
    it(`to seksjoner med antall i overskriften (${sprak})`, async () => {
      vis(<App />, { sti: '/katalog', sprak });
      const fulle = sprak === 'nb' ? `Fulle verdikjeder (${nFulle})` : `Full value chains (${nFulle})`;
      const fraSaker = sprak === 'nb' ? `Kjeder fra saker (${nSaker})` : `Chains from cases (${nSaker})`;
      expect(await screen.findByRole('heading', { level: 2, name: fulle }, T)).toBeInTheDocument();
      expect(await screen.findByRole('heading', { level: 2, name: fraSaker }, T)).toBeInTheDocument();
      // De fulle kjedene kommer først.
      const h2 = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
      expect(h2.indexOf(fulle)).toBeLessThan(h2.indexOf(fraSaker));
      expect(kortUnder(/^(Fulle verdikjeder|Full value chains)/)).toHaveLength(nFulle);
      expect(kortUnder(/^(Kjeder fra saker|Chains from cases)/)).toHaveLength(nSaker);
      expect(screen.getAllByText(sprak === 'nb' ? 'fra sak' : 'from case')).toHaveLength(nSaker);
      const anslatte = sakskatalog.saker.filter((s) => s.kjede.anslatt).length;
      expect(anslatte).toBeGreaterThan(0);
      expect(screen.getAllByText(sprak === 'nb' ? 'andeler delvis anslått' : 'shares partly estimated')).toHaveLength(anslatte);
      expect(screen.queryByText(/Noe gikk galt|Something went wrong/)).toBeNull();
    });
  }

  it('kortet fra en sak leder til kjeden i saken', async () => {
    const s = sakskatalog.saker.find((x) => x.id === 'coop-ica-2015')!;
    vis(<App />, { sti: '/katalog' });
    const kort = await screen.findByRole('link', { name: new RegExp(s.kjede.navn) }, T);
    expect(kort).toHaveAttribute('href', `/saker/${s.id}#kjeden`);
    expect(within(kort).getByText(/Konkurransetilsynet · 2015 · Norge/)).toBeInTheDocument();
    expect(within(kort).getByText(`${s.kjede.ledd} ledd · ${s.kjede.aktorer} aktører`, { exact: false })).toBeInTheDocument();
    await userEvent.click(kort);
    expect(await screen.findByRole('heading', { level: 1, name: s.tittel.nb }, T)).toBeInTheDocument();
    expect(document.getElementById('kjeden')).not.toBeNull();
  });

  it('fritekst og land filtrerer begge seksjonene', async () => {
    vis(<App />, { sti: '/katalog' });
    await screen.findByRole('heading', { level: 2, name: `Kjeder fra saker (${nSaker})` }, T);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Land' }), 'US');
    const nUS = sakskatalog.saker.filter((s) => s.land === 'US').length;
    expect(await screen.findByRole('heading', { level: 2, name: `Fulle verdikjeder (0 av ${nFulle})` })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: `Kjeder fra saker (${nUS} av ${nSaker})` })).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole('button', { name: 'Nullstill filter' })[0]!);
    await userEvent.type(screen.getByRole('searchbox'), 'mobil');
    const nMobil = sakskatalog.saker.filter((s) => /mobil/i.test([s.kjede.navn, s.tittel.nb, s.tittel.en].join(' '))).length;
    expect(nMobil).toBeGreaterThan(0);
    expect(await screen.findByRole('heading', { level: 2, name: `Fulle verdikjeder (1 av ${nFulle})` })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: `Kjeder fra saker (${nMobil} av ${nSaker})` })).toBeInTheDocument();
  });

  it('filteret står i adressen', async () => {
    vis(<App />, { sti: '/katalog?land=SE' });
    const nSE = sakskatalog.saker.filter((s) => s.land === 'SE').length;
    expect(await screen.findByRole('heading', { level: 2, name: `Kjeder fra saker (${nSE} av ${nSaker})` }, T)).toBeInTheDocument();
  });
});
