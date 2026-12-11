import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArtikkelVisning } from './Metode';
import { useTittel } from '../lib/tittel';
import { useSprak, useT } from '../i18n';

/** Arbeidsnotatet finnes bare på engelsk, og lastes først når siden åpnes. */
const filer = import.meta.glob<string>('../../../docs/teori/working-paper.en.md', { query: '?raw', import: 'default' });

export function Arbeidsnotat() {
  const o = useT();
  const { sprak } = useSprak();
  useTittel(o.arbeidsnotat.tittel);
  const [md, settMd] = useState<string | null>(null);
  useEffect(() => {
    const last = Object.values(filer)[0];
    last?.().then(settMd, () => undefined);
  }, []);
  if (!md)
    return (
      <p className="laster" role="status">
        {o.arbeidsnotat.laster}
      </p>
    );
  return (
    <ArtikkelVisning
      kilde={md}
      sti="/arbeidsnotat"
      lang="en"
      innholdEtikett={o.arbeidsnotat.innholdEtikett}
      topp={
        <div className="arbeidsnotat-topp" lang={sprak}>
          <p className="ingress">{o.arbeidsnotat.ingress}</p>
          <p>
            <Link to="/metode">{o.arbeidsnotat.tilMetode}</Link>
          </p>
          <p className="sitering">
            <strong>{o.arbeidsnotat.siter}:</strong> {o.arbeidsnotat.sitering}{' '}
            <a href="https://reidarkind.github.io/kindex/en/working-paper/">https://reidarkind.github.io/kindex/en/working-paper/</a>
          </p>
        </div>
      }
    />
  );
}
