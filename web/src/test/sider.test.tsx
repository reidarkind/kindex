import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { App } from '../App';
import { vis } from './hjelp';
import katalog from '../../public/katalog/index.json';

const kjede = katalog.kjeder[0]!;
const aar = kjede.aar[kjede.aar.length - 1]!.aar;

/** Røyktest: hver side rendres uten feilgrensen, på begge språk. */
const ruter: [string, RegExp][] = [
  ['/', /makten i verdikjeden|power in the value chain/i],
  ['/katalog', /Katalog|Catalogue/],
  [`/katalog/${kjede.id}/${aar}`, new RegExp(String(aar))],
  ['/saker', /Saker|Cases/],
  ['/saker/finnes-ikke', /Fant ikke saken|Case not found/],
  ['/mine', /Mine markeder|My markets/i],
  ['/mine/finnes-ikke', /Fant ikke markedet|Market not found/i],
  ['/grenseverdier', /EU 2004/],
  ['/metode', /Innhold|Contents/],
  ['/finnes-ikke', /Siden finnes ikke|Page not found/],
];

describe('alle sider', () => {
  for (const [sti, forventet] of ruter) {
    for (const sprak of ['nb', 'en'] as const) {
      it(`${sti} (${sprak})`, async () => {
        vis(<App />, { sti, sprak });
        expect((await screen.findAllByText(forventet, {}, { timeout: 15000 })).length).toBeGreaterThan(0);
        expect(screen.queryByText(/Noe gikk galt|Something went wrong/)).toBeNull();
        expect(document.title).toMatch(/Kindex$/);
      });
    }
  }

  it('kjedesiden viser nøkkeltall fra motoren', async () => {
    vis(<App />, { sti: `/katalog/${kjede.id}/${aar}` });
    expect(await screen.findByRole('heading', { name: /Nøkkeltall/ }, { timeout: 15000 })).toBeInTheDocument();
  });
});
