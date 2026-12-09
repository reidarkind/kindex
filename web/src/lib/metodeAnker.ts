/**
 * Ankrene på metodesiden, språkuavhengige og utledet av nummeret: «## 7. Tilgangskanalen» → «del-7»,
 * «### 7.4 …» → «del-7-4», «## Tillegg A …»/«## Appendix A …» → «tillegg-a», «### A.2 …» →
 * «tillegg-a-2», og satsene etter nummeret («sats-2», «sats-a8», «sats-b1»), også når de heter
 * «Proposition»/«Theorem» på engelsk. Forklaringene i motoren viser til «Sats 2», «Del 6.5, sats 10»
 * osv.; den første henvisningen bestemmer ankeret.
 */

/** Id for en overskrift i grunnlagsartikkelen, f.eks. «3.1 To dekomponeringer» → «del-3-1». */
export function overskriftAnker(tekst: string): string {
  const t = tekst.replace(/\\_/g, '_').trim();
  let m = /^(\d+(?:\.\d+)*)\.?\s/.exec(t);
  if (m) return `del-${m[1]!.replace(/\./g, '-')}`;
  m = /^(?:Tillegg|Appendix) ([A-Z])\b/i.exec(t);
  if (m) return `tillegg-${m[1]!.toLowerCase()}`;
  m = /^([A-Z])\.(\d+)\s/.exec(t);
  if (m) return `tillegg-${m[1]!.toLowerCase()}-${m[2]}`;
  return t
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

/** Id for et satsavsnitt som begynner med «Sats 7 (…)». Null for andre avsnitt. */
export function satsAnker(avsnitt: string): string | null {
  const m = /^(?:Sats|Proposition|Theorem|Lemma) ([A-Z]?\d+)\b/.exec(avsnitt.trim());
  return m ? `sats-${m[1]!.toLowerCase()}` : null;
}

/** Ankeret en forklarings satshenvisning peker på, eller null (f.eks. «Regnemotoren pkt. 11»). */
export function ankerForSats(sats: string): string | null {
  const m = /\b(Sats|Del|Tillegg)\s+([A-Z]?\d+(?:\.\d+)?|[A-Z](?:\.\d+)?)/i.exec(sats);
  if (!m) return null;
  const nr = m[2]!.toLowerCase();
  const art = m[1]!.toLowerCase();
  if (art === 'sats') return `sats-${nr}`;
  if (art === 'tillegg') return `tillegg-${nr.replace(/\./g, '-')}`;
  return `del-${nr.replace(/\./g, '-')}`;
}
