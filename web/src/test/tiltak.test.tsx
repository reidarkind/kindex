import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { App } from '../App';
import { vis } from './hjelp';

const T = { timeout: 30000 };

describe('tiltak i saksscenariene', () => {
  it('AT&T viser de eldre USA-settene i tabellen over grenseverdier, med USA 1982 som gjaldt', async () => {
    vis(<App />, { sti: '/saker/att-1982' });
    const h = await screen.findByRole('heading', { name: 'Vurdering etter grenseverdier' }, T);
    const tabell = await within(h.closest('section')!).findByRole('table', {}, T);
    const rader = within(tabell).getAllByRole('row').slice(1);
    expect(rader.map((r) => within(r).getByRole('link').textContent)).toEqual(['EU 2004', 'EU 2026', 'USA 1982', 'USA 1992', 'USA 2010', 'USA 2023']);
    expect(within(rader[2]!).getByText('gjaldt for saken')).toBeInTheDocument();
  });

  it('Coop/ICA: vedtaksscenariet viser fusjonen med salget ved siden av fusjonen alene', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015' });
    const blokk = (await screen.findByText('Fusjon med salg (tiltak) på Kjedegruppe (detalj)', {}, T)).closest('div')!;
    expect(within(blokk).getByText('Simulert snittpris')).toBeInTheDocument();
    expect(within(blokk).getByText('Simulert snittpris uten salget')).toBeInTheDocument();
    expect(within(blokk).getByText('Den fusjonertes pris')).toBeInTheDocument();
  });
});
