import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Tall as TallT } from '@kindex/motor';
import { Tall } from '../komponenter/Tall';
import { FORKLARINGER } from '@kindex/motor/forklaringer';
import { vis } from './hjelp';

const markup = Object.keys(FORKLARINGER).find((k) => k.startsWith('markup_'))!;

describe('Tall', () => {
  it('åpner forklaringen med navn, formel og sats, og merker markup som nedre grense', async () => {
    const t: TallT = { verdi: { lav: 0.1234, hoy: 0.1234, punkt: 0.1234 }, klasse: 'grense', forklaring: markup as TallT['forklaring'] };
    vis(<Tall tall={t} desimaler={3} />);
    const knapp = screen.getByRole('button', { name: /0,123/ });
    expect(knapp).toHaveTextContent('≥');
    await userEvent.click(knapp);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(FORKLARINGER[markup as keyof typeof FORKLARINGER].navn, { exact: false })).toBeInTheDocument();
    expect(within(dialog).getAllByText(/nedre grense/i).length).toBeGreaterThan(0);
    const lenke = within(dialog).getAllByRole('link').find((a) => a.getAttribute('href')?.includes('/metode#'));
    expect(lenke).toBeDefined();
  });

  it('viser engelsk forklaring og punktum når språket er engelsk', async () => {
    const t: TallT = { verdi: { lav: 1.5, hoy: 1.5, punkt: 1.5 }, klasse: 'identitet', forklaring: 'K' as TallT['forklaring'] };
    vis(<Tall tall={t} desimaler={2} />, { sprak: 'en' });
    await userEvent.click(screen.getByRole('button', { name: /1\.50/ }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('viser strek når tallet mangler', () => {
    vis(<Tall tall={null} />);
    expect(screen.getByText('–')).toBeInTheDocument();
  });
});
