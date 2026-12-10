/**
 * Ordlisten i appen: begrepene fra GLOSSARY.md i repoet, sagt enkelt på norsk og engelsk.
 * Der motoren har en forklaring (FORKLARINGER) med formel og sats, peker `forklaring` dit.
 * test/ordliste.test.ts sjekker at hvert begrep i GLOSSARY.md står her.
 *
 * `former` er skrivemåtene begrepet har i løpende tekst (bøyninger), brukt til å lenke begrepet
 * der det står; se komponenter/Begrep.tsx.
 */
import type { ForklaringId } from '@kindex/motor/forklaringer';

export type Begrepsgruppe = 'kjeden' | 'tilgang' | 'nivaer' | 'mal' | 'tall';
export const BEGREPSGRUPPER: Begrepsgruppe[] = ['kjeden', 'tilgang', 'nivaer', 'mal', 'tall'];

interface Tekst {
  /** Oppslagsordet. */
  ord: string;
  /** Forklaringen i vanlige ord. */
  tekst: string;
  /** Andre skrivemåter i løpende tekst. Oppslagsordet er alltid med. */
  former?: string[];
}

export interface Begrep {
  id: string;
  gruppe: Begrepsgruppe;
  /** Oppslagsordet i GLOSSARY.md, når det er et annet enn `nb.ord`. Mangler for begreper som bare står i appen. */
  glossar?: string | null;
  nb: Tekst;
  en: Tekst;
  forklaring?: ForklaringId;
}

export const ORDLISTE: Begrep[] = [
  // ---- Kjeden ----
  {
    id: 'kjede',
    gruppe: 'kjeden',
    nb: { ord: 'Kjede', tekst: 'En verdikjede: leddene en vare går gjennom fra råvare til forbruker, for eksempel produsent, grossist og butikk.' },
    en: { ord: 'Chain', tekst: 'A value chain: the stages a product passes through from raw material to consumer, for example producer, wholesaler and shop.' },
  },
  {
    id: 'ledd',
    gruppe: 'kjeden',
    nb: { ord: 'Ledd', tekst: 'Ett trinn i kjeden, for eksempel grossistleddet. Hvert ledd er ett marked: ett produkt i ett område.' },
    en: { ord: 'Stage', tekst: 'One step in the chain, for example the wholesale stage. Each stage is one market: one product in one area.' },
  },
  {
    id: 'aktor',
    gruppe: 'kjeden',
    nb: { ord: 'Aktør', tekst: 'Et selskap eller konsern på ett ledd. Har et konsern virksomhet på to ledd, er det to aktører, og eierskapet mellom dem legges inn som en binding.' },
    en: { ord: 'Firm', tekst: 'A company or group at one stage. A group that is active at two stages counts as two firms, and the ownership between them is entered as a tie.' },
  },
  {
    id: 'importaktor',
    gruppe: 'kjeden',
    nb: { ord: 'Importaktør', tekst: 'Én aktør som står for all import inn på et ledd. Den kan deles per land når tallene finnes.' },
    en: { ord: 'Import firm', tekst: 'One firm that stands for all imports into a stage. It can be split by country when the data exist.' },
  },
  {
    id: 'andel',
    gruppe: 'kjeden',
    nb: { ord: 'Andel', tekst: 'Hvor stor del av leddet en aktør har, for eksempel 30 % av omsetningen.' },
    en: { ord: 'Share', tekst: 'How large a part of the stage a firm has, for example 30% of turnover.' },
  },
  {
    id: 'malegrunnlag',
    gruppe: 'kjeden',
    nb: { ord: 'Målegrunnlag', tekst: 'Det andelene er målt i: volum, omsetning, abonnementer, trafikk eller noe annet. Teorien forutsetter volum som når forbrukeren.', former: ['målegrunnlaget'] },
    en: { ord: 'Measurement basis', tekst: 'What the shares are measured in: volume, turnover, subscriptions, traffic or something else. The theory assumes volume that reaches the consumer.' },
  },
  {
    id: 'dekningsgrad',
    gruppe: 'kjeden',
    nb: { ord: 'Dekningsgrad', tekst: 'Hvor stor del av leddet aktørene du har lagt inn, dekker til sammen. Er den 80 %, mangler du tall for de siste 20 %.', former: ['dekningsgraden'] },
    en: { ord: 'Coverage', tekst: 'How much of the stage the firms you have entered cover together. At 80%, you lack data for the last 20%.' },
  },
  {
    id: 'uobservert-rest',
    gruppe: 'kjeden',
    nb: {
      ord: 'Uobservert rest',
      tekst: 'Den delen av leddet du ikke har tall for. Kindex vet ikke om den er én stor aktør eller mange små, og viser derfor et intervall i stedet for ett tall.',
      former: ['uobserverte resten', 'uobserverte rest'],
    },
    en: {
      ord: 'Unobserved residual',
      tekst: 'The part of the stage you have no data for. Kindex does not know whether it is one large firm or many small ones, so it shows an interval instead of a single number.',
    },
    forklaring: 'hhi_intervall',
  },
  {
    id: 'vei',
    gruppe: 'kjeden',
    nb: { ord: 'Vei', tekst: 'Én mulig rute en vare kan ta gjennom kjeden: én aktør på hvert ledd. Jo flere jevnstore veier, desto mer konkurranse.', former: ['veier', 'veiene'] },
    en: { ord: 'Path', tekst: 'One possible route a product can take through the chain: one firm at each stage. The more evenly sized paths, the more competition.', former: ['paths'] },
  },

  // ---- Tilgang ----
  {
    id: 'lenke',
    gruppe: 'tilgang',
    nb: { ord: 'Lenke', tekst: 'Et mulig leveranseforhold mellom en aktør på ett ledd og en aktør på det neste, for eksempel fra en grossist til en butikkjede.', former: ['lenker', 'lenkene'] },
    en: { ord: 'Link', tekst: 'A possible supply relationship between a firm at one stage and a firm at the next, for example from a wholesaler to a retail chain.', former: ['links'] },
  },
  {
    id: 'tilgangsmatrise',
    gruppe: 'tilgang',
    nb: { ord: 'Tilgangsmatrise', tekst: 'Tabellen som sier hvem som kan levere til hvem mellom to ledd. Hver lenke er åpen, stengt eller hemmet.', former: ['tilgangsmatrisen'] },
    en: { ord: 'Access matrix', tekst: 'The table that says who can supply whom between two stages. Each link is open, closed or impeded.' },
  },
  {
    id: 'lukking',
    gruppe: 'tilgang',
    nb: { ord: 'Lukking', tekst: 'Å stenge lenker, slik at noen ikke lenger kan handle med hverandre. Det skjer for eksempel ved eksklusivavtale, leveringsnekt eller felles eierskap.', former: ['lukkingen'] },
    en: { ord: 'Closure', tekst: 'Closing links, so that some firms can no longer deal with each other. It happens for example through an exclusive deal, a refusal to supply or common ownership.' },
    forklaring: 'lukkingstap',
  },
  {
    id: 'delvis-lukking',
    gruppe: 'tilgang',
    nb: { ord: 'Delvis lukking', tekst: 'Å stenge bare en del av en aktørs sortiment eller lenker. Da finnes ingen enkel grense for tapet; det må regnes med fusjonssimulering.' },
    en: { ord: 'Partial closure', tekst: 'Closing only part of a firm’s range or links. There is then no simple bound on the loss; it has to be computed with merger simulation.' },
  },
  {
    id: 'dod-lenke',
    gruppe: 'tilgang',
    nb: {
      ord: 'Død lenke',
      tekst: 'En lenke som står åpen på papiret, men som ikke kan bære noe volum når andelene og de stengte lenkene skal gå opp. Den gir ingen reell valgmulighet.',
      former: ['døde lenker', 'døde lenkene', 'død lenke'],
    },
    en: {
      ord: 'Dead link',
      tekst: 'A link that is open on paper but cannot carry any volume once the shares and the closed links have to add up. It gives no real choice.',
      former: ['dead links'],
    },
    forklaring: 'dod_lenke',
  },
  {
    id: 'mettet-delmengde',
    gruppe: 'tilgang',
    nb: { ord: 'Mettet delmengde', tekst: 'En gruppe selgere som bare kan levere til en bestemt gruppe kjøpere, der andelene er like store. Da er det ikke plass til andre leveranser inn til de kjøperne, og de lenkene er døde.' },
    en: { ord: 'Saturated subset', tekst: 'A group of sellers that can only supply a particular group of buyers, where the shares are equal. There is then no room for other supplies to those buyers, and those links are dead.' },
  },
  {
    id: 'kobling',
    gruppe: 'tilgang',
    nb: { ord: 'Kobling', tekst: 'Hvordan volumet fordeler seg på lenkene mellom to ledd: hvor mye hver selger leverer til hver kjøper.', former: ['koblingen', 'koblingene'] },
    en: { ord: 'Coupling', tekst: 'How the volume is spread over the links between two stages: how much each seller supplies to each buyer.', former: ['couplings'] },
    forklaring: 'kobling',
  },
  {
    id: 'strukturell-kobling',
    gruppe: 'tilgang',
    nb: { ord: 'Strukturell kobling', tekst: 'Den jevneste fordelingen av volum som er mulig med andelene og de åpne lenkene. Kindex bruker den når de faktiske leveransene ikke er kjent.' },
    en: { ord: 'Structural coupling', tekst: 'The most even spread of volume that is possible with the shares and the open links. Kindex uses it when the actual supplies are not known.' },
    forklaring: 'kobling',
  },

  // ---- Analysenivåer ----
  {
    id: 'strukturelt-niva',
    gruppe: 'nivaer',
    nb: { ord: 'Strukturelt nivå', tekst: 'K regnet bare fra andelene og hvilke lenker som er åpne eller stengt. Det viser hva strukturen tillater, og er alltid det høyeste av de tre nivåene.', former: ['strukturelt nivå'] },
    en: { ord: 'Structural level', tekst: 'K computed only from the shares and which links are open or closed. It shows what the structure allows, and is always the highest of the three levels.' },
    forklaring: 'K_strukturelt',
  },
  {
    id: 'friksjonsniva',
    gruppe: 'nivaer',
    nb: { ord: 'Friksjonsnivå', tekst: 'K regnet når noen lenker er hemmet, altså åpne, men tyngre å bruke. Hemmingene anslås fra faktiske leveranser. Det viser hva hemmingene tillater.', former: ['friksjonsnivået'] },
    en: { ord: 'Friction level', tekst: 'K computed when some links are impeded: open, but harder to use. The impediments are estimated from actual supplies. It shows what the impediments allow.' },
    forklaring: 'K_friksjon',
  },
  {
    id: 'realisert-niva',
    gruppe: 'nivaer',
    nb: { ord: 'Realisert nivå', tekst: 'K regnet fra de faktiske leveransene mellom aktørene. Det viser hva som faktisk skjer.', former: ['realisert nivå'] },
    en: { ord: 'Realised level', tekst: 'K computed from the actual supplies between the firms. It shows what actually happens.' },
    forklaring: 'K_realisert',
  },
  {
    id: 'strom',
    gruppe: 'nivaer',
    nb: { ord: 'Strøm', tekst: 'Det volumet som faktisk er levert på en lenke i en periode.', former: ['strømmer', 'strømmene'] },
    en: { ord: 'Flow', tekst: 'The volume actually supplied on a link in a period.', former: ['flows'] },
  },
  {
    id: 'friksjonskobling',
    gruppe: 'nivaer',
    nb: { ord: 'Friksjonskobling', tekst: 'Fordelingen av volum som passer best med en tilgangsmatrise der noen lenker er hemmet. Den strukturelle koblingen er spesialtilfellet uten hemmede lenker.' },
    en: { ord: 'Friction coupling', tekst: 'The spread of volume that best fits an access matrix where some links are impeded. The structural coupling is the special case without impeded links.' },
  },
  {
    id: 'ankerlenke',
    gruppe: 'nivaer',
    nb: { ord: 'Ankerlenke', tekst: 'En lenke du antar er helt uten hemming, for eksempel en leveranse innad i et konsern. De andre lenkene måles mot den når hemmingene anslås fra strømmer.', former: ['ankerlenker', 'ankerlenkene'] },
    en: { ord: 'Anchor link', tekst: 'A link you assume is entirely unimpeded, for example a supply inside a group. The other links are measured against it when the impediments are estimated from flows.', former: ['anchor links'] },
  },
  {
    id: 'ankergraf',
    gruppe: 'nivaer',
    nb: { ord: 'Ankergraf', tekst: 'Nettet av ankerlenker mellom to ledd. Hemmingene kan bare anslås når nettet henger sammen og når alle aktive aktører.' },
    en: { ord: 'Anchor graph', tekst: 'The network of anchor links between two stages. The impediments can only be estimated when the network is connected and reaches every active firm.' },
  },
  {
    id: 'kryssforhold',
    gruppe: 'nivaer',
    nb: { ord: 'Kryssforhold', tekst: 'Et forholdstall mellom fire lenker (to selgere og to kjøpere) som viser om noen leveranser er hemmet i forhold til andre. Det følger av strømmene alene, uten ankerlenker.' },
    en: { ord: 'Cross-ratio', tekst: 'A ratio between four links (two sellers and two buyers) that shows whether some supplies are impeded relative to others. It follows from the flows alone, without anchor links.' },
    forklaring: 'kryssforhold',
  },
  {
    id: 'implisert-prisgap',
    gruppe: 'nivaer',
    nb: { ord: 'Implisert prisgap', tekst: 'Hvor mange kroner per enhet en hemmet lenke tilsvarer, sammenlignet med ankerlenkene. Et modellanslag.' },
    en: { ord: 'Implied price gap', tekst: 'How much money per unit an impeded link corresponds to, compared with the anchor links. A model estimate.' },
    forklaring: 'friksjon_A',
  },

  // ---- Mål ----
  {
    id: 'k-index',
    gruppe: 'mal',
    glossar: 'K-index (K)',
    nb: {
      ord: 'K-index (K)',
      tekst: 'Hovedmålet i Kindex. Det måler hvor mange jevnstore veier det finnes fra råvare til forbruker. Høy K betyr mange veier og spredt makt; lav K betyr få veier og samlet makt. e^K er det effektive antallet veier.',
      former: ['K-index'],
    },
    en: {
      ord: 'K-index (K)',
      tekst: 'The main measure in Kindex. It measures how many evenly sized paths there are from raw material to consumer. A high K means many paths and dispersed power; a low K means few paths and concentrated power. e^K is the effective number of paths.',
      former: ['K-index'],
    },
    forklaring: 'K',
  },
  {
    id: 'kindex',
    gruppe: 'mal',
    nb: { ord: 'Kindex', tekst: 'Denne appen. Den regner K-index for verdikjeder.' },
    en: { ord: 'Kindex', tekst: 'This app. It computes the K-index for value chains.' },
  },
  {
    id: 'effektive-veier',
    gruppe: 'mal',
    glossar: null,
    nb: { ord: 'Effektive veier (e^K)', tekst: 'K gjort om til et antall: så mange like store veier ville gitt samme K. To effektive veier betyr at kjeden i praksis har to veier fram til kunden.', former: ['effektive veier'] },
    en: { ord: 'Effective paths (e^K)', tekst: 'K turned into a count: this many equally sized paths would give the same K. Two effective paths means that the chain in practice has two routes to the customer.', former: ['effective paths'] },
    forklaring: 'e_K',
  },
  {
    id: 'hhi',
    gruppe: 'mal',
    glossar: null,
    nb: { ord: 'HHI', tekst: 'Herfindahl–Hirschman-indeksen: det vanlige målet på konsentrasjon i ett marked. Summen av andelene i annen, oftest oppgitt i punkter fra 0 til 10 000. Høy HHI betyr få og store aktører.' },
    en: { ord: 'HHI', tekst: 'The Herfindahl–Hirschman index: the standard measure of concentration in one market. The sum of the squared shares, usually given in points from 0 to 10,000. A high HHI means few and large firms.' },
    forklaring: 'HHI',
  },
  {
    id: 'kundemott-hhi',
    gruppe: 'mal',
    glossar: null,
    nb: {
      ord: 'Kundemøtt HHI',
      tekst: 'Konsentrasjonen slik kundene på neste ledd faktisk møter den. En kunde som bare kan kjøpe fra to av fem leverandører, møter et mer konsentrert marked enn andelene på leddet viser. Kundemøtt HHI er aldri lavere enn vanlig HHI.',
      former: ['kundemøtt HHI'],
    },
    en: {
      ord: 'Customer-facing HHI',
      tekst: 'Concentration as the customers at the next stage actually meet it. A customer that can buy from only two of five suppliers meets a more concentrated market than the shares at the stage show. Customer-facing HHI is never lower than ordinary HHI.',
      former: ['customer-facing HHI'],
    },
    forklaring: 'hhi_kunde',
  },
  {
    id: 'kundemott-entropi',
    gruppe: 'mal',
    glossar: 'Kundemøtt entropi (h_t)',
    nb: {
      ord: 'Kundemøtt entropi (h_t)',
      tekst: 'Hvor mye valg kundene på neste ledd har mellom leverandørene på dette leddet. Høy h_t betyr mange jevnstore leverandører å velge mellom. K er summen av h_t over alle leddene, så leddet med lavest h_t er flaskehalsen.',
      former: ['kundemøtt entropi'],
    },
    en: {
      ord: 'Customer-facing entropy (h_t)',
      tekst: 'How much choice the customers at the next stage have between the suppliers at this stage. A high h_t means many evenly sized suppliers to choose from. K is the sum of h_t over all the stages, so the stage with the lowest h_t is the bottleneck.',
      former: ['customer-facing entropy'],
    },
    forklaring: 'h',
  },
  {
    id: 'vertikal-binding',
    gruppe: 'mal',
    glossar: 'Vertikal binding (I_t)',
    nb: { ord: 'Vertikal binding (I_t)', tekst: 'Hvor sterkt valget av aktør på ett ledd henger sammen med valget på det neste. Er alle lenker åpne, er den null. Stengte lenker og faste leveranseforhold øker den.', former: ['vertikal binding'] },
    en: { ord: 'Vertical binding (I_t)', tekst: 'How strongly the choice of firm at one stage is tied to the choice at the next. With all links open it is zero. Closed links and fixed supply relationships increase it.', former: ['vertical binding'] },
    forklaring: 'I',
  },
  {
    id: 'lukkingspotensial',
    gruppe: 'mal',
    glossar: 'Lukkingspotensial (Λ)',
    nb: { ord: 'Lukkingspotensial (Λ)', tekst: 'Hvor mye en aktør på det meste kan senke K ved å stenge sine egne lenker mot naboleddet. Et mål på hvor mye skade aktøren kan gjøre.', former: ['lukkingspotensial', 'lukkingspotensialet'] },
    en: { ord: 'Closure potential (Λ)', tekst: 'How much a firm can at most lower K by closing its own links to the neighbouring stage. A measure of how much harm the firm can do.', former: ['closure potential'] },
    forklaring: 'lambda',
  },
  {
    id: 'utnyttelsesgrad',
    gruppe: 'mal',
    nb: { ord: 'Utnyttelsesgrad', tekst: 'Hvor stor del av lukkingspotensialet sitt en aktør allerede har tatt i bruk.', former: ['utnyttelsesgraden'] },
    en: { ord: 'Utilisation', tekst: 'How much of its closure potential a firm has already used.' },
    forklaring: 'utnyttelse',
  },
  {
    id: 'markup-grense',
    gruppe: 'mal',
    nb: { ord: 'Markup-grense', tekst: 'Det minste gjennomsnittlige påslaget over kostnad som konsentrasjonen på leddet gir, under en valgt konkurranseform. Det er en nedre grense: det faktiske påslaget er minst så høyt. Det er aldri et anslag.', former: ['markup-grenser', 'markup-grensene', 'markup-grensen'] },
    en: { ord: 'Markup bound', tekst: 'The smallest average markup over cost that the concentration at the stage implies, under a chosen form of competition. It is a lower bound: the actual markup is at least this high. It is never an estimate.', former: ['markup bounds'] },
    forklaring: 'markup_cournot_hhi',
  },
  {
    id: 'konkurranseform',
    gruppe: 'mal',
    nb: { ord: 'Konkurranseform', tekst: 'Antakelsen om hvordan aktørene på et ledd konkurrerer: på mengde (Cournot), på pris med ulike varianter (logit- eller CES-Bertrand), eller ukjent.', former: ['konkurranseformen'] },
    en: { ord: 'Form of competition', tekst: 'The assumption about how the firms at a stage compete: on quantity (Cournot), on price with differentiated products (logit or CES Bertrand), or unknown.' },
  },
  {
    id: 'utenforalternativ',
    gruppe: 'mal',
    nb: { ord: 'Utenforalternativ', tekst: 'Kundens mulighet til å la være å kjøpe fra noen av aktørene på leddet. Andelen som velger det, kalles utenforandelen (S₀).', former: ['utenforandel', 'utenforandelen', 'utenforalternativet'] },
    en: { ord: 'Outside option', tekst: 'The customer’s option of not buying from any of the firms at the stage. The share that chooses it is called the outside share (S₀).', former: ['outside share'] },
  },

  // ---- Hva slags tall ----
  {
    id: 'identitet',
    gruppe: 'tall',
    nb: { ord: 'Identitet', tekst: 'Et tall som følger eksakt av det du har lagt inn, og som alltid er sant. Eksempel: K er summen av h_t.' },
    en: { ord: 'Identity', tekst: 'A number that follows exactly from what you have entered, and is always true. Example: K is the sum of h_t.' },
  },
  {
    id: 'grense',
    gruppe: 'tall',
    nb: { ord: 'Grense', tekst: 'Et tall som alltid er sant, men som bare sier at den faktiske verdien ligger over eller under. Eksempel: en markup-grense.', former: ['nedre grense', 'nedre grenser'] },
    en: { ord: 'Bound', tekst: 'A number that is always true, but only says that the actual value lies above or below. Example: a markup bound.', former: ['lower bound', 'lower bounds'] },
  },
  {
    id: 'modellanslag',
    gruppe: 'tall',
    nb: { ord: 'Modellanslag', tekst: 'Et tall som avhenger av konkurranseformen og parametrene du velger. Eksempel: prisendringen i en fusjonssimulering. Endrer du antakelsene, endrer tallet seg.' },
    en: { ord: 'Model estimate', tekst: 'A number that depends on the form of competition and the parameters you choose. Example: the price change in a merger simulation. Change the assumptions and the number changes.', former: ['model estimates'] },
  },
  {
    id: 'fusjonssimulering',
    gruppe: 'tall',
    nb: { ord: 'Fusjonssimulering', tekst: 'En beregning av hva som skjer med priser og velferd på ett ledd etter en fusjon, under en valgt konkurranseform. Resultatene er modellanslag.' },
    en: { ord: 'Merger simulation', tekst: 'A computation of what happens to prices and welfare at one stage after a merger, under a chosen form of competition. The results are model estimates.' },
  },
  {
    id: 'type',
    gruppe: 'tall',
    nb: { ord: 'Type', tekst: 'Et samlet mål på hvor attraktiv en aktør er for kundene når den selger til kostpris. Det brukes i fusjonssimuleringen: en fusjon legger sammen typene, og en aktør som går ut, tar sin type med seg.' },
    en: { ord: 'Type', tekst: 'A single measure of how attractive a firm is to customers when it sells at cost. It is used in the merger simulation: a merger adds the types together, and a firm that exits takes its type with it.' },
  },
  {
    id: 'kompenserende-kostnadsreduksjon',
    gruppe: 'tall',
    nb: { ord: 'Kompenserende kostnadsreduksjon', tekst: 'Hvor mye den fusjonerte aktøren må kutte kostnadene for at kundene skal komme like godt ut som før fusjonen. Det er et krav, ikke et anslag på hva fusjonen faktisk sparer.' },
    en: { ord: 'Compensating cost reduction', tekst: 'How much the merged firm must cut its costs for customers to be as well off as before the merger. It is a requirement, not an estimate of what the merger actually saves.' },
    forklaring: 'fusjon_cournot_kompenserende',
  },
  {
    id: 'tiltak',
    gruppe: 'tall',
    nb: { ord: 'Tiltak', tekst: 'Salg av en del av virksomheten, for eksempel butikker, som vilkår for å godkjenne en fusjon. Kindex regner fusjonen og salget sammen, og viser resultatet ved siden av fusjonen alene. Tallene er modellanslag.' },
    en: { ord: 'Remedy', tekst: 'The sale of part of a business (a divestiture), for example shops, as a condition for clearing a merger. Kindex computes the merger and the sale together, and shows the result next to the merger alone. The numbers are model estimates.' },
  },
  {
    id: 'oppsplitting',
    gruppe: 'tall',
    nb: { ord: 'Oppsplitting', tekst: 'Fisjon: en aktør deles i flere selvstendige aktører, som da AT&T ble skilt fra de regionale Bell-selskapene. Andelen fordeles på de nye aktørene, og Kindex viser endringen i HHI og K-index per ledd.', former: ['oppsplittingen', 'fisjon', 'fisjonen'] },
    en: { ord: 'Breakup', tekst: 'A demerger: one firm is split into several independent firms, as when AT&T was separated from the regional Bell companies. The share is divided among the new firms, and Kindex shows the change in HHI and the K-index per stage.', former: ['demerger'] },
  },
  {
    id: 'parameterspenn',
    gruppe: 'tall',
    nb: { ord: 'Parameterspenn', tekst: 'Området en usikker parameter kan ligge i, med en laveste, en høyeste og en sentral verdi. Kindex regner modellanslagene for hele området og viser spennet i svarene.', former: ['parameterspennet', 'spennet'] },
    en: { ord: 'Parameter range', tekst: 'The range an uncertain parameter can lie in, with a lowest, a highest and a central value. Kindex computes the model estimates across the whole range and shows the spread in the answers.' },
  },
];

export const begrep = (id: string): Begrep | undefined => ORDLISTE.find((b) => b.id === id);

/** Skrivemåtene til et begrep på ett språk, lengste først. */
export function former(b: Begrep, sprak: 'nb' | 'en'): string[] {
  const t = b[sprak];
  const grunn = t.ord.replace(/\s*\(.*\)$/, '');
  return [...new Set([grunn, ...(t.former ?? [])])].sort((a, c) => c.length - a.length);
}
