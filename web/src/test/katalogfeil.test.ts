import { afterEach, describe, expect, it, vi } from 'vitest';
import { hentKjedefil } from '../lib/katalog';

describe('feilmeldinger ved lasting av katalogen', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.lang = 'nb';
  });
  it('følger språket i appen', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 })));
    document.documentElement.lang = 'en';
    await expect(hentKjedefil('finnes-ikke-en.json')).rejects.toThrow('Could not find finnes-ikke-en.json (404).');
    document.documentElement.lang = 'nb';
    await expect(hentKjedefil('finnes-ikke-nb.json')).rejects.toThrow('Fant ikke finnes-ikke-nb.json (404).');
  });
});
