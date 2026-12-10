/**
 * @kindex/motor – regnemotoren for K-index. Se motor/README.md.
 */
export * from './modell.js';
export * from './typer.js';
export { type Sprak, STANDARD_SPRAK } from './sprak.js';
export { analyser, tilgangsmatrise, type Analysevalg } from './analyser.js';
export { sammenlign, type Sammenligning, type Sammenligningsvalg, type LeddEndring, type LeddparEndring, type Lukking, type LenkeEndring, type Andelsendring } from './sammenlign.js';
export {
  horisontalFusjon,
  vertikalIntegrasjon,
  eksklusivavtale,
  leveringsnekt,
  nyetablering,
  exit,
  settTilgang,
  salg,
  oppsplitting,
  utforSteg,
  utforScenario,
  Scenariofeil,
} from './scenarier.js';
export {
  vurderSak,
  vurderEtterTerskelsett,
  vurderScenarioEtterTerskelsett,
  sakensTerskelsett,
  saksregel,
  SAKSREGEL,
  ettertidsregel,
  myndighetenIEttertid,
  kindexIEttertid,
  ettertidHvis,
  valggruppe,
  terskelsettForSak,
  NYERE_TERSKELSETT,
  type Ettertidsvurdering,
  type EttertidHvis,
  type Valggruppe,
  type Beslutning,
  type Saksvalg,
  type Saksvurdering,
  type Saksbegrunnelse,
  type Scenarionokkeltall,
  type Fusjonsnokkeltall,
  type Vertikalnokkeltall,
  type Terskelsettvalg,
  type Terskelsettvalg2,
  type Terskelsettrad,
  type Terskelsettvurdering,
  type Fusjonssone,
  type Sakskjerne,
} from './saksvurdering.js';
export {
  FORKLARINGER,
  FORKLARINGER_EN,
  RISIKO_PER_BRUK,
  RISIKO_PER_BRUK_EN,
  RISIKO_ANKER,
  forklaring,
  forklaringer,
  erForklaringId,
  ankerForDel,
  risikoPerBruk,
  type Forklaring,
  type Forklaringstekst,
  type ForklaringId,
  type Risikorad,
} from './forklaringer.js';
export { type Intervall, type Tall } from './tall.js';
export { entropi, hhi, binaerEntropi } from './entropi.js';
export { strukturellKobling, type Koblingsresultat, type Koblingsvalg } from './kobling.js';
export { maksFlyt, finnDodeLenker, kontrollerA8, type DodLenke, type Begrunnelse } from './maksflyt.js';
export { sinkhorn, kontrollerA9, type Sinkhornresultat, type Sinkhornvalg } from './sinkhorn.js';
export {
  STANDARDSPENN,
  STANDARD_UTENFORANDEL,
  markupFunksjon,
  markupGrense,
  snittMarkup,
  parametertype,
  type Form,
} from './markup.js';
export { hhiIntervall, entropiIntervall, hhiPunktSomObservert } from './ufullstendig.js';
export {
  TERSKELSETT,
  TERSKELSETT_EN,
  STANDARD_TERSKELSETT,
  LEDENDE_FAKTOR,
  alleTerskelsett,
  terskelsett,
  entropiEkvivalent,
  entropiTabell,
  vurderEndring,
  vurderNiva,
  nivaband,
  sone,
  soneNavn,
  type Sone,
  type Terskelsett,
  type Terskelregel,
  type TerskelsettId,
  type Endringsvurdering,
  type Nivavurdering,
} from './terskler.js';
export {
  kalibrerLedd,
  kalibrerCournot,
  kalibrerLogit,
  kalibrerCes,
  KALIBRERINGSFORBEHOLD,
  KALIBRERINGSFORBEHOLD_EN,
  kalibreringsforbehold,
  type Kalibrering,
  type Marginobservasjon,
} from './kalibrering.js';
export { estimerFriksjon, realisertPar, kryssforhold } from './friksjon.js';
export { logsum, logsumDekomponering, lukkingstap, lukkingstapNats, lukketMasse } from './velferd.js';
export {
  simulerFusjon,
  simulerTiltak,
  simulerLogitTiltak,
  simulerCesTiltak,
  simulerCournotTiltak,
  eierskapEtter,
  simulerCournot,
  simulerLogit,
  simulerCes,
  sbarAv,
  logitTyper,
  logitLikevekt,
  logitMarkup,
  logitX,
  logitKompenserende,
  cesTyper,
  cesLikevekt,
  cesAndel,
  cesLerner,
  halver,
  Simuleringsfeil,
  type Fusjonsvalg,
  type Simuleringspunkt,
  type Simuleringsresultat,
  type Simuleringsform,
  type Formresultat,
  type Tiltakssteg,
  type Tiltaksresultat,
  type Tiltakssimulering,
} from './simulering.js';
