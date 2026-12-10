import type { Sak } from '../../../motor/src/modell.js';
import { antakelser, kilder, ref, to } from '../hjelp.js';

const K = kilder({
  K1: { tekst: 'United States District Court for the District of Columbia, United States v. Microsoft Corp., Findings of Fact, 5. november 1999', tekstEn: 'United States District Court for the District of Columbia, United States v. Microsoft Corp., Findings of Fact, 5 November 1999', url: 'https://www.justice.gov/atr/cases/f3800/msjudge.pdf', dato: '1999-11-05' },
  K2: { tekst: 'United States Court of Appeals for the District of Columbia Circuit (en banc), United States v. Microsoft Corp., 253 F.3d 34, 28. juni 2001', tekstEn: 'United States Court of Appeals for the District of Columbia Circuit (en banc), United States v. Microsoft Corp., 253 F.3d 34, 28 June 2001', url: 'https://www.justice.gov/atr/case-document/file/504276/dl', dato: '2001-06-28' },
  K3: { tekst: 'Europakommisjonen, pressemelding IP/09/1941 «Antitrust: Commission accepts Microsoft commitments to give users browser choice»', tekstEn: 'European Commission, press release IP/09/1941 “Antitrust: Commission accepts Microsoft commitments to give users browser choice”', url: 'https://ec.europa.eu/commission/presscorner/detail/en/IP_09_1941', dato: '2009-12-16' },
  K4: { tekst: 'Europakommisjonen, pressemelding IP/13/196 «Antitrust: Commission fines Microsoft for non-compliance with browser choice commitments»', tekstEn: 'European Commission, press release IP/13/196 “Antitrust: Commission fines Microsoft for non-compliance with browser choice commitments”', url: 'https://ec.europa.eu/commission/presscorner/detail/en/IP_13_196', dato: '2013-03-06' },
  K5: { tekst: 'United States District Court for the District of Columbia, United States v. Microsoft Corp., Civil Action No. 98-1232 (CKK), Final Judgment, 12. november 2002', tekstEn: 'United States District Court for the District of Columbia, United States v. Microsoft Corp., Civil Action No. 98-1232 (CKK), Final Judgment, 12 November 2002', url: 'https://www.justice.gov/atr/case-document/file/503541/dl', dato: '2002-11-12' },
});

export const sak: Sak = {
  id: 'microsoft-2001',
  tittel: to('United States v. Microsoft', 'United States v. Microsoft'),
  myndighet: 'domstol',
  saksnummer: '98-1232',
  aar: 2001,
  dato: '2001-06-28',
  land: 'US',
  sakstype: 'oppsplitting',
  utfall: 'oppsplitting_vurdert_ikke_palagt',
  marked: to('Lisensiering av operativsystemer for Intel-kompatible PC-er, globalt [K1].', 'Licensing of operating systems for Intel-compatible PCs, worldwide [K1].'),
  sammendrag: to(
    'Tingretten fant i 1999 at Microsoft hadde monopol på operativsystemer for PC og hadde brukt det til å bekjempe Netscapes nettleser [K1]. Dommer Jackson påla 7. juni 2000 at Microsoft skulle deles i et operativsystemselskap og et applikasjonsselskap [K2]. Lagmannsretten (D.C. Circuit, en banc) stadfestet ansvaret for monopolopprettholdelse 28. juni 2001, men opphevet oppsplittingen [K2]. Saken endte med en dom på atferdsvilkår som partene samtykket til, 12. november 2002, uten oppsplitting [K5].',
    'In 1999 the district court found that Microsoft had a monopoly in PC operating systems and had used it to fight Netscape’s browser [K1]. On 7 June 2000 Judge Jackson ordered Microsoft split into an operating-systems company and an applications company [K2]. The D.C. Circuit, sitting en banc, affirmed liability for monopoly maintenance on 28 June 2001 but vacated the breakup [K2]. The case ended with a consent final judgment imposing conduct provisions on 12 November 2002, without a breakup [K5].',
  ),
  vurdering: to(
    'Microsoft hadde over 90 % av operativsystemene for Intel-kompatible PC-er hvert år i et tiår og minst 95 % de siste årene [K1]. Nettleserbruken snudde: Navigator gikk fra 77 % til 48 % og Internet Explorer fra 20 % til 49 % av treffene fra januar 1997 til august 1998 [K1]. Lagmannsretten opphevet oppsplittingen blant annet fordi tingretten ikke hadde holdt bevisopptak om tiltaket og fordi deler av ansvarsgrunnlaget ble omgjort [K2].',
    'Microsoft had over 90% of operating systems for Intel-compatible PCs every year for a decade and at least 95% in the last years [K1]. Browser usage flipped: Navigator fell from 77% to 48% and Internet Explorer rose from 20% to 49% of hits from January 1997 to August 1998 [K1]. The appeals court vacated the breakup partly because the district court had held no evidentiary hearing on the remedy and because parts of the liability findings were reversed [K2].',
  ),
  myndighetensTall: [
    { navn: to('Microsofts andel av PC-operativsystemer', 'Microsoft share of PC operating systems'), verdi: 'over 90 %; minst 95 % de siste årene', verdiEn: 'over 90%; at least 95% in recent years', kilde: ref(K.K1, to('¶35', '¶35')) },
    { navn: to('Nettlesertreff jan. 1997 → aug. 1998: IE / Navigator', 'Browser hits Jan 1997 → Aug 1998: IE / Navigator'), verdi: '20 → 49 % / 77 → 48 %', verdiEn: '20 → 49% / 77 → 48%', kilde: ref(K.K1, to('¶364', '¶364')) },
  ],
  kjede: {
    id: 'pc-nettleser-1998',
    navn: 'Operativsystem → nettleser, 1998',
    navnEn: 'Operating system → browser, 1998',
    aar: 1998,
    ledd: [
      {
        id: 'os',
        navn: 'PC-operativsystemer',
        navnEn: 'PC operating systems',
        marked: 'Operativsystemer for Intel-kompatible PC-er',
        markedEn: 'Operating systems for Intel-compatible PCs',
        aktorer: [{ id: 'windows', navn: 'Microsoft Windows', andel: 0.95, konsern: 'Microsoft', kilde: ref(K.K1, to('¶35: «minst 95 %».', '¶35: “at least 95%”.')) }],
        malegrunnlag: 'volum',
        dekningsgrad: 0.95,
        restantakelse: 'atomistisk',
        antallTak: 5,
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, to('¶35', '¶35')),
      },
      {
        id: 'nettleser',
        navn: 'Nettlesere',
        navnEn: 'Browsers',
        marked: 'Nettleserbruk',
        markedEn: 'Browser usage',
        aktorer: [
          { id: 'ie', navn: 'Internet Explorer', andel: 0.49, konsern: 'Microsoft', kilde: ref(K.K1, to('¶364: AdKnowledge, august 1998.', '¶364: AdKnowledge, August 1998.')) },
          { id: 'navigator', navn: 'Netscape Navigator', andel: 0.48, kilde: ref(K.K1, to('¶364: AdKnowledge, august 1998.', '¶364: AdKnowledge, August 1998.')) },
        ],
        malegrunnlag: 'trafikk',
        dekningsgrad: 0.97,
        restantakelse: 'atomistisk',
        antallTak: 5,
        konkurranseform: 'ukjent',
        kilde: ref(K.K1, to('¶364', '¶364')),
      },
    ],
    leddpar: [{ t: 0, tilgang: [{ fra: 'windows', til: 'ie', verdi: 1, type: 'eierbinding', kilde: ref(K.K1) }] }],
  },
  scenarier: [
    { id: 'for', navn: to('Før dommen', 'Before the judgment'), steg: [], beskrivelse: to('Microsoft eier både Windows og Internet Explorer; Navigator kan installeres på Windows [K1].', 'Microsoft owns both Windows and Internet Explorer; Navigator can be installed on Windows [K1].') },
    {
      id: 'oppsplitting',
      navn: to('Oppsplitting (pålagt 2000, opphevet 2001)', 'Breakup (ordered 2000, vacated 2001)'),
      steg: [{ type: 'oppsplitting', ledd: 'nettleser', aktor: 'ie', t: 0, nye: [{ id: 'ie', navn: 'Internet Explorer (applikasjonsselskapet)', navnEn: 'Internet Explorer (the applications company)', andel: 0.49 }] }],
      beskrivelse: to(
        'Windows og applikasjonene (med Internet Explorer) i hvert sitt selskap [K2]. Oppsplittingssteget skiller Internet Explorer ut av Microsoft-konsernet, så internvolumet mellom Windows og egen nettleser (om lag 47 % av volumet) forsvinner. Lenkene var formelt åpne, så HHI og K er uendret.',
        'Windows and the applications (with Internet Explorer) in separate companies [K2]. The breakup step moves Internet Explorer out of the Microsoft group, so the internal volume between Windows and its own browser (about 47% of volume) disappears. The links were formally open, so HHI and K are unchanged.',
      ),
    },
  ],
  etterpa: {
    tekst: to(
      'Kommisjonen godtok i 2009 tilsagn om et valgskjermbilde for nettlesere i EØS i fem år [K3], og bøtela Microsoft med 561 mill. euro i 2013 fordi skjermbildet manglet for 15 millioner brukere fra mai 2011 til juli 2012 [K4]. Bindingen mellom Windows og nettleseren var altså fortsatt et konkurranseproblem et tiår etter dommen.',
      'In 2009 the Commission accepted commitments to show a browser choice screen in the EEA for five years [K3], and fined Microsoft €561m in 2013 because the screen was missing for 15 million users from May 2011 to July 2012 [K4]. The tie between Windows and the browser was thus still a competition problem a decade after the judgment.',
    ),
    kilder: [ref(K.K3), ref(K.K4)],
    utvikling: 'uavklart',
    begrunnelse: to(
      'Ansvaret ble stadfestet [K2], og EU måtte senere gripe inn mot den samme bindingen [K3, K4], så bindingen var fortsatt et problem. Kildene i saken viser ikke om konkurransen om nettlesere svekket seg eller holdt etter forliket, og om en oppsplitting ville virket bedre, kan ikke avgjøres. Utviklingen er derfor uavklart.',
      'Liability was affirmed [K2], and the EU later had to act against the same tie [K3, K4], so the tie remained a problem. The sources in the case do not show whether browser competition weakened or held after the settlement, and whether a breakup would have worked better cannot be determined. The development is therefore unresolved.',
    ),
    hvorforUavklart: to(
      'Kildene i saken sier ikke hvordan konkurransen om nettlesere og operativsystemer utviklet seg etter forliket i 2002 [K5]. At EU måtte gripe inn mot den samme bindingen i 2009 og 2013, viser at problemet varte, men ikke om det var større eller mindre enn uten forliket [K3, K4]. Hva en oppsplitting ville gitt, kan ikke observeres.',
      'The sources in the case do not say how competition in browsers and operating systems developed after the 2002 settlement [K5]. That the EU had to act against the same tie in 2009 and 2013 shows the problem lasted, but not whether it was larger or smaller than without the settlement [K3, K4]. What a breakup would have achieved cannot be observed.',
    ),
    avgjorende: {
      svekket: to(
        'Internet Explorer fortsatte å vinne andeler etter forliket i 2002, og konkurrerende nettlesere ikke vant fram før valgskjermbildet i EØS fra 2009 [K3, K5]',
        'Internet Explorer kept gaining share after the 2002 settlement, and rival browsers made no headway before the EEA choice screen from 2009 [K3, K5]',
      ),
      holdt: to(
        'konkurrerende nettlesere vant andeler på Windows i årene etter forliket i 2002, uten hjelp fra EUs valgskjermbilde [K3, K5]',
        'rival browsers won share on Windows in the years after the 2002 settlement, without help from the EU choice screen [K3, K5]',
      ),
    },
  },
  kindex: { beslutning: 'bor_undersokes', 
    prediksjon: to(
      'Operativsystemleddet har HHI om lag 9 000 og nettleserleddet 4 705 [K1]. Lenkene var formelt åpne, så Kindex finner ingen døde lenker. Microsoft er integrert utenfor den ikke-horisontale trygge havnen: bør undersøkes. Kindex ser ikke bindingen gjennom forhåndsinstallasjon og avtaler. Oppsplittingen fjerner internvolumet (om lag 47 %), men endrer verken HHI eller K.',
      'The operating-system stage has an HHI of about 9,000 and the browser stage 4,705 [K1]. The links were formally open, so Kindex finds no dead links. Microsoft is integrated outside the non-horizontal safe harbour: should be investigated. Kindex does not see the tie through pre-installation and agreements. The breakup removes the internal volume (about 47%) but changes neither HHI nor K.',
    ),
    motMyndigheten: to(
      'Kindex ligger nærmere lagmannsretten, som stadfestet ansvaret men opphevet oppsplittingen [K2], enn tingretten. Det er en svakhet ved det strukturelle nivået, ikke et argument mot ansvaret.',
      'Kindex is closer to the appeals court, which affirmed liability but vacated the breakup [K2], than to the district court. This is a weakness of the structural level, not an argument against liability.',
    ),
   },
  kilder: K.alle,
  ...antakelser([
    to(
      'To ledd: operativsystem og nettleser. Lenkene er åpne: Navigator kunne installeres på Windows. Bindingen gjennom forhåndsinstallasjon og avtaler med PC-produsenter og nettleverandører er friksjon, ikke stengning, og er ikke kvantifisert i dommen.',
      'Two stages: operating system and browser. The links are open: Navigator could be installed on Windows. The tie through pre-installation and agreements with PC makers and internet service providers is friction, not closure, and is not quantified in the judgment.',
    ),
    to(
      'Nettleserandelene er treffandeler fra AdKnowledge i august 1998, slik tingretten gjengir dem.',
      'The browser shares are hit shares from AdKnowledge in August 1998, as the district court reports them.',
    ),
  ]),
  datakvalitet: to(
    'Andelene er tingrettens egne [K1]. Nettleserandelene varierer med kilde og måned; tingretten gjengir flere serier [K1].',
    'The shares are the district court’s own [K1]. Browser shares vary by source and month; the court cites several series [K1].',
  ),
};
