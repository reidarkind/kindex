import type { Sak, Tospraklig } from '../../../motor/src/modell.js';
import { LOGIT_EPS, S0_STANDARD, antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'Konkurransetilsynet, vedtak V2003-61 DnB og Gjensidige NOR – konkurranseloven § 3-11 – vedtak om inngrep mot fusjon (offentlig versjon), 7. november 2003', url: 'https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2003-61_dnb-nor.pdf', dato: '2003-11-07', tekstEn: 'Konkurransetilsynet (Norwegian Competition Authority), decision V2003-61 DnB og Gjensidige NOR – konkurranseloven § 3-11 – vedtak om inngrep mot fusjon (public version), 7 November 2003' },
  K2: { tekst: 'Larsen, K. B., «Norges fusjonskontroll: Konkurransetilsynets praktisering av totalvelferdsstandarden over tid», SNF Arbeidsnotat 27/13', url: 'https://snf.no/media/k3vhx2ky/a27_13.pdf', dato: '2013', tekstEn: 'Larsen, K. B., “Norges fusjonskontroll: Konkurransetilsynets praktisering av totalvelferdsstandarden over tid”, SNF Working Paper 27/13' },
  K3: { tekst: 'Juranek, S., Nilsen, Ø. A. og Ulsaker, S. A., «Bank consolidation, interest rates, and risk: A post-merger analysis based on loan-level data from the corporate sector», SNF Working Paper 04/21 (publisert i Journal of Competition Law & Economics 18(4), 2022, s. 771–798)', url: 'https://snf.no/media/phfcprjv/a04_21.pdf', dato: '2021-04', tekstEn: 'Juranek, S., Nilsen, Ø. A. and Ulsaker, S. A., “Bank consolidation, interest rates, and risk: A post-merger analysis based on loan-level data from the corporate sector”, SNF Working Paper 04/21 (published in Journal of Competition Law & Economics 18(4), 2022, pp. 771–798)' },
});

const t17 = (merknad?: Tospraklig) =>
  ref(
    K.K1,
    to(
      `Tabell 17 s. 48: utlån til personkunder i østlandsregionen 31.12.2002 (Norges Bank, bearbeidet av tilsynet).${merknad ? ` ${merknad.nb}` : ''}`,
      `Table 17 p. 48: household lending in the Eastern Norway region at 31 Dec 2002 (Norges Bank, processed by the authority).${merknad?.en ? ` ${merknad.en}` : ''}`,
    ),
  );
const samlet = to('Bankene i gruppen er slått sammen til én enhet.', 'The banks in the group are merged into one unit.');

export const sak: Sak = {
  id: 'dnb-gjensidige-2003',
  tittel: to('DnB / Gjensidige NOR', 'DnB / Gjensidige NOR'),
  myndighet: 'konkurransetilsynet',
  saksnummer: 'V2003-61',
  aar: 2003,
  dato: '2003-11-07',
  land: 'NO',
  sakstype: 'horisontal_fusjon',
  utfall: 'godkjent_med_vilkar',
  marked: to(
    'Blant annet utlån til personkunder og til små og mellomstore bedrifter (SMB), som tilsynet fant var lokale eller regionale, betalingsformidling og ytelsesbasert kollektiv pensjon [K1].',
    'Among others lending to households and to small and medium-sized enterprises (SMEs), which the authority found to be local or regional, payment services and defined-benefit group pensions [K1].',
  ),
  sammendrag: to(
    'DnB, Norges største finanskonsern, og Gjensidige NOR, det nest største, ble enige om å fusjonere i mars 2003 [K2]. Tilsynet varslet 19. august 2003 at fusjonen kunne bli forbudt, men godkjente den 7. november 2003 på vilkår, blant annet at lokalene til 53 filialer og 19 bedriftssentra som skulle legges ned, skulle kunne overtas av konkurrenter [K1].',
    'DnB, Norway’s largest financial group, and Gjensidige NOR, the second largest, agreed to merge in March 2003 [K2]. On 19 August 2003 the authority gave notice that the merger might be prohibited, but on 7 November 2003 it cleared it on conditions, including that the premises of 53 branches and 19 business centres to be closed could be taken over by competitors [K1].',
  ),
  vurdering: to(
    'Tilsynet fant at fusjonen ville begrense konkurransen vesentlig i flere markeder og at den totalt sett ville gi et samfunnsøkonomisk tap, etter en avveining mot partenes kostnadsbesparelser [K1]. For utlån til SMB på Østlandet ville HHI øke fra 1 800 til 3 000, og DnB NOR ville få over 40 % av utlånene til bedrifter i ti fylker [K1]. Likevel godkjente tilsynet fusjonen på vilkår, som etter tilsynet i hovedsak avhjalp begrensningene i utlån til personkunder og SMB, betalingsformidling og kollektiv pensjon [K1]. Larsen har satt opp regnskapet slik tilsynet mest sannsynlig ville gjort det med sine egne anslag (15 % prisøkning, 15 % margin): et netto samfunnsøkonomisk tap på 2,8 mrd. kr for 2004–2010 [K2]. Tilsynet publiserte ikke selv dette regnskapet [K2].',
    'The authority found that the merger would significantly restrict competition in several markets and that, weighed against the parties’ cost savings, it would on balance cause a loss to society [K1]. For SME lending in Eastern Norway the HHI would rise from 1,800 to 3,000, and DnB NOR would get more than 40% of business lending in ten counties [K1]. Even so, the authority cleared the merger on conditions, which in its view mainly remedied the restrictions in household and SME lending, payment services and group pensions [K1]. Larsen has set out the account as the authority would most likely have done with its own estimates (15% price increase, 15% margin): a net social loss of NOK 2.8bn for 2004–2010 [K2]. The authority did not publish this account itself [K2].',
  ),
  myndighetensTall: [
    { navn: to('HHI, utlån til SMB på Østlandet, før og etter', 'HHI, SME lending in Eastern Norway, before and after'), verdi: '1 800 → 3 000', verdiEn: '1,800 → 3,000', kilde: ref(K.K1, to('s. 23', 'p. 23')) },
    { navn: to('Andel av utlån til personkunder på Østlandet (Gjensidige NOR / DnB / samlet)', 'Share of household lending in Eastern Norway (Gjensidige NOR / DnB / combined)'), verdi: '27,6 / 22,6 / 50,2 %', verdiEn: '27.6 / 22.6 / 50.2%', kilde: ref(K.K1, to('tabell 17 s. 48', 'table 17 p. 48')) },
    { navn: to('Samlet andel av utlån til ikke-finansielle foretak, hele landet', 'Combined share of lending to non-financial firms, whole country'), verdi: '37,4 %', verdiEn: '37.4%', kilde: ref(K.K1, to('tabell 9 s. 32–33', 'table 9 pp. 32–33')) },
    { navn: to('Netto samfunnsøkonomisk tap 2004–2010, tilsynets anslag (Larsens oppstilling)', 'Net social loss 2004–2010, the authority’s estimates (Larsen’s account)'), verdi: '2 782 mill. kr', verdiEn: 'NOK 2,782m', kilde: ref(K.K2, to('tabell 3.4 s. 58', 'table 3.4 p. 58')) },
  ],
  kjede: {
    id: 'utlan-ostlandet-2002',
    navn: 'Utlån til personkunder på Østlandet 2002',
    navnEn: 'Household lending in Eastern Norway 2002',
    aar: 2002,
    ledd: [
      {
        id: 'bank',
        navn: 'Banker',
        navnEn: 'Banks',
        marked: 'Utlån til personkunder i østlandsregionen 31.12.2002; tilsynet brukte andelene også som tilnærming for utlån til SMB',
        markedEn: 'Household lending in the Eastern Norway region at 31 Dec 2002; the authority also used the shares as a proxy for SME lending',
        aktorer: [
          { id: 'gno', navn: 'Gjensidige NOR', andel: 0.276, kilde: t17() },
          { id: 'dnb', navn: 'DnB', andel: 0.226, kilde: t17() },
          { id: 'nordea', navn: 'Nordea Bank Norge', andel: 0.119, kilde: t17() },
          { id: 'sb1', navn: 'Sparebank 1 Gruppen', andel: 0.109, kilde: t17(samlet) },
          { id: 'terra', navn: 'Terra-Gruppen', andel: 0.066, kilde: t17(samlet) },
          { id: 'hedmark', navn: 'Sparebanken Hedmark', andel: 0.033, kilde: t17() },
          { id: 'handelsbanken', navn: 'Handelsbanken', andel: 0.018, kilde: t17() },
          { id: 'bn', navn: 'Bolig- og Næringsbanken', andel: 0.013, kilde: t17() },
          { id: 'skandia', navn: 'Skandiabanken', andel: 0.011, kilde: t17() },
          { id: 'fokus', navn: 'Fokus Bank', andel: 0.007, kilde: t17() },
        ],
        malegrunnlag: 'annet',
        dekningsgrad: 0.878,
        restantakelse: 'atomistisk',
        konkurranseform: 'logit',
        parameter: LOGIT_EPS,
        utenforandel: S0_STANDARD,
        kilde: ref(
          K.K1,
          to(
            's. 23 og 48: tilsynet så på østlandsfylkene samlet som en forenkling, uten å avgrense Østlandet som eget marked; «Andre» har 12,2 %.',
            'pp. 23 and 48: the authority looked at the eastern counties together as a simplification, without defining Eastern Norway as a separate market; “Others” have 12.2%.',
          ),
        ),
      },
    ],
    leddpar: [],
  },
  scenarier: [
    {
      id: 'meldt',
      navn: to('Meldt fusjon', 'Notified merger'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'bank', aktorer: ['gno', 'dnb'], ny: 'dnb' }],
      beskrivelse: to('DnB og Gjensidige NOR fusjonerer til DnB NOR, med 50,2 % av utlånene til personkunder på Østlandet [K1].', 'DnB and Gjensidige NOR merge into DnB NOR, with 50.2% of household lending in Eastern Norway [K1].'),
    },
    {
      id: 'vedtaket',
      navn: to('Vedtaket: godkjent på vilkår', 'The decision: cleared on conditions'),
      steg: [{ type: 'horisontal_fusjon', ledd: 'bank', aktorer: ['gno', 'dnb'], ny: 'dnb' }],
      beskrivelse: to(
        'Som meldt. Vilkårene flyttet ingen kunder: konkurrenter fikk overta lokalene til 53 filialer og 19 bedriftssentra som ble lagt ned, og DnB NOR fikk ikke gi kundene der særlig gunstige vilkår for å bli [K1]. Virkningen på andelene er ikke tallfestet og er ikke lagt inn.',
        'As notified. The conditions moved no customers: competitors could take over the premises of 53 branches and 19 business centres that were closed, and DnB NOR could not offer the customers there especially favourable terms to stay [K1]. The effect on shares is not quantified and is not entered.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Juranek, Nilsen og Ulsaker undersøkte 96 619 nye lån til bedrifter fra 2000 til 2007 [K3]. Konsentrasjonen steg rett etter fusjonen, men falt i årene etter, og i markeder der begge bankene var til stede, økte den ikke mer enn ellers [K3]. Renten var om noe lavere i de berørte markedene, men forskjellen var svak og ikke statistisk signifikant, og risikoen i lånene endret seg lite [K3]. Forfatterne mener vilkårene trolig forklarer noe av de svake virkningene, sammen med effektivitetsgevinster [K3]. Larsen konkluderer med at fusjonen etter tilsynets praksis i 2013 neppe ville blitt godkjent, fordi praksisen har blitt strengere; det gjelder vurderingen, ikke prisene [K2]. Utlån til personkunder er ikke undersøkt ex post.',
      'Juranek, Nilsen and Ulsaker examined 96,619 new loans to firms from 2000 to 2007 [K3]. Concentration rose immediately after the merger but fell in the following years, and in markets where both banks were present it did not rise more than elsewhere [K3]. Interest rates were if anything lower in the affected markets, but the difference was weak and not statistically significant, and the riskiness of the loans changed little [K3]. The authors think the conditions probably explain some of the weak effects, together with efficiency gains [K3]. Larsen concludes that under the authority’s practice in 2013 the merger would hardly have been cleared, because practice has become stricter; this concerns the assessment, not prices [K2]. Household lending has not been studied ex post.',
    ),
    katalogkjede: 'bank',
    kilder: [ref(K.K2, to('s. 68–70', 'pp. 68–70')), ref(K.K3, to('sammendrag og avsnitt 5', 'abstract and section 5'))],
    utvikling: 'konkurransen_holdt',
    begrunnelse: to(
      'En ex post-studie på lånenivå finner ingen økning i renten eller i konsentrasjonen av nye bedriftslån i markedene der begge bankene var til stede [K3]. Forbehold: studien gjelder bare bedriftslån fram til 2007, ikke personkunder, og den kan ikke skille virkningen av vilkårene fra effektivitetsgevinster [K3]. Larsens dom over vedtaket gjelder beslutningsstandarden, ikke hva som skjedde i markedet [K2].',
      'A loan-level ex post study finds no increase in interest rates or in the concentration of new business loans in the markets where both banks were present [K3]. Caveats: the study covers only business loans up to 2007, not households, and it cannot separate the effect of the conditions from efficiency gains [K3]. Larsen’s verdict on the decision concerns the decision standard, not what happened in the market [K2].',
    ),
    avgjorende: {
      svekket: to(
        'rentene til personkunder, som ikke er undersøkt ex post, steg mer etter 2003 i markedene der både DnB og Gjensidige NOR var til stede enn ellers, eller bedriftsrentene i disse markedene steg etter 2007, som studien ikke dekker [K3]',
        'household interest rates, which have not been studied ex post, rose more after 2003 in the markets where both DnB and Gjensidige NOR were present than elsewhere, or business loan rates in those markets rose after 2007, which the study does not cover [K3]',
      ),
      holdt: to(
        'en tilsvarende studie av utlån og innskudd til personkunder også fant at rentene ikke steg i markedene der begge bankene var til stede [K3]',
        'a similar study of household loans and deposits also found that rates did not rise in the markets where both banks were present [K3]',
      ),
    },
  },
  kindex: {
    beslutning: 'grunnlag_for_inngrep',
    prediksjon: to(
      'Gjensidige NOR 27,6 % og DnB 22,6 % av utlån til personkunder på Østlandet [K1]: ΔHHI 1 248 til 2 842 (tilsynet for SMB: 1 800 → 3 000 [K1]), utenfor EUs trygge havner. Simulering (logit, ε 2–4, S₀ 2–30 %): snittpris +5,5 % (2,5–7,8), partene +10,7 % (4,9–15,0), tap 5,1 % av omsetningen (2,3–7,2); kompenserende kostnadsreduksjon 18 %. Grunnlag for inngrep, men like over grensen på 5 %.',
      'Gjensidige NOR 27.6% and DnB 22.6% of household lending in Eastern Norway [K1]: ΔHHI 1,248 to 2,842 (the authority for SMEs: 1,800 → 3,000 [K1]), outside the EU safe harbours. Simulation (logit, ε 2–4, S₀ 2–30%): average price +5.5% (2.5–7.8), the parties +10.7% (4.9–15.0), loss 5.1% of revenue (2.3–7.2); compensating cost reduction 18%. Grounds for intervention, but just above the 5% threshold.',
    ),
    motMyndigheten: to(
      'Enig i analysen, ikke i utfallet: tilsynet fant også vesentlig begrensning og et samfunnsøkonomisk tap, men godkjente med vilkår [K1]. Vilkårene flyttet ingen kunder direkte, så Kindex’ vedtaksscenario er det samme som det meldte. Partenes egen worst case var 5–10 % prisøkning på utlån, tilsynets 15 % [K2]; Kindex’ snittpris på 5,5 % ligger i det nedre av dette spennet.',
      'Agrees with the analysis, not the outcome: the authority also found a significant restriction and a social loss, but cleared with conditions [K1]. The conditions moved no customers directly, so Kindex’s decision scenario is the same as the notified one. The parties’ own worst case was a 5–10% rise in lending prices, the authority’s 15% [K2]; Kindex’s average price of 5.5% is at the low end of that range.',
    ),
  },
  kilder: K.alle,
  ...antakelser([
    to(
      'Kjeden er utlån til personkunder på Østlandet ved utgangen av 2002 (tilsynets tabell 17). Tilsynet brukte de samme andelene som tilnærming for utlån til SMB, der det fant den alvorligste begrensningen.',
      'The chain is household lending in Eastern Norway at the end of 2002 (the authority’s table 17). The authority used the same shares as a proxy for SME lending, where it found the most serious restriction.',
    ),
    to(
      'Østlandet er ikke et eget relevant marked etter tilsynet, bare en samlet fremstilling av lokale markeder med høy konsentrasjon.',
      'Eastern Norway is not a separate relevant market according to the authority, only a combined presentation of local markets with high concentration.',
    ),
    to(
      '«Andre» (12,2 %) er lagt inn som mange små aktører på høyst 1 % hver.',
      '“Others” (12.2%) are entered as many small firms of at most 1% each.',
    ),
    to(
      'Logit med ε 2–4 og utenforandel 2–30 %. Vilkårene er ikke modellert, fordi de ikke flyttet kunder direkte.',
      'Logit with ε 2–4 and outside share 2–30%. The conditions are not modelled, because they did not move customers directly.',
    ),
  ]),
  datakvalitet: to(
    'Andelene er tilsynets egne, fra Norges Banks statistikk over utlån til personkunder [K1]. Partene hevdet at deres andel for SMB på Østlandet var 43 % og ikke 48 % [K1]. Ex post-studien dekker bedriftslån, ikke personkundene i kjeden [K3].',
    'The shares are the authority’s own, from Norges Bank statistics on household lending [K1]. The parties argued that their SME share in Eastern Norway was 43% rather than 48% [K1]. The ex post study covers business loans, not the households in the chain [K3].',
  ),
};
