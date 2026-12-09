import { Link } from 'react-router-dom';
import { hentKatalog } from '../lib/katalog';
import { useLast } from '../lib/bruk';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';
import { engelsk } from '../lib/sprakMotor';

export function KatalogSide() {
  const o = useT();
  const { sprak } = useSprak();
  useTittel(o.katalog.tittel);
  const katalog = useLast(hentKatalog, []);
  return (
    <section>
      <h1>{o.katalog.tittel}</h1>
      <p className="ingress">{o.katalog.ingress}</p>
      {katalog.status === 'laster' && (
        <p className="laster" role="status">
          {o.katalog.laster}
        </p>
      )}
      {katalog.status === 'feil' && (
        <p className="feil" role="alert">
          {o.katalog.feil(katalog.feil)}
        </p>
      )}
      {katalog.status === 'ok' && katalog.data.kjeder.length === 0 && <p className="dempet">{o.katalog.tom}</p>}
      {katalog.status === 'ok' && (
        <div className="kort-rad">
          {katalog.data.kjeder.map((k) => {
            const år = k.aar.map((a) => a.aar).sort((a, b) => a - b);
            return (
              <Link key={k.id} to={`/katalog/${k.id}`} className="kort">
                <h2>{engelsk(k, 'navn', sprak) ?? k.navn}</h2>
                <p>{engelsk(k, 'beskrivelse', sprak) ?? k.beskrivelse}</p>
                <p className="dempet">{år.length === 1 ? år[0] : o.katalog.aarTekst(år[0]!, år[år.length - 1]!, år.length)}</p>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
