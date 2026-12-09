import { afterEach, describe, expect, it } from 'vitest';
import { fmt, hash, heltall, prosent, settTallsprak, visIntervall } from '../lib/format';

afterEach(() => settTallsprak('nb-NO'));

describe('tallformat', () => {
  it('bruker komma på norsk og punktum på engelsk', () => {
    settTallsprak('nb-NO');
    expect(fmt(0.2734, 3)).toBe('0,273');
    settTallsprak('en-GB');
    expect(fmt(0.2734, 3)).toBe('0.273');
  });
  it('viser prosent og heltall etter språket', () => {
    settTallsprak('en-GB');
    expect(prosent(0.5)).toMatch(/^50(\.0)?%$/);
    expect(heltall(12345)).toBe('12,345');
  });
  it('viser intervall og punkt', () => {
    expect(visIntervall({ lav: 1, hoy: 1 }, { desimaler: 1 })).toBe('1,0');
    expect(visIntervall({ lav: 1, hoy: 2 }, { desimaler: 1 })).toContain('2,0');
    expect(visIntervall({ lav: 1, hoy: null }, { desimaler: 1 })).toMatch(/∞|≥/);
  });
  it('hash er stabil', () => {
    expect(hash('abc')).toBe(hash('abc'));
    expect(hash('abc')).not.toBe(hash('abd'));
  });
});
