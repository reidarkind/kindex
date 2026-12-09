import type { Analyse, Kjede } from '@kindex/motor';
import { prosent } from '../lib/format';
import { useT } from '../i18n';

const VIS = 5;

/** Leddene som bokser fra råvare til forbruker, med de største aktørene og andelene. */
export function Kjedediagram({ kjede, analyse }: { kjede: Kjede; analyse?: Analyse | null }) {
  const o = useT();
  const d = o.diagram;
  return (
    <figure className="kjede-diagram" aria-label={d.etikett(kjede.ledd.map((l) => l.navn).join(' → '))}>
      {kjede.ledd.map((l, t) => {
        const sortert = [...l.aktorer].sort((a, b) => b.andel - a.andel);
        const sum = l.aktorer.reduce((s, a) => s + a.andel, 0);
        const dekning = l.dekningsgrad ?? sum;
        const par = kjede.leddpar[t];
        const stengt = par?.tilgang.filter((x) => x.verdi === 0).length ?? 0;
        const hemmet = par?.tilgang.filter((x) => x.verdi > 0 && x.verdi < 1).length ?? 0;
        const døde = analyse?.leddpar[t]?.dodeLenker.length ?? 0;
        const deler = [stengt ? d.stengt(stengt) : '', hemmet ? d.hemmet(hemmet) : ''].filter(Boolean);
        return (
          <div key={l.id} className="ledd-gruppe">
            <section className="ledd-boks" aria-label={o.felles.leddNr(t + 1, l.navn)}>
              <h3>{l.navn}</h3>
              <p className="dempet liten">
                {d.aktorer(l.aktorer.length)} · {d.dekningsgrad} {prosent(dekning, 1)} · {o.malegrunnlag[l.malegrunnlag] ?? l.malegrunnlag}
              </p>
              <ul className="aktorliste">
                {sortert.slice(0, VIS).map((a) => (
                  <li key={a.id}>
                    <span className="aktor-navn" title={a.navn}>
                      {a.navn}
                      {a.anslatt && <span title={d.anslatt}> *</span>}
                    </span>
                    <span className="aktor-andel">{prosent(a.andel)}</span>
                    <span className="stolpe" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, a.andel * 100)}%` }} />
                    </span>
                  </li>
                ))}
                {sortert.length > VIS && <li className="dempet liten">{d.flere(sortert.length - VIS, prosent(sortert.slice(VIS).reduce((s, a) => s + a.andel, 0)))}</li>}
                {dekning < 1 - 1e-9 && <li className="dempet liten">{d.rest(prosent(1 - dekning))}</li>}
              </ul>
            </section>
            {t < kjede.ledd.length - 1 && (
              <div className="ledd-pil" aria-label={d.tilgangMellom(l.navn, kjede.ledd[t + 1]!.navn)}>
                <span aria-hidden="true">→</span>
                <span className="liten">
                  {deler.length ? deler.join(', ') : d.apen}
                  {døde > 0 && <>, {d.dode(døde)}</>}
                  {par?.tilgangUkjent && `, ${d.ukjent}`}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </figure>
  );
}
