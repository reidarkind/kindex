/**
 * Seriefarger i grafene, i fast rekkefølge. De to første er appens blågrønne (#1f4e5f) og oransje
 * (#e8a33d) i utgaver med nok kontrast: alle har minst 3:1 mot hvit flate og mot sidebakgrunnen
 * (WCAG 1.4.11), og naboer i rekkefølgen kan skilles ved rød-grønn og blå-gul fargeblindhet.
 * Kontrollert i test/farger.test.ts. Fargen står aldri alene: hver linje har etikett ved linjeslutt,
 * og fra den femte serien har linjene egne strekmønstre.
 */
export const SERIEFARGER = ['#00789b', '#b9770e', '#9b204c', '#6434b4', '#d83f66', '#4a8dc6', '#626a09', '#a36df0'];

/** Strekmønster per plass (stroke-dasharray); de fire første er heltrukne. */
export const SERIESTREK: (string | undefined)[] = [undefined, undefined, undefined, undefined, '9 3', '2 3', '9 3 2 3', '5 5'];

const lin = (hex: string): [number, number, number] => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return [v[0]!, v[1]!, v[2]!];
};

/** Kontrastforholdet mellom to farger (#rrggbb) etter WCAG 2. */
export function kontrast(a: string, b: string): number {
  const lum = (h: string) => {
    const [r, g, bl] = lin(h);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [lys, mork] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (lys + 0.05) / (mork + 0.05);
}

/** Machado, Oliveira og Fernandes (2009), full styrke. */
const FARGEBLIND = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
} as const;
export type Fargesyn = keyof typeof FARGEBLIND | 'normal';

function oklab([r, g, b]: [number, number, number]): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** Avstanden mellom to farger (OKLab × 100) slik de ser ut med det oppgitte fargesynet. */
export function fargeavstand(a: string, b: string, syn: Fargesyn = 'normal'): number {
  const se = (h: string) => {
    const c = lin(h);
    if (syn === 'normal') return oklab(c);
    const M = FARGEBLIND[syn];
    const k = (i: number) => Math.max(0, Math.min(1, M[i]! * c[0] + M[i + 1]! * c[1] + M[i + 2]! * c[2]));
    return oklab([k(0), k(3), k(6)]);
  };
  const [x, y] = [se(a), se(b)];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}
