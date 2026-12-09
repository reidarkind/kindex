import { Component, type ReactNode } from 'react';
import { useT, type Ordbok } from '../i18n';

interface Tilstand {
  feil: Error | null;
  nøkkel: string;
}

class Grense extends Component<{ children: ReactNode; nøkkel: string; o: Ordbok }, Tilstand> {
  state: Tilstand = { feil: null, nøkkel: this.props.nøkkel };

  static getDerivedStateFromError(feil: Error): Partial<Tilstand> {
    return { feil };
  }

  static getDerivedStateFromProps(p: { nøkkel: string }, s: Tilstand) {
    return p.nøkkel !== s.nøkkel ? { feil: null, nøkkel: p.nøkkel } : null;
  }

  render() {
    const { o } = this.props;
    if (this.state.feil) {
      const lasting = /dynamically imported module|Failed to fetch|Importing a module script failed/i.test(this.state.feil.message);
      return (
        <section role="alert">
          <h1>{o.feilgrense.tittel}</h1>
          <p className="feil">{lasting ? o.feilgrense.lasting : this.state.feil.message}</p>
          <button onClick={() => location.reload()}>{o.feilgrense.lastPaNytt}</button>
        </section>
      );
    }
    return this.props.children;
  }
}

/** Fanger feil i en side, så resten av appen står. Nullstilles når nøkkelen (stien) endres. */
export function Feilgrense({ children, nøkkel }: { children: ReactNode; nøkkel: string }) {
  const o = useT();
  return (
    <Grense nøkkel={nøkkel} o={o}>
      {children}
    </Grense>
  );
}
