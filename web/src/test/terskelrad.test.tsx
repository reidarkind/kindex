import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import type { Kjede, Terskelsettvurdering } from '@kindex/motor';
import { App } from '../App';
import { vis } from './hjelp';
import { lagre } from '../lib/lagring';
import { ulikSetning } from '../komponenter/Terskelsetttabell';
import { nb } from '../i18n/nb';
import { en } from '../i18n/en';

const T = { timeout: 30000 };

function kjede(): Kjede {
  return {
    id: 'k',
    navn: 'Test',
    aar: 2026,
    ledd: [
      { id: 'l1', navn: 'Produsent', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: [0.5, 0.3, 0.2].map((andel, i) => ({ id: `a${i}`, navn: `Produsent ${'ABC'[i]}`, andel })) },
      { id: 'l2', navn: 'Detaljist', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: [0.6, 0.4].map((andel, i) => ({ id: `d${i}`, navn: `Detaljist ${'AB'[i]}`, andel })) },
    ],
    leddpar: [{ t: 0, tilgang: [] }],
  };
}

/** Tabellen under overskriften med navnet. */
async function tabellUnder(navn: string | RegExp, n = 0): Promise<HTMLTableElement> {
  const h = (await screen.findAllByRole('heading', { name: navn }, T))[n]!;
  const seksjon = h.closest('section')!;
  return (await within(seksjon).findByRole('table', {}, T)) as HTMLTableElement;
}

describe('vurdering etter grenseverdier', () => {
  it('saken viser alle fire settene, merker settet som gjaldt, og sier når beslutningen skifter', async () => {
    vis(<App />, { sti: '/saker/gilde-prior-2006' });
    const tabell = await tabellUnder('Vurdering etter grenseverdier');
    const rader = within(tabell).getAllByRole('row').slice(1);
    expect(rader.map((r) => within(r).getByRole('link').textContent)).toEqual(['EU 2004', 'EU 2026', 'USA 2010', 'USA 2023']);
    expect(within(rader[0]!).getByText('gjaldt for saken')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('Bør undersøkes')).toBeInTheDocument();
    expect(within(rader[2]!).getByText('Ingen grunn til inngrep')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('Utenfor de trygge havnene')).toBeInTheDocument();
    expect(within(rader[0]!).getByText(/En part har minst 50 %/)).toBeInTheDocument();
    expect(within(rader[0]!).getByRole('link', { name: 'EU 2004' })).toHaveAttribute('href', '/grenseverdier');
    expect(screen.getByText(/Etter USA 2010 ville Kindex sagt «Ingen grunn til inngrep» mot «Bør undersøkes» etter EU 2004\./)).toBeInTheDocument();
  });

  it('saken på engelsk med samme beslutning under alle settene (Shell/YX)', async () => {
    vis(<App />, { sti: '/saker/shell-yx-2008', sprak: 'en' });
    const tabell = await tabellUnder('Assessment by threshold set');
    const rader = within(tabell).getAllByRole('row').slice(1);
    expect(rader).toHaveLength(4);
    expect(within(rader[0]!).getByText('applied to the case')).toBeInTheDocument();
    expect(within(rader[3]!).getByText('Presumption of harm')).toBeInTheDocument();
    expect(within(tabell).getAllByText('Grounds for intervention')).toHaveLength(4);
    expect(screen.getByText('Kindex gives the same decision under every threshold set.')).toBeInTheDocument();
  });

  it('Mine markeder viser alle settene for en fusjon og uthever de valgte', async () => {
    const id = 'terskelrad-fusjon';
    await lagre({
      id,
      navn: 'Terskelmarked',
      endret: '',
      kjede: kjede(),
      scenarier: [{ id: 's1', navn: 'Fusjon A og B', kjede: kjede(), endringer: [], steg: [{ type: 'horisontal_fusjon', ledd: 'l1', aktorer: ['a0', 'a1'] }], vis: true }],
    });
    vis(<App />, { sti: `/mine/${id}?fane=scenarier` });
    const tabell = await tabellUnder('Vurdering etter grenseverdier');
    const rader = within(tabell).getAllByRole('row').slice(1);
    expect(rader).toHaveLength(4);
    // Standardvalget er EU 2026.
    expect(within(rader[1]!).getByText('valgt')).toBeInTheDocument();
    expect(within(rader[0]!).queryByText('valgt')).toBeNull();
    expect(within(tabell).queryByText('gjaldt for saken')).toBeNull();
    // HHI etter 6 800 og ΔHHI 3 000 gir presumpsjon i USA og utenfor de trygge havnene i EU.
    expect(within(rader[3]!).getByText('Presumpsjon for skade')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('Utenfor de trygge havnene')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('6 800')).toBeInTheDocument();
    expect(within(rader[0]!).getByText('3 000')).toBeInTheDocument();
  });

  it('Mine markeder sier at HHI-sonene ikke gjelder for en ren vertikal endring', async () => {
    const id = 'terskelrad-vertikal';
    await lagre({
      id,
      navn: 'Vertikalmarked',
      endret: '',
      kjede: kjede(),
      scenarier: [{ id: 's1', navn: 'Integrasjon', kjede: kjede(), endringer: [], steg: [{ type: 'vertikal_integrasjon', t: 0, oppstrom: 'a0', nedstrom: 'd0', lukking: 'ingen' }], vis: true }],
    });
    vis(<App />, { sti: `/mine/${id}?fane=scenarier` });
    await tabellUnder('Vurdering etter grenseverdier');
    expect(screen.getByText(/HHI-sonene gjelder ikke her/)).toBeInTheDocument();
    expect(screen.getAllByText('Gjelder ikke')).toHaveLength(4);
  });

  it('Grenseverdier-siden forklarer at alle settene vises, med en eksempelsak', async () => {
    vis(<App />, { sti: '/grenseverdier' });
    expect(await screen.findByText(/viser også vurderingen under alle terskelsettene/, {}, T)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Gilde\/Prior/ })).toHaveAttribute('href', '/saker/gilde-prior-2006#terskelsett-t');
  });

  it('setningen om ulik beslutning måles mot settet som gjaldt, ellers det første valgte', () => {
    const rad = (id: string, beslutning: string, gjaldt = false) =>
      ({ sett: { id, navn: id.toUpperCase(), type: 'trygg_havn', egne: false }, gjaldt, fusjoner: [], sone: null, soneTekst: null, sikker: true, beslutning, begrunnelser: [] }) as never;
    const v = {
      sak: 'x',
      grunnlag: 'meldt',
      scenario: 'x',
      rader: [rad('a', 'bor_undersokes'), rad('b', 'grunnlag_for_inngrep', true), rad('c', 'bor_undersokes')],
      utenSoner: true,
      ulikBeslutning: true,
      ulikSone: false,
    } as Terskelsettvurdering;
    expect(ulikSetning(v, nb.saker.beslutning, nb.terskelrad.ulik)).toBe('Etter A ville Kindex sagt «Bør undersøkes» mot «Grunnlag for inngrep» etter B.');
    const utenGjaldt = { ...v, rader: v.rader.map((r) => ({ ...r, gjaldt: false })) };
    expect(ulikSetning(utenGjaldt, en.saker.beslutning, en.terskelrad.ulik, new Set(['b']))).toBe('Under A Kindex would have said “Should be investigated”, against “Grounds for intervention” under B.');
    expect(ulikSetning({ ...v, ulikBeslutning: false }, nb.saker.beslutning, nb.terskelrad.ulik)).toBeNull();
  });
});
