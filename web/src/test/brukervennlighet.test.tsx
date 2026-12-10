import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Kjede } from '@kindex/motor';
import { App, sidenokkel } from '../App';
import { vis } from './hjelp';
import { notasjon } from '../komponenter/Notasjon';
import { TallFelt } from '../komponenter/TallFelt';
import { MarkedRedigering } from '../komponenter/MarkedRedigering';
import { lagre } from '../lib/lagring';

const T = { timeout: 30000 };

function kjede(andeler: number[]): Kjede {
  return {
    id: 'k',
    navn: 'Test',
    aar: 2026,
    ledd: [
      { id: 'l1', navn: 'Produsent', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: andeler.map((andel, i) => ({ id: `a${i}`, navn: `Produsent ${'ABC'[i]}`, andel })) },
      { id: 'l2', navn: 'Detaljist', malegrunnlag: 'volum', konkurranseform: 'ukjent', aktorer: [{ id: 'd', navn: 'Detaljist A', andel: 1 }] },
    ],
    leddpar: [{ t: 0, tilgang: [] }],
  };
}

describe('notasjon', () => {
  it('senker indekser og hever eksponenter, uten å endre teksten', () => {
    const { container } = render(<p>{notasjon('K er summen av h_t; e^K og e^(−h_t), s_i + c_j > 1')}</p>);
    expect(container.textContent).toBe('K er summen av ht; eK og e−ht, si + cj > 1');
    expect(container.querySelectorAll('sub')).toHaveLength(4);
    expect(container.querySelectorAll('sup')).toHaveLength(2);
  });

  it('lar tekst uten notasjon være', () => {
    expect(notasjon('Effektive veier')).toBe('Effektive veier');
  });
});

describe('sidenokkel', () => {
  it('regner årsbytte på en kjede som samme side, så siden ikke hopper til toppen', () => {
    expect(sidenokkel('/katalog/dagligvare/2015')).toBe('/katalog/dagligvare');
    expect(sidenokkel('/katalog/dagligvare')).toBe('/katalog/dagligvare');
    expect(sidenokkel('/saker/coop-ica-2015')).toBe('/saker/coop-ica-2015');
  });
});

describe('tallfelt', () => {
  it('sier hva som er galt når tallet er utenfor området, og lagrer det ikke', async () => {
    const lagret: (number | null)[] = [];
    vis(<TallFelt verdi={0.5} skala={100} min={0} max={100} aria-label="Andel" onEndre={(x) => lagret.push(x)} />);
    const felt = screen.getByRole('textbox', { name: 'Andel' });
    await userEvent.clear(felt);
    await userEvent.type(felt, '150');
    await userEvent.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Må være mellom 0 og 100.');
    expect(felt).toHaveAttribute('aria-invalid', 'true');
    expect(felt).toHaveAccessibleDescription('Må være mellom 0 og 100.');
    expect(lagret).toEqual([]);
    await userEvent.clear(felt);
    await userEvent.type(felt, '40,5');
    await userEvent.tab();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(lagret).toEqual([0.405]);
  });

  it('skiller mellom tekst og tall', async () => {
    vis(<TallFelt verdi={null} aria-label="Tak" onEndre={() => {}} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Tak' }), 'mange');
    await userEvent.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Skriv et tall.');
  });
});

describe('redigering av andeler', () => {
  it('tilbyr å skalere andelene ned når de summerer til over 100 %', async () => {
    let siste: Kjede | null = null;
    vis(<MarkedRedigering kjede={kjede([0.6, 0.6])} onEndre={(k) => (siste = k)} />);
    expect(screen.getByText(/Sum av andelene/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skaler andelene ned til 100 %' }));
    expect(siste!.ledd[0]!.aktorer.map((a) => a.andel)).toEqual([0.5, 0.5]);
  });

  it('viser ikke skalering når andelene summerer til 100 % eller mindre', () => {
    vis(<MarkedRedigering kjede={kjede([0.5, 0.3])} onEndre={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Skaler andelene ned til 100 %' })).toBeNull();
    expect(screen.getAllByText(/uobservert rest/).length).toBeGreaterThan(0);
  });
});

describe('angre i Mine markeder', () => {
  it('henter tilbake en aktør som ble fjernet', async () => {
    const id = 'angre-test';
    await lagre({ id, navn: 'Angremarked', endret: '', kjede: kjede([0.5, 0.5]), scenarier: [] });
    vis(<App />, { sti: `/mine/${id}?fane=rediger` });
    const angre = await screen.findByRole('button', { name: /Angre/ }, T);
    expect(angre).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Fjern Produsent B' }));
    expect(screen.queryByDisplayValue('Produsent B')).toBeNull();
    expect(angre).toBeEnabled();
    await userEvent.click(angre);
    expect(screen.getByDisplayValue('Produsent B')).toBeInTheDocument();
    expect(angre).toBeDisabled();
  });
});

describe('forsiden', () => {
  for (const [sprak, hva, eksempel, bygg] of [
    ['nb', /åpent screeningverktøy/, 'Se et eksempel: dagligvare', 'Bygg ditt eget marked'],
    ['en', /open screening tool/, 'See an example: groceries', 'Build your own market'],
  ] as const) {
    it(`sier hva Kindex er og hvor man begynner (${sprak})`, async () => {
      vis(<App />, { sti: '/', sprak });
      expect(await screen.findByText(hva)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: eksempel })).toHaveAttribute('href', '/katalog/dagligvare');
      expect(screen.getByRole('link', { name: bygg })).toHaveAttribute('href', '/mine');
      // Én hovednavigasjon; inngangskortene har sitt eget navn.
      expect(screen.getAllByRole('navigation').map((n) => n.getAttribute('aria-label') ?? n.getAttribute('aria-labelledby'))).toHaveLength(2);
    });
  }
});

describe('saksiden', () => {
  it('oppsummerer de tre lagene øverst og hopper til laget', async () => {
    vis(<App />, { sti: '/saker/sats-elixia-2014' });
    const kort = await screen.findByRole('list', { name: 'Saken kort fortalt' }, T);
    const lag = within(kort).getAllByRole('listitem');
    expect(lag).toHaveLength(3);
    expect(within(lag[0]!).getByText('Godkjent med vilkår')).toBeInTheDocument();
    expect(await within(lag[1]!).findByText('Grunnlag for inngrep', {}, T)).toBeInTheDocument();
    expect(within(lag[2]!).getByText('Konkurransen svekket')).toBeInTheDocument();
    expect(within(lag[2]!).getByText('Bommet')).toBeInTheDocument();
    await userEvent.click(within(lag[2]!).getByRole('button', { name: 'Gå til «I etterpåklokskapens lys»' }));
    expect(document.activeElement).toBe(document.getElementById('lag3-t'));
  });

  it('kildelisten tilbyr veien tilbake til fotnoten', async () => {
    vis(<App />, { sti: '/saker/coop-ica-2015' });
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    expect(screen.queryByRole('button', { name: /Tilbake til teksten/ })).toBeNull();
    const fotnote = screen.getAllByRole('link', { name: 'Kilde K1' })[2]!;
    await userEvent.click(fotnote);
    const kilde = document.getElementById('kilde-K1')!;
    await userEvent.click(within(kilde).getByRole('button', { name: /Tilbake til teksten/ }));
    expect(document.activeElement).toBe(fotnote);
    expect(screen.queryByRole('button', { name: /Tilbake til teksten/ })).toBeNull();
  });

  it('brødsmulene beholder filteret leseren kom fra', async () => {
    vis(<App />, { sti: '/saker?myndighet=konkurransetilsynet' });
    await userEvent.click((await screen.findAllByRole('link', { name: 'Coop / ICA Norge' }, T))[0]!);
    await screen.findByRole('heading', { level: 1, name: 'Coop / ICA Norge' }, T);
    const smuler = screen.getByRole('navigation', { name: 'Brødsmuler' });
    expect(within(smuler).getByRole('link', { name: 'Saker' })).toHaveAttribute('href', '/saker?myndighet=konkurransetilsynet');
  });
});

describe('kjedesiden', () => {
  it('sier nøkkeltallene i vanlige ord', async () => {
    vis(<App />, { sti: '/katalog/dagligvare/2015' });
    const boks = (await screen.findByRole('heading', { name: 'Kort fortalt' }, T)).closest('section')!;
    expect(within(boks).getByText(/like store veier fra første ledd til kunden/)).toBeInTheDocument();
    expect(within(boks).getByText(/Trangest er leddet/)).toBeInTheDocument();
    }, 60000);
});
