/// <reference lib="webworker" />
import { kjorFunksjon, type Forespørsel, type Svar } from './motorFunksjoner';

self.onmessage = (e: MessageEvent<Forespørsel>) => {
  const { id, fn, args } = e.data;
  let svar: Svar;
  try {
    svar = { id, ok: true, resultat: kjorFunksjon(fn, args) };
  } catch (err) {
    svar = { id, ok: false, feil: err instanceof Error ? err.message : String(err) };
  }
  (self as unknown as Worker).postMessage(svar);
};
