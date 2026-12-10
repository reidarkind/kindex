import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Linjegraf } from '../komponenter/Linjegraf';
import { vis } from './hjelp';

describe('Linjegraf', () => {
  it('har tegnforklaring for flere serier og en tabellvisning', async () => {
    vis(
      <Linjegraf
        tittel="Test"
        xNavn="År"
        yNavn="nats"
        serier={[
          { navn: 'Serie A', punkter: [{ x: 2020, y: 1 }, { x: 2021, y: 2 }] },
          { navn: 'Serie B', punkter: [{ x: 2020, y: 0.5 }, { x: 2021, y: 1.5 }] },
        ]}
        markeringer={[{ x: 2021, tekst: 'Hendelse' }]}
      />,
    );
    expect(screen.getAllByText('Serie A').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Serie B').length).toBeGreaterThan(0);
    const knapp = screen.getAllByRole('button').find((b) => /tabell/i.test(b.textContent ?? ''));
    expect(knapp).toBeDefined();
    await userEvent.click(knapp!);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('viser bare hele år på x-aksen', () => {
    const år = Array.from({ length: 20 }, (_, i) => 2000 + i);
    const { container } = vis(
      <Linjegraf tittel="År" xNavn="År" yNavn="HHI" serier={[{ navn: 'HHI', punkter: år.map((x) => ({ x, y: x - 1990 })) }]} />,
    );
    const tekster = [...container.querySelectorAll('svg text')].map((t) => t.textContent ?? '');
    expect(tekster.some((t) => /^20\d\d$/.test(t))).toBe(true);
    expect(tekster.some((t) => /^20\d\d[.,]\d/.test(t))).toBe(false);
  });
});
