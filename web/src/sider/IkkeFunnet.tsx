import { Link } from 'react-router-dom';
import { useTittel } from '../lib/tittel';
import { useT } from '../i18n';

export function IkkeFunnet() {
  const o = useT();
  useTittel(o.ikkeFunnet.tittel);
  return (
    <section>
      <h1>{o.ikkeFunnet.tittel}</h1>
      <p>{o.ikkeFunnet.tekst}</p>
      <p>
        <Link to="/">{o.ikkeFunnet.tilForsiden}</Link> · <Link to="/katalog">{o.ikkeFunnet.tilKatalogen}</Link>
      </p>
    </section>
  );
}
