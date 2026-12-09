import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

afterEach(() => cleanup());

const offentlig = resolve(process.cwd(), 'public') + '/';

/** fetch mot katalogen og saksbiblioteket leses fra public/; alt annet feiler. */
vi.stubGlobal('fetch', async (url: string | URL) => {
  const sti = String(url).replace(/^.*?\/(katalog|saker)\//, '$1/');
  if (!sti.startsWith('katalog/') && !sti.startsWith('saker/')) return new Response('', { status: 404 });
  try {
    return new Response(await readFile(offentlig + sti, 'utf-8'), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch {
    return new Response('', { status: 404 });
  }
});

// jsdom mangler noen API-er appen bruker.
Element.prototype.scrollIntoView ??= function () {};
window.scrollTo = () => {};
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
