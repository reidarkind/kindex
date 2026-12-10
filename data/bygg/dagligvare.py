"""Dagligvarekjeden 2004–2025: grossist → kjede (issue #23, #8).

Kjedeandelene leses fra data/andelsanslag.csv. Én serie per år etter fast prioritet (se KILDEVALG).
Grossistleddet utledes fra silostrukturen: hver kjedegruppe eier sin grossist, og Bunnpris kjøper
gjennom ASKO (antakelse, ikke målt). Leverandørleddet er anslått fra leverandørenes regnskap
(data/dagligvare_leverandorer.csv) delt på markedet i innkjøpspris (issue #8, se leverandorledd()).
"""

from __future__ import annotations

import csv

from felles import DATA, antakelser, dekning, kilde, les_andelsanslag, nb, rad_kilde, rund, tall, to

ID = "dagligvare"
MARKED = "dagligvare detalj, kjedegruppe"

MELDING = "https://konkurransetilsynet.no/wp-content/uploads/2014/11/Offentlig-versjon-Coop-Ica.pdf"
V2015_24 = ("https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-"
            "offentlig-versjon-av-vedtak.pdf")
MENON = "https://www.regjeringen.no/contentassets/4c26f095eaaa4f9c9d001762f78bcc72/virke-dagligvare---vedlegg.pdf"
KT2025 = "https://konkurransetilsynet.no/wp-content/uploads/2026/04/Dagligvarerapport-2025.pdf"
NIELSEN2009 = "https://www.norgesgruppen.no/globalassets/nyhetsarkiv/dagligvarerapporten_132520a.pdf"
NOU2011_4 = "https://www.regjeringen.no/contentassets/a46b6fc6d9e44882a47be0621ed899a4/serskilt-vedl-nou-4.pdf"

KJEDE = {"ng": "NorgesGruppen", "coop": "Coop", "rema": "Rema 1000 (Reitan)", "ica": "ICA Norge", "bunnpris": "Bunnpris"}
GROSSIST = {"ng": ("asko", "ASKO"), "coop": ("coop-grossist", "Coop Norge Handel"),
            "rema": ("rema-distribusjon", "Rema Distribusjon"), "ica": ("ica-grossist", "ICA Norge (grossist)")}
# Engelske navn bare for beskrivende aktørnavn; egennavn står uoversatt.
GROSSIST_EN = {"ica-grossist": "ICA Norge (wholesaler)"}
KONSERN = {"ng": "NorgesGruppen", "coop": "Coop", "rema": "Reitan", "ica": "ICA"}

# ---------------------------------------------------------------- engelske tekster

# Tekstene i andelsanslag.csv som dagligvareradene bruker (dokument, opprinnelig_kilde, merknad): norsk → engelsk.
ANDELSANSLAG_EN = {
    **{f"Dagligvarefasiten {y}, 'Netto omsetning' (søylediagram, s. 1)":
       f"Dagligvarefasiten {y}, “Netto omsetning” (bar chart, p. 1)" for y in range(2015, 2023)},
    **{f"Dagligvarefasiten {y}, kakediagram 'Paraplykjedenes markedsandeler i {y - 1}'":
       f"Dagligvarefasiten {y}, pie chart “Paraplykjedenes markedsandeler i {y - 1}”" for y in range(2015, 2023)},
    "Dagligvarefasiten 2025, 'Det totale dagligvare markedet' (s. 1)":
        "Dagligvarefasiten 2025, “Det totale dagligvare markedet” (p. 1)",
    "Dagligvarefasiten 2026, 'Det totale dagligvare markedet' (s. 1)":
        "Dagligvarefasiten 2026, “Det totale dagligvare markedet” (p. 1)",
    "Dagligvarefasiten 2026, 'Tradisjonell dagligvare - Nettoomsetning' (s. 1)":
        "Dagligvarefasiten 2026, “Tradisjonell dagligvare - Nettoomsetning” (p. 1)",
    "Dagligvarerapport 2024": "Dagligvarerapport 2024",
    "Konkurransetilsynet Dagligvarerapport 2025, Figur 10 (s. 25)":
        "Konkurransetilsynet (Norwegian Competition Authority) Dagligvarerapport 2025, Figure 10 (p. 25)",
    "Konkurransetilsynet Dagligvarerapport 2025, tekst under Figur 9 (s. 24)":
        "Konkurransetilsynet (Norwegian Competition Authority) Dagligvarerapport 2025, text below Figure 9 (p. 24)",
    "Konkurransetilsynet vedtak V2015-24 Coop Norge Handel AS - ICA Norge AS, avsnitt (152) (PDF-s. 18)":
        "Konkurransetilsynet (Norwegian Competition Authority) decision V2015-24 Coop Norge Handel AS - ICA Norge AS, "
        "para. (152) (PDF p. 18)",
    "Konkurransetilsynets Dagligvarerapport 2024-25, avsnitt (49) s. 11 / Figur 1":
        "Konkurransetilsynet’s (Norwegian Competition Authority) Dagligvarerapport 2024-25, para. (49) p. 11 / "
        "Figure 1",
    "Melding Coop/ICA 2014 (off. versjon), tabell 4": "Notification Coop/ICA 2014 (public version), table 4",
    "Melding Coop/ICA 2014, tabell 4": "Notification Coop/ICA 2014, table 4",
    "Nielsen pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 2":
        "Nielsen press note “Kjedenes markedsandeler, Dagligvarerapporten 2009” (19 March 2009), p. 2",
    "Nielsen pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 3, konseptkjedenes "
    "andeler 2007 og 2008":
        "Nielsen press note “Kjedenes markedsandeler, Dagligvarerapporten 2009” (19 March 2009), p. 3, the concept "
        "chains’ shares 2007 and 2008",
    "Nielsen pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 3, paraplykjedenes "
    "andeler 2005–2008":
        "Nielsen press note “Kjedenes markedsandeler, Dagligvarerapporten 2009” (19 March 2009), p. 3, the umbrella "
        "chains’ shares 2005–2008",
    "Nielsen pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 3, paraplykjedenes "
    "andeler 2005–2008, minus Bunnpris (konseptkjedene s. 3)":
        "Nielsen press note “Kjedenes markedsandeler, Dagligvarerapporten 2009” (19 March 2009), p. 3, the umbrella "
        "chains’ shares 2005–2008, minus Bunnpris (concept chains p. 3)",
    "NorgesGruppen faktaark 'Dagligvare- og matmarkedet 2016', søyle Dagligvarebutikker":
        "NorgesGruppen fact sheet “Dagligvare- og matmarkedet 2016”, bar Dagligvarebutikker (grocery stores)",
    # opprinnelig_kilde
    "Konkurransetilsynet": "Konkurransetilsynet",
    "Konkurransetilsynet (2020: NIQ)": "Konkurransetilsynet (2020: NIQ)",
    "Konkurransetilsynet (Tradesolution butikkregister, omsetning 2013)":
        "Konkurransetilsynet (Tradesolution store register, revenue 2013)",
    "Konkurransetilsynet (innhentede omsetningstall fra kjedene)":
        "Konkurransetilsynet (revenue figures collected from the chains)",
    "NIQ": "NIQ",
    "NIQ (gjengitt av Konkurransetilsynet)": "NIQ (cited by Konkurransetilsynet)",
    "Nielsen": "Nielsen",
    "Nielsen Dagligvarerapporten 2014": "Nielsen Dagligvarerapporten 2014",
    "Nielsen Dagligvareregister": "Nielsen Dagligvareregister",
    "Nielsen/NIQ": "Nielsen/NIQ",
    "SSB og Nielsen (2016)": "SSB (Statistics Norway) and Nielsen (2016)",
    # merknad
    "2024=227 mrd, +4.8 %": "2024 = NOK 227bn, +4.8%",
    "Coop/ICA-notatet bruker 10,4 % fra V2015-24": "the Coop/ICA note uses 10.4% from V2015-24",
    "Coop/ICA-notatet bruker 22,9 % fra V2015-24": "the Coop/ICA note uses 22.9% from V2015-24",
    "Coop/ICA-notatet bruker 39,9 % (2014)": "the Coop/ICA note uses 39.9% (2014)",
    "KT-def. (fysisk butikksalg, 4 kjeder), svart datalabel, 2022-24 identisk i KT-rapport 2024-25 Fig. 2":
        "KT definition (physical store sales, 4 chains), black data label, 2022–24 identical in the KT report "
        "2024-25 Fig. 2",
    "NB: gjelder 2013, ikke 2014, NG oppgitt som '39'": "Note: applies to 2013, not 2014; NG given as “39”",
    "NIQ-def. (tradisjonell dagligvarebutikk), trykt datalabel":
        "NIQ definition (traditional grocery store), printed data label",
    "NIQ-def. (tradisjonell dagligvarebutikk), trykt datalabel, ICA kjøpt av Coop 2015, restandel":
        "NIQ definition (traditional grocery store), printed data label, ICA bought by Coop in 2015, residual share",
    "NIQ-tall (grå datalabel), KT fotnote 19 viser til DN/Nationen":
        "NIQ figures (grey data label), KT footnote 19 refers to DN/Nationen",
    "NorgesGruppen 39.2 % inkl. Bunnpris 3.3 %": "NorgesGruppen 39.2% incl. Bunnpris 3.3%",
    "NorgesGruppen 39.8 % inkl. Bunnpris 3.6 %": "NorgesGruppen 39.8% incl. Bunnpris 3.6%",
    "avviker fra Dagligvarefasiten, kilden oppgir 'inkl. øl, ekskl. vin/sprit'":
        "differs from Dagligvarefasiten; the source states “incl. beer, excl. wine/spirits”",
    "bred NIQ-definisjon": "broad NIQ definition",
    "bred NIQ-definisjon: tradisjonell + verdibutikker + servicehandel + netthandel + annen, 2025: tradisjonell 85.1 %":
        "broad NIQ definition: traditional + value stores + convenience trade + online + other; 2025: traditional "
        "85.1%",
    "dagligvarebutikker, ekskl. kiosk, bensin og servicehandel":
        "grocery stores, excl. kiosks, petrol stations and convenience trade",
    "først publiserte tall, senere utgaver reviderer (f.eks. 2017=171 289/171 218, 2019=178 307, 2020=208 035)":
        "first published figures; later editions revise them (e.g. 2017 = 171,289/171,218, 2019 = 178,307, "
        "2020 = 208,035)",
    "gjengitt i Coop/ICA-notatet": "cited in the Coop/ICA note",
    "inkl. Bunnpris og andre assosierte kjeder (Bunnpris ikke oppgitt særskilt for året)":
        "incl. Bunnpris and other associated chains (Bunnpris not given separately for the year)",
    "regnet inn i NorgesGruppen i paraplytallene til og med 2009":
        "included in NorgesGruppen in the umbrella figures up to and including 2009",
    "siste reviderte NIQ-tall": "latest revised NIQ figures",
    "tekst avsnitt (49)": "text para. (49)",
}

# Leverandørnavn i data/dagligvare_leverandorer.csv som er beskrivende (resten er egennavn).
LEV_NAVN_EN = {
    "Coop industri (Goman, Røra, Coop Norge Industri)": "Coop manufacturing (Goman, Røra, Coop Norge Industri)",
    "Kavli (O. Kavli og Q-Meieriene)": "Kavli (O. Kavli and Q-Meieriene)",
    "Lerøy Seafood Group (salg i Norge)": "Lerøy Seafood Group (sales in Norway)",
    "Orkla (Orkla Foods Norge og Orkla Snacks Norge)": "Orkla (Orkla Foods Norge and Orkla Snacks Norge)",
}

# Kildene i data/dagligvare_leverandorer.csv (kolonnen kilde).
LEV_KILDE_EN = {
    "Brønnøysund Regnskapsregisteret, åpent API":
        "Brønnøysund Regnskapsregisteret (Register of Company Accounts), open API",
    "Lerøy annual report 2021 (eng)": "Lerøy annual report 2021 (eng)",
    "Lerøy annual report 2022": "Lerøy annual report 2022",
    "Lerøy annual report 2024": "Lerøy annual report 2024",
    "Nortura annual report 2019": "Nortura annual report 2019",
    "Nortura årsmelding 2020": "Nortura årsmelding 2020 (annual report)",
    "Nortura årsmelding 2022": "Nortura årsmelding 2022 (annual report)",
    "TINE Gruppa årsrapport 2022": "TINE Gruppa årsrapport 2022 (annual report)",
    **{f"TINE årsrapport {y}": f"TINE årsrapport {y} (annual report)" for y in (2017, 2018, 2020, 2023, 2025)},
    **{f"Årsregnskap {y} (kopi) fra Regnskapsregisteret": f"Annual accounts {y} (copy) from Regnskapsregisteret"
       for y in range(2010, 2024)},
    **{f"Årsregnskap {y} (kopi) fra Regnskapsregisteret, OCR":
       f"Annual accounts {y} (copy) from Regnskapsregisteret, OCR" for y in range(2010, 2024)},
}

# Merknadene i data/dagligvare_leverandorer.csv, del for del (delene er skilt med « | »).
LEV_MERKNAD_EN = {
    "2017-rapporten oppga 17 790,9 for 2017 (før omarbeiding)":
        "the 2017 report gave 17,790.9 for 2017 (before restatement)",
    "2025-hopp kan skyldes fusjon/omorganisering – ikke undersøkt":
        "the 2025 jump may be due to a merger/reorganisation – not investigated",
    "Driftsinntekter er NETTO etter særavgifter til staten (brutto salgsinntekt ca. 2.3–3.1 mrd)":
        "Operating revenue is NET of excise duties to the state (gross sales revenue about NOK 2.3–3.1bn)",
    "Bamas dagligvareselskap, Bama eid ca. 46 % NorgesGruppen, 20 % Reitan":
        "Bama’s grocery company; Bama is owned about 46% by NorgesGruppen, 20% by Reitan",
    "Nivåhopp 2020 (omorganisering i Bama, ikke undersøkt)": "Level jump 2020 (reorganisation in Bama, not investigated)",
    "Datterselskap av Tine (inngår i Tine konsern)": "Subsidiary of Tine (part of the Tine group)",
    "Eid av Coop": "Owned by Coop",
    "Eid av NorgesGruppen": "Owned by NorgesGruppen",
    "Eid av Rema/Reitan": "Owned by Rema/Reitan",
    "Het Kraft Foods Norge AS t.o.m. 2011/12 (Freia)": "Named Kraft Foods Norge AS up to 2011/12 (Freia)",
    "Hopp fra 2023 kan skyldes endret konsernsammensetning – ikke undersøkt":
        "The jump from 2023 may be due to a changed group structure – not investigated",
    "Ingen særavgiftslinje i resultatregnskapet – trolig brutto inkl. avgifter (ikke verifisert), ikke direkte "
    "sammenlignbar med Hansa Borg":
        "No excise duty line in the income statement – probably gross incl. duties (not verified), not directly "
        "comparable with Hansa Borg",
    "Inkl. Diplom-Is, Fjordland m.fl. i Norge,  ekskl. råvaresalg og andre driftsinntekter":
        "Incl. Diplom-Is, Fjordland and others in Norway, excl. raw material sales and other operating revenue",
    "Inkl. Tine Internasjonal (Norseland, Wernersson m.m.) – ikke kun Norge":
        "Incl. Tine Internasjonal (Norseland, Wernersson etc.) – not only Norway",
    "Inkl. eksport/internasjonal handel. Morselskap 2018: 18 923,8":
        "Incl. exports/international trade. Parent company 2018: 18,923.8",
    "Inkl. utland": "Incl. abroad",
    "Inkluderer eksport, industrisalg, salg til datterselskaper, se rader fra årsmelding note 2/3":
        "Includes exports, industrial sales and sales to subsidiaries; see the rows from the annual report, "
        "notes 2/3",
    "Inkluderer salg til norske eksportører/industri/HoReCa – dagligvaredelen ikke skilt ut":
        "Includes sales to Norwegian exporters/industry/HoReCa – the grocery part is not separated",
    "Konsern, Fatland-gruppen (kjøtt). Selskapstall er holdingselskap":
        "Group, the Fatland group (meat). Company figures are for the holding company",
    "Mills AS uten drift i 2016, virksomheten (tidl. Mills DA) i Mills AS fra 2017":
        "Mills AS had no operations in 2016; the business (formerly Mills DA) is in Mills AS from 2017",
    "OCR sumlinje lest direkte (ikke rekonsiliert: netto etter særavgifter), konsistent med visuelt kontrollerte år":
        "OCR total line read directly (not reconciled: net of excise duties), consistent with visually checked years",
    "OCR sumlinje, kolonne-sum konsistent i OCR-tekst": "OCR total line, column sum consistent in the OCR text",
    "OCR: Sum inntekter = Net operating revenue": "OCR: total revenue = net operating revenue",
    "OCR: sum (OCR-dobbeltsiffer rettet) = salg + annen": "OCR: total (OCR double digit corrected) = sales + other",
    "OCR: sum = salg + annen (OCR konsistent)": "OCR: total = sales + other (OCR consistent)",
    "Stabburet AS t.o.m. 2012, Orkla Foods Norge AS fra 2013 (nivåhopp 2013 ved sammenslåing)":
        "Stabburet AS up to 2012, Orkla Foods Norge AS from 2013 (level jump in 2013 on merger)",
    "Tidl. Orkla Confectionery & Snacks Norge AS, nå Orkla Snacks Norge AS, nivåhopp 2013 (omorganisering, ikke "
    "verifisert)":
        "Formerly Orkla Confectionery & Snacks Norge AS, now Orkla Snacks Norge AS, level jump in 2013 "
        "(reorganisation, not verified)",
    "OCR: sum lest direkte, komponentlinjer ikke fullt rekonsiliert (annen driftsinntekt/konsernsalg uleselig)":
        "OCR: total read directly, component lines not fully reconciled (other operating revenue/intra-group sales "
        "illegible)",
    "OCR: sum lest direkte, plausibel mot nabobår, ikke rekonsiliert":
        "OCR: total read directly, plausible against neighbouring years, not reconciled",
    "OCR: sum og salg rekonsiliert etter fjerning av OCR-dobbeltsiffer":
        "OCR: total and sales reconciled after removing OCR double digits",
    "Omfatter dagligvarekjeder, hotell, KBS i Norge + salg til andre kjøttbedrifter i Norge,  ekskl. eksport, "
    "internasjonal handel, øvrige områder":
        "Covers grocery chains, hotels, KBS (kiosk, petrol and convenience trade) in Norway + sales to other meat "
        "companies in Norway, excl. exports, international trade, other areas",
    "Samme forbehold": "Same caveat",
    "Samme forbehold. LSG org.nr ikke slått opp": "Same caveat. LSG organisation number not looked up",
    "UTLEDET: 2 755 522 832 + 411 417 lest fra bilde": "DERIVED: 2,755,522,832 + 411,417 read from image",
    "UTLEDET: 2 994 426 781 + 298 902 lest fra bilde": "DERIVED: 2,994,426,781 + 298,902 read from image",
    "UTLEDET: 833 403 518 + 133 913 lest fra bilde": "DERIVED: 833,403,518 + 133,913 read from image",
    "UTLEDET: salgsinntekt 881 158 036 + annen 118 338 lest fra bilde (sumlinje ikke i utsnitt)":
        "DERIVED: sales revenue 881,158,036 + other 118,338 read from image (total line not in the excerpt)",
    "visuelt kontrollert": "visually checked",
    "visuelt kontrollert (TNOK i kilden)": "visually checked (NOK thousand in the source)",
    "visuelt kontrollert, Kraft Foods Norge AS": "visually checked, Kraft Foods Norge AS",
    "visuelt kontrollert, Stabburet AS": "visually checked, Stabburet AS",
    "visuelt kontrollert, fall fra 2017 ikke forklart (mulig omorganisering/utskilling)":
        "visually checked, fall from 2017 not explained (possible reorganisation/spin-off)",
    "visuelt kontrollert, het Kraft Foods Norge AS": "visually checked, named Kraft Foods Norge AS",
    "visuelt kontrollert, selskapet het Stabburet AS": "visually checked, the company was named Stabburet AS",
}


def lev_merknad_en(m: str) -> str:
    """Engelsk utgave av en merknad i leverandørfila; feiler hvis en del mangler i LEV_MERKNAD_EN."""
    return " | ".join(LEV_MERKNAD_EN[d] for d in m.split(" | "))


def en_tall(x: float, des: int = 1) -> str:
    """Tall på engelsk med tusenskille, f.eks. en_tall(1234.5) = '1,234.5'."""
    return f"{x:,.{des}f}"


def aktor_id(navn: str) -> str | None:
    n = navn.lower()
    for nøkkel, aid in (("norgesgruppen", "ng"), ("coop", "coop"), ("rema", "rema"), ("ica", "ica"),
                        ("bunnpris", "bunnpris")):
        if n.startswith(nøkkel):
            return aid
    return None


def kildevalg(aar: int, r: dict) -> int:
    """Lavere tall = foretrukket kilde for året. Gir én sammenhengende serie per periode."""
    d, u = r["dokument"], r["url"]
    if 2005 <= aar <= 2008:
        return 0 if "Dagligvarerapporten 2009" in d else 9
    if aar <= 2013:
        return 0 if "Melding Coop/ICA" in d else 9
    if aar <= 2021:
        return 0 if "Dagligvarefasiten" in d else 9
    if "innhentede omsetningstall" in r["opprinnelig_kilde"] or "Dagligvarerapport-2024-25" in u:
        return 0
    return 9


def markedsrad(aar: int, rader: list[dict]) -> dict | None:
    for navn in ("Totalt marked", "Totalmarked (tradisjonell dagligvare)"):
        for r in rader:
            if r["aar"] == str(aar) and r["aktoer"] == navn and r["enhet"].startswith("mill. kr"):
                return r
    return None



# ---------------------------------------------------------------- leverandørleddet (anslag, issue #8)

NAVN = "Dagligvare: leverandør → grossist → kjede"
NAVN_EN = "Groceries: supplier → wholesaler → retail chain"
LEV_CSV = DATA / "dagligvare_leverandorer.csv"
KT2023 = "https://konkurransetilsynet.no/wp-content/uploads/2024/01/Konkurransetilsynets-dagligvarerapport-2023.pdf"
SOA2023 = ("https://www.regjeringen.no/contentassets/41847427caa14feb8b8578af3d6d45bc/"
           "r15-2023-kartlegging-av-egne-merkevarer-og-vertikal-integrasjon-i-dagligvaremarkedet.pdf")
SPEKELOFTET = "forenklet melding Stanges Gårdsprodukter/Spekeloftet til Konkurransetilsynet 14.6.2026, avsn. 21–33"
SPEKELOFTET_EN = ("simplified notification Stanges Gårdsprodukter/Spekeloftet to Konkurransetilsynet (Norwegian "
                  "Competition Authority) 14 June 2026, paras. 21–33")
MENON2022 = "Menon Economics, rapport 67/2022 «EMV og aktørene i dagligvareverdikjeden»"
MENON2022_EN = "Menon Economics, report 67/2022 “EMV og aktørene i dagligvareverdikjeden”"

# Valg for anslaget. Følsomhetsskriptet overstyrer disse.
LEV_VALG = {
    "margin": 0.30,          # kjedenes bruttomargin (KT 2023, fotnote 31); spenn 0,23–0,30
    "dagligvareandel": 0.8,  # andel av leverandørens omsetning i Norge som går til dagligvarekjedene; spenn 0,65–0,95
    "lukking": False,        # kjedeeide leverandører stengt mot andre kjeders grossist
    "rest": "som_observert",  # atomistisk med tak N gir øvre grense som punkt (N like store leverandører)
    "N_faktor": 1.0,
}
# Konsernomsetning som må skaleres til Norge: Norges andel i nærmeste år med begge tall.
NORGESANDEL = {"tine": (0.785, "Tine 2016: salg ferdigvarer Norge 17 727,8 / driftsinntekter konsern 22 569 mill. kr"),
               "nortura": (0.69, "Nortura 2019–2022: linjen «dagligvare, storhusholdning, KBS og industrisalg» / "
                                 "driftsinntekter konsern, snitt 0,69 (0,68–0,70)"),
               "fatland": (1.0, "Fatland Gruppen konsern, antatt i hovedsak Norge")}
NORGESANDEL_EN = {"tine": "Tine 2016: sales of finished goods in Norway 17,727.8 / group operating revenue NOK 22,569m",
                  "nortura": "Nortura 2019–2022: the line “dagligvare, storhusholdning, KBS og industrisalg” / group "
                             "operating revenue, average 0.69 (0.68–0.70)",
                  "fatland": "Fatland Gruppen group, assumed mainly Norway"}
# Leverandører med regnskap bare i noen år holdes ikke konstant utenfor disse årene (de er i resten da),
# unntatt Lerøy i 2025 (regnskapet for 2025 var ikke ute med Norges-tall).
KUN_DATAAAR = {"fatland", "findus", "nordfjord", "leroy"}
# Eierbindinger leverandør → kjedegruppe: (konsern, grossist-id, fra år, stengt mot andre, kilde, url)
EIER = {
    "norsk-kylling": ("Reitan", "rema-distribusjon", 2011, True,
                      ("Rema 1000 kjøpte 84 % av Norsk Kylling i 2011 (senere heleid av Rema Industrier; SØA "
                       "R15-2023); produktene «hovedsakelig selges hos REMA 1000 gjennom merkevarene Solvinge og "
                       "Stange» (" + SPEKELOFTET + ")",
                       "Rema 1000 bought 84% of Norsk Kylling in 2011 (later wholly owned by Rema Industrier; SØA "
                       "R15-2023); the products “are mainly sold at REMA 1000 under the brands Solvinge and Stange” ("
                       + SPEKELOFTET_EN + ")"), SOA2023),
    "bakehuset": ("NorgesGruppen", "asko", 2011, False,
                  ("NorgesGruppen eier Bakehuset (Bakers kjøpt fra Orkla 2011); SØA R15-2023, kap. 7",
                   "NorgesGruppen owns Bakehuset (Bakers bought from Orkla in 2011); SØA R15-2023, ch. 7"), SOA2023),
    "joh-johannson": ("NorgesGruppen", "asko", 2004, False,
                      ("Joh. Johannson Kaffe er heleid av NorgesGruppen (SØA R15-2023, kap. 7); eid hele perioden "
                       "(antakelse for årene før 2022)",
                       "Joh. Johannson Kaffe is wholly owned by NorgesGruppen (SØA R15-2023, ch. 7); owned throughout "
                       "the period (an assumption for the years before 2022)"), SOA2023),
    "coop-industri": ("Coop", "coop-grossist", 2004, False,
                      ("Coop eier Coop Norge Industri, Goman og Røra Fabrikker (SØA R15-2023, figur 8.2; NOU 2011:4 "
                       "særskilt vedlegg 11, s. 67 for Goman i 2010); eid hele perioden (antakelse)",
                       "Coop owns Coop Norge Industri, Goman and Røra Fabrikker (SØA R15-2023, figure 8.2; NOU 2011:4 "
                       "special annex 11, p. 67 for Goman in 2010); owned throughout the period (an assumption)"),
                      SOA2023),
}
EKSKLUSIV = {"nordfjord": ("rema-distribusjon",
                           (MENON2022 + ": Nordfjord Kjøtt leverer bare til Rema 1000 (eksklusiv avtale; Rema har en "
                            "eierandel, NOU 2011:4 særskilt vedlegg 11, s. 67)",
                            MENON2022_EN + ": Nordfjord Kjøtt supplies only Rema 1000 (exclusive agreement; Rema has "
                            "a stake, NOU 2011:4 special annex 11, p. 67)"))}


def antall_leverandorer(aar: int) -> tuple[int, str, str]:
    if aar >= 2016:
        return 2191, ("2 191 bedrifter i matindustrien i 2016 (NIBIO, Mat og industri 2018, sitert i " + MENON2022 +
                      ", s. 5–6)"), ("2,191 companies in the food industry in 2016 (NIBIO, Mat og industri 2018, "
                                     "cited in " + MENON2022_EN + ", pp. 5–6)")
    return 1414, ("1 414 registrerte bedrifter i matindustrien i 2008 (NOU 2011:4, kap. 3.5, s. 43)"), \
        "1,414 registered companies in the food industry in 2008 (NOU 2011:4, ch. 3.5, p. 43)"


def markedsserie(rader: list[dict]) -> dict[int, tuple[float, str, str]]:
    """Dagligvaremarkedet eks. mva. per år (mill. kr), med geometrisk interpolasjon der kilden mangler.
    Verdien er (mill. kr, kildetekst på norsk, kildetekst på engelsk)."""
    ut: dict[int, tuple[float, str, str]] = {}
    for aar in range(2004, 2026):
        r = markedsrad(aar, rader)
        if r and "ekskl" in r["enhet"]:
            ut[aar] = (tall(r["verdi"]), f"{r['dokument']} (mill. kr ekskl. mva.)",
                       f"{ANDELSANSLAG_EN[r['dokument']]} (NOK m excl. VAT)")
    kjente = sorted(ut)
    for aar in range(kjente[0], kjente[-1] + 1):
        if aar not in ut:
            a = max(k for k in kjente if k < aar)
            b = min(k for k in kjente if k > aar)
            v = ut[a][0] * (ut[b][0] / ut[a][0]) ** ((aar - a) / (b - a))
            ut[aar] = (v, f"interpolert geometrisk mellom {a} og {b} (anslag)",
                       f"interpolated geometrically between {a} and {b} (estimate)")
    return ut


def les_leverandorer() -> dict[str, dict]:
    with open(LEV_CSV, encoding="utf-8") as f:
        rader = list(csv.DictReader(f, delimiter=";"))
    lev: dict[str, dict] = {}
    for r in rader:
        x = lev.setdefault(r["id"], {"navn": r["leverandor"], "foretak": set(), "aar": {}})
        if r["serie"] == "selskap":
            x["foretak"].add(r["foretak"])
        x["aar"].setdefault(int(r["aar"]), []).append(r)
    return lev


def leverandorandeler(marked: dict[int, tuple[float, str, str]], fra: int, til: int) -> dict[int, list[dict]]:
    """Anslåtte andeler per år og leverandør. Holdes konstant fra nærmeste år med regnskap der det mangler."""
    v = LEV_VALG
    lev = les_leverandorer()
    beregnet: dict[str, dict[int, dict]] = {}
    for lid, x in lev.items():
        for aar, rr in x["aar"].items():
            if aar not in marked:
                continue
            serier = {r["serie"] for r in rr}
            # alle foretak som inngår i leverandøren, må ha tall dette året (ellers er summen delvis)
            if serier == {"selskap"} and len({r["foretak"] for r in rr}) < len(x["foretak"]):
                continue
            oms = sum(float(r["mnok"]) for r in rr)
            norge, nmerk = 1.0, ""
            if "konsern_totalt" in serier:
                norge, nmerk = NORGESANDEL[lid]
            g = 1.0 if lid == "bama" else v["dagligvareandel"]
            m = marked[aar][0] * (1 - v["margin"])
            beregnet.setdefault(lid, {})[aar] = {
                "andel": oms * norge * g / m, "oms": oms, "norge": norge, "nmerk": nmerk, "g": g, "m": m,
                "rader": rr, "marked": marked[aar]}
    ut: dict[int, list[dict]] = {}
    for aar in range(fra, til + 1):
        liste = []
        for lid, b in beregnet.items():
            if aar in b:
                liste.append({"id": lid, "navn": lev[lid]["navn"], **b[aar], "holdt": None, "nid": lid})
            elif lid not in KUN_DATAAAR or (lid == "leroy" and aar == 2025):
                naer = min(b, key=lambda k: (abs(k - aar), -k))
                liste.append({"id": lid, "navn": lev[lid]["navn"], **b[naer], "holdt": naer, "nid": lid})
        ut[aar] = liste
    return ut


def _lev_kilde(x: dict, aar: int) -> dict:
    r0 = x["rader"][0]
    foretak = ", ".join(sorted({r["foretak"] for r in x["rader"]}))
    tekst = f"{r0['kilde']}: {foretak}" if len(x["rader"]) == 1 else f"Regnskap for {foretak}"
    tekst_en = f"{LEV_KILDE_EN[r0['kilde']]}: {foretak}" if len(x["rader"]) == 1 else f"Accounts for {foretak}"
    deler = [f"ANSLAG. Andel = omsetning {nb(x['oms'], 1)} mill. kr"]
    deler_en = [f"ESTIMATE. Share = revenue NOK {en_tall(x['oms'], 1)}m"]
    if x["norge"] != 1.0:
        deler.append(f"× Norgesandel {nb(x['norge'], 3)} ({x['nmerk']})")
        deler_en.append(f"× Norway share {x['norge']:.3f} ({NORGESANDEL_EN[x['nid']]})")
    deler.append(f"× dagligvareandel {nb(x['g'], 2)} / marked i innkjøpspris {nb(x['m'], 0)} mill. kr "
                 f"({x['marked'][1]} × (1 − bruttomargin {nb(LEV_VALG['margin'], 2)}))")
    deler_en.append(f"× grocery share {x['g']:.2f} / market at purchase prices NOK {en_tall(x['m'], 0)}m "
                    f"({x['marked'][2]} × (1 − gross margin {LEV_VALG['margin']:.2f}))")
    if x["holdt"]:
        deler.append(f"HOLDT KONSTANT: andelen er fra {x['holdt']}, fordi regnskap for {aar} mangler")
        deler_en.append(f"HELD CONSTANT: the share is from {x['holdt']}, because the accounts for {aar} are missing")
    merk = sorted({r["merknad"] for r in x["rader"] if r["merknad"]})
    if merk:
        deler.append("Merknad til kildetallet: " + "; ".join(merk)[:300])
        deler_en.append("Note on the source figure: " + "; ".join(lev_merknad_en(m) for m in merk)[:300])
    return kilde((tekst, tekst_en), r0["url"], x["holdt"] or aar, (". ".join(deler) + ".", ". ".join(deler_en) + "."))


def leverandorledd(aar: int, alle: dict[int, list[dict]], marked: dict, grossister: list[str]):
    v = LEV_VALG
    aktorer, tilgang = [], []
    for x in alle.get(aar, []):
        a = {"id": x["id"], "navn": x["navn"], **({"navnEn": LEV_NAVN_EN[x["navn"]]} if x["navn"] in LEV_NAVN_EN else {}),
             "andel": x["andel"], "anslatt": True, "kilde": _lev_kilde(x, aar)}
        if x["id"] in EIER and aar >= EIER[x["id"]][2]:
            kons, gid, _, stengt, ktekst, url = EIER[x["id"]]
            a["konsern"] = kons
            k = kilde(ktekst, url, aar)
            if gid in grossister:
                tilgang.append({"fra": x["id"], "til": gid, "verdi": 1, "type": "eierbinding", "kilde": k})
            if stengt or v["lukking"]:
                for g in grossister:
                    if g != gid:
                        tilgang.append({"fra": x["id"], "til": g, "verdi": 0, "type": "eierbinding", "kilde": k})
        if x["id"] in EKSKLUSIV:
            gid, ktekst = EKSKLUSIV[x["id"]]
            for g in grossister:
                if g != gid:
                    tilgang.append({"fra": x["id"], "til": g, "verdi": 0, "type": "annet",
                                    "kilde": kilde(ktekst, None, aar, ("Eksklusiv avtale, ikke kontroll.",
                                                                       "Exclusive agreement, not control."))})
        aktorer.append(a)
    s = sum(a["andel"] for a in aktorer)
    if s > 1:
        for a in aktorer:
            a["andel"] /= s
    for a in aktorer:
        a["andel"] = rund(a["andel"])
    aktorer.sort(key=lambda a: -a["andel"])
    n, ntekst, ntekst_en = antall_leverandorer(aar)
    m = marked.get(aar)
    ledd = {
        "id": "leverandor",
        **to(navn=("Leverandør", "Supplier"),
             marked=("Salg fra leverandører (produsenter og importører) til dagligvarekjedene i Norge, i innkjøpspris. "
                     "Andelene er anslått fra regnskapene",
                     "Sales from suppliers (manufacturers and importers) to the grocery chains in Norway, at purchase "
                     "prices. The shares are estimated from the accounts")),
        "aktorer": aktorer, "malegrunnlag": "omsetning", "dekningsgrad": dekning(aktorer),
        "restantakelse": v["rest"], "antallTak": max(len(aktorer) + 1, int(round(n * v["N_faktor"]))),
        "konkurranseform": "ukjent",
        "kilde": kilde(("ANSLAG fra leverandørenes regnskap (data/dagligvare_leverandorer.csv); nevner: markedet "
                        "eks. mva. × (1 − kjedenes bruttomargin)",
                        "ESTIMATE from the suppliers’ accounts (data/dagligvare_leverandorer.csv); denominator: the "
                        "market excl. VAT × (1 − the chains’ gross margin)"), KT2023, aar,
                       (f"Bruttomargin {nb(v['margin'], 2)} som i Konkurransetilsynets dagligvarerapport 2023, "
                        f"fotnote 31. Tak på antall aktører: {ntekst}.",
                        f"Gross margin {v['margin']:.2f} as in the grocery report 2023 of Konkurransetilsynet "
                        f"(Norwegian Competition Authority), footnote 31. Cap on the number of firms: {ntekst_en}.")),
    }
    if m:
        ledd["markedsstorrelseMnok"] = rund(m[0] * (1 - v["margin"]), 0)
    info = {"aar": aar, "n": len(aktorer), "dekning": ledd["dekningsgrad"], "tak": ledd["antallTak"],
            "ntekst": ntekst, "ntekst_en": ntekst_en,
            "holdt": [(x["navn"], x["holdt"]) for x in alle.get(aar, []) if x["holdt"]],
            "marked": m}
    return ledd, {"t": 0, "tilgang": tilgang}, info


def leverandor_antakelser(info: dict) -> list[tuple[str, str]]:
    v = LEV_VALG
    a = [
        ("ANSLAG: leverandørleddet er ikke observert (NielsenIQs leverandørandeler er ikke åpne). Andelen til hver "
         "av de største leverandørene er omsetningen fra regnskapet (Regnskapsregisteret, årsrapporter) × en "
         f"dagligvareandel {nb(v['dagligvareandel'], 2)} (spenn 0,65–0,95; resten antas å gå til storhusholdning, "
         "industri og eksport; Bama Dagligvare 1,0), delt på markedet i innkjøpspris: dagligvaremarkedet eks. mva. × "
         f"(1 − bruttomargin {nb(v['margin'], 2)}). Bruttomarginen 30 % er Konkurransetilsynets egen antakelse "
         "(dagligvarerapport 2023, fotnote 31); SSB 12938 gir 23–27 % for butikk og grossist samlet (spenn 0,23–0,30). "
         "Konsernomsetning for Tine (2013–2015) og Nortura (2018, 2023–2025) er skalert til Norge med andelen i år der "
         "begge tall finnes. Omsetningen 2010–2022 er i hovedsak lest med OCR fra skannede årsregnskap "
         "(Regnskapsregisteret); kontrollstatus per tall står i data/dagligvare_leverandorer.csv.",
         "ESTIMATE: the supplier stage is not observed (NielsenIQ’s supplier shares are not open). The share of each "
         "of the largest suppliers is the revenue from the accounts (Regnskapsregisteret, annual reports) × a "
         f"grocery share of {v['dagligvareandel']:.2f} (range 0.65–0.95; the rest is assumed to go to catering, "
         "industry and exports; Bama Dagligvare 1.0), divided by the market at purchase prices: the grocery market "
         f"excl. VAT × (1 − gross margin {v['margin']:.2f}). The gross margin of 30% is the own assumption of "
         "Konkurransetilsynet (Norwegian Competition Authority) (grocery report 2023, footnote 31); SSB (Statistics "
         "Norway) table 12938 gives 23–27% for shops and wholesalers together (range 0.23–0.30). Group revenue for "
         "Tine (2013–2015) and Nortura (2018, 2023–2025) is scaled to Norway with the share in years where both "
         "figures exist. Revenue 2010–2022 is mainly read with OCR from scanned annual accounts "
         "(Regnskapsregisteret); the check status of each figure is in data/dagligvare_leverandorer.csv."),
        (f"Resten (dekningsgrad {nb(info['dekning'], 3)}) er uobservert: mindre leverandører, importører og "
         f"kjedenes egne importer. Restantakelse {v['rest']} med tak N = {info['tak']} ({info['ntekst']}). "
         "Som_observert fordeler resten som de største og gir trolig for lav entropi; atomistisk med tak N gir "
         "øvre grense (N like store leverandører). Den sanne verdien ligger trolig mellom; intervallet vises.",
         f"The rest (coverage {info['dekning']:.3f}) is unobserved: smaller suppliers, importers and the chains’ "
         f"own imports. Residual assumption {v['rest']} with cap N = {info['tak']:,} ({info['ntekst_en']}). "
         "Som_observert (distributed like the observed) spreads the rest like the largest suppliers and probably "
         "gives too low entropy; atomistic with cap N gives an upper bound (N equally sized suppliers). The true "
         "value probably lies in between; the interval is shown."),
        ("Tilgang leverandør → grossist: åpen, unntatt eierbindinger og eksklusive avtaler. Norsk Kylling (Reitan "
         "fra 2011) er stengt mot andre enn Rema Distribusjon. Bakehuset (NorgesGruppen fra 2011), Joh. Johannson "
         "Kaffe (NorgesGruppen) og Coops industri (Goman, Røra, Coop Norge Industri) har markert eierbinding til egen "
         "grossist, men lenkene til andre er åpne. Nordfjord Kjøtt (2023–2025) leverer bare til Rema (eksklusiv "
         "avtale). Egne merkevarer (EMV, 24,5 % av omsetningen i 2023–2025 etter Konkurransetilsynet) lages i hovedsak "
         "av uavhengige leverandører og er ikke regnet som integrasjon; Unil (NorgesGruppens EMV-selskap) er utelatt "
         "for ikke å telle samme vare to ganger. Bama (NorgesGruppen 46 %, Reitan 20 %) er ikke kontrollert av noen "
         "kjede og har ingen binding.",
         "Access supplier → wholesaler: open, except ownership ties and exclusive agreements. Norsk Kylling (Reitan "
         "from 2011) is closed to all but Rema Distribusjon. Bakehuset (NorgesGruppen from 2011), Joh. Johannson "
         "Kaffe (NorgesGruppen) and Coop’s manufacturing (Goman, Røra, Coop Norge Industri) have a marked ownership "
         "tie to their own wholesaler, but the links to the others are open. Nordfjord Kjøtt (2023–2025) supplies "
         "only Rema (exclusive agreement). Private labels (EMV, 24.5% of revenue in 2023–2025 according to "
         "Konkurransetilsynet) are mainly made by independent suppliers and are not counted as integration; Unil "
         "(NorgesGruppen’s private-label company) is left out so as not to count the same goods twice. Bama "
         "(NorgesGruppen 46%, Reitan 20%) is not controlled by any chain and has no tie."),
        ("Kontroll av nivået: Konkurransetilsynet anslår at varene fra 16 store merkevareleverandører utgjør om lag "
         "30 % av kjedenes innkjøp i 2022 (dagligvarerapport 2023, s. 19–20). NOU 2011:4, særskilt vedlegg 12, viser "
         "at konsentrasjonen innen varegruppene er mye høyere (CR3 over 80 % i de fleste, HHI 1 800–7 700 i "
         "2008–2010); leverandørleddet her er alle varegrupper samlet og ikke et relevant marked i "
         "konkurranserettslig forstand. Følsomheten står i docs/05_datakilder.md.",
         "Check of the level: Konkurransetilsynet estimates that the goods from 16 large brand suppliers make up about "
         "30% of the chains’ purchases in 2022 (grocery report 2023, pp. 19–20). NOU 2011:4, special annex 12, shows "
         "that concentration within the product groups is much higher (CR3 above 80% in most, HHI 1,800–7,700 in "
         "2008–2010); the supplier stage here is all product groups together and not a relevant market in the "
         "competition-law sense. The sensitivity is described in docs/05_datakilder.md."),
    ]
    if info["holdt"]:
        a.append(("HOLDT KONSTANT i år (regnskap mangler; andelen er fra nærmeste år med regnskap): " + "; ".join(
            f"{n} ({aa})" for n, aa in info["holdt"]) + ".",
                  "HELD CONSTANT this year (accounts missing; the share is from the nearest year with accounts): "
                  + "; ".join(f"{LEV_NAVN_EN.get(n, n)} ({aa})" for n, aa in info["holdt"]) + "."))
    if info["marked"] and "interpolert" in info["marked"][1]:
        a.append((f"Markedet eks. mva. i {info['aar']} er {info['marked'][1]}.",
                  f"The market excl. VAT in {info['aar']} is {info['marked'][2]}."))
    return a

def bygg() -> tuple[dict, list[dict]]:
    alle = [r for r in les_andelsanslag() if r["kjede"] == "dagligvare" and r["marked"] == MARKED]
    andeler: dict[int, dict[str, dict]] = {}
    for r in alle:
        if r["enhet"] != "% omsetning" or not r["aar"].isdigit():
            continue
        aid = aktor_id(r["aktoer"])
        if not aid:
            continue  # «Øvrige» tas ikke inn som aktør; resten uttrykkes med dekningsgrad
        aar = int(r["aar"])
        best = andeler.setdefault(aar, {}).get(aid)
        if best is None or kildevalg(aar, r) < kildevalg(aar, best):
            andeler[aar][aid] = r

    marked_mnok = markedsserie(alle)
    lev_andeler = leverandorandeler(marked_mnok, min(andeler), max(andeler))
    kjeder = []
    for aar in sorted(andeler):
        rader = andeler[aar]
        kjeder_akt = []
        for aid, r in sorted(rader.items(), key=lambda x: -tall(x[1]["verdi"])):
            a = {"id": aid, "navn": KJEDE[aid], "andel": rund(tall(r["verdi"]) / 100), "kilde": rad_kilde(r, en=ANDELSANSLAG_EN)}
            if aid in KONSERN:
                a["konsern"] = KONSERN[aid]
            kjeder_akt.append(a)
        # Grossistleddet: hver grossist har sin kjedes andel; Bunnpris rutes gjennom ASKO.
        gross = []
        for k in kjeder_akt:
            if k["id"] == "bunnpris":
                continue
            gid, gnavn = GROSSIST[k["id"]]
            andel = k["andel"]
            if k["id"] == "ng" and "bunnpris" in rader:
                andel += rund(tall(rader["bunnpris"]["verdi"]) / 100)
            bp = " + Bunnpris" if k["id"] == "ng" and "bunnpris" in rader else ""
            gross.append({"id": gid, "navn": gnavn, **({"navnEn": GROSSIST_EN[gid]} if gid in GROSSIST_EN else {}),
                          "andel": rund(andel), "konsern": KONSERN[k["id"]], "anslatt": True,
                          "kilde": kilde(("Avledet fra kjedeandelene og silostrukturen",
                                          "Derived from the chain shares and the silo structure"), MENON, aar,
                                         ("Anslag: grossistens andel = egen kjedes andel" + bp
                                          + ". Ingen kilde oppgir grossistandeler i dagligvare.",
                                          "Estimate: the wholesaler’s share = its own chain’s share" + bp
                                          + ". No source gives wholesaler shares in groceries."))})
        gross.sort(key=lambda a: -a["andel"])

        tilgang = []
        silo_kilde = kilde(("Menon for Virke (2018), vedlegg, avsnitt 2.1.2 Grossistleddet, s. 10–11",
                            "Menon for Virke (2018), annex, section 2.1.2 Grossistleddet, pp. 10–11"), MENON, 2018,
                           ("«grossistleddet i Norge [er] en integrert del av paraplyorganisasjonene … Coop Norge "
                            "kun leverer varer til egne butikker»",
                            "“the wholesale stage in Norway [is] an integrated part of the umbrella organisations … "
                            "Coop Norge only supplies goods to its own shops”"))
        for g in gross:
            eier = next(k for k, v in GROSSIST.items() if v[0] == g["id"])
            for k in kjeder_akt:
                if k["id"] == eier:
                    tilgang.append({"fra": g["id"], "til": k["id"], "verdi": 1, "type": "eierbinding",
                                    "kilde": silo_kilde})
                elif k["id"] == "bunnpris" and g["id"] in ("asko", "rema-distribusjon"):
                    continue  # åpen: Bunnpris har vekslet mellom ASKO og Rema (Menon 2018)
                else:
                    tilgang.append({"fra": g["id"], "til": k["id"], "verdi": 0, "type": "eierbinding",
                                    "kilde": silo_kilde})

        mrad = markedsrad(aar, alle)
        ledd_kjede = {
            "id": "kjede",
            **to(navn=("Kjedegruppe (detalj)", "Chain group (retail)"),
                 marked=("Dagligvarehandel i butikk, Norge, kjedegruppenivå",
                         "Grocery retail in shops, Norway, chain-group level")),
            "aktorer": kjeder_akt, "malegrunnlag": "omsetning", "dekningsgrad": dekning(kjeder_akt),
            "restantakelse": "atomistisk", "konkurranseform": "logit",
            "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
            "utenforandel": {"min": 0.02, "max": 0.30, "sentral": 0.10},
            "kilde": kilde(("Se kilde per aktør", "See the source for each firm"), None, aar),
        }
        if mrad:
            ledd_kjede["markedsstorrelseMnok"] = tall(mrad["verdi"])
            ledd_kjede["kilde"] = rad_kilde(mrad, ("markedsstørrelse; andelene har egen kilde per aktør",
                                                   "market size; the shares have their own source for each firm"),
                                            en=ANDELSANSLAG_EN)
        lev_ledd, lev_par, lev_info = leverandorledd(aar, lev_andeler, marked_mnok, [g["id"] for g in gross])
        kjede = {
            "id": ID,
            **to(navn=(NAVN, NAVN_EN),
                 beskrivelse=("Norsk dagligvarehandel på kjedegruppenivå med grossistleddet bundet i siloer. "
                              "Leverandørleddet er anslått fra regnskapene; grossistleddet er avledet.",
                              "Norwegian grocery retail at chain-group level with the wholesale stage tied in silos. "
                              "The supplier stage is estimated from the accounts; the wholesale stage is derived.")),
            "aar": aar,
            "ledd": [lev_ledd,
                {"id": "grossist", **to(navn=("Grossist", "Wholesaler"),
                                        marked=("Grossistleddet for dagligvarer til butikk, Norge",
                                                "The wholesale stage for groceries to shops, Norway")),
                 "aktorer": gross, "malegrunnlag": "omsetning", "dekningsgrad": dekning(gross),
                 "restantakelse": "atomistisk", "konkurranseform": "ukjent",
                 "kilde": kilde(("ANTAKELSE: avledet fra kjedeandelene (silostrukturen), ikke målt",
                                 "ASSUMPTION: derived from the chain shares (the silo structure), not measured"),
                                MENON, aar,
                                ("Grossistens andel = egen kjedegruppes andel (+ Bunnpris for ASKO).",
                                 "The wholesaler’s share = its own chain group’s share (+ Bunnpris for ASKO)."))},
                ledd_kjede,
            ],
            "leddpar": [lev_par, {"t": 1, "tilgang": tilgang}],
            "kilder": [
                kilde(("Melding Coop/ICA 2014, tabell 4 (Nielsen)", "Notification Coop/ICA 2014, table 4 (Nielsen)"),
                      MELDING, 2014),
                kilde(("Nielsen, pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 2–3",
                       "Nielsen, press note “Kjedenes markedsandeler, Dagligvarerapporten 2009” (19 March 2009), "
                       "pp. 2–3"),
                      NIELSEN2009, "2009-03-19",
                      ("Andeler 2005–2008 og totalomsetning. Ingen lisens oppgitt; Nielsen ber om kildeangivelse.",
                       "Shares 2005–2008 and total revenue. No licence stated; Nielsen asks for attribution.")),
                kilde(("NIQ/Nielsen, Dagligvarefasiten 2015–2022", "NIQ/Nielsen, Dagligvarefasiten 2015–2022"),
                      "https://www.dagligvarehandelen.no/files/2024/12/17/Dagligvarefasiten%202022.pdf"),
                kilde(("Konkurransetilsynet, Dagligvarerapport 2025",
                       "Konkurransetilsynet (Norwegian Competition Authority), Dagligvarerapport 2025"), KT2025,
                      "2026-04"),
                kilde(("Menon for Virke (2018), vedlegg om dagligvaremarkedet",
                       "Menon for Virke (2018), annex on the grocery market"), MENON, 2018),
            ],
            **antakelser([
                ("Andelene er omsetningsandeler på kjedegruppenivå, ikke volum.",
                 "The shares are revenue shares at chain-group level, not volume."),
                ("Serievalg: 2004 og 2009–2013 fra Nielsen-tabellen i Coop/ICA-meldingen; 2005–2008 fra Nielsens "
                 "pressenotat om Dagligvarerapporten 2009 (samme kilde, Nielsen Dagligvareregister; kontrollert mot "
                 "figur 3.6 i NOU 2011:4, avvik høyst 0,2 prosentpoeng); 2014–2021 fra NIQ/Nielsen "
                 "Dagligvarefasiten (tradisjonell dagligvare); 2022–2025 fra Konkurransetilsynets egne tall (fysisk "
                 "butikksalg i de fire kjedene). For 2022–2023 avviker NIQ og tilsynet med høyst 0,2 prosentpoeng. "
                 "Seriene har ulik definisjon, så små sprang ved 2014 og 2022 kan være definisjonsbrudd.",
                 "Choice of series: 2004 and 2009–2013 from the Nielsen table in the Coop/ICA notification; 2005–2008 "
                 "from Nielsen’s press note on Dagligvarerapporten 2009 (same source, Nielsen Dagligvareregister; "
                 "checked against figure 3.6 in NOU 2011:4, deviation at most 0.2 percentage points); 2014–2021 from "
                 "NIQ/Nielsen Dagligvarefasiten (traditional groceries); 2022–2025 from the own figures of "
                 "Konkurransetilsynet (Norwegian Competition Authority) (physical store sales in the four chains). For "
                 "2022–2023 NIQ and the authority differ by at most 0.2 percentage points. The series have different "
                 "definitions, so small jumps at 2014 and 2022 may be breaks in definition."),
                ("«Øvrige» er ikke tatt inn som aktør; resten er dekningsgrad under 1 med atomistisk rest. Fra 2020 "
                 "dekker kildene bare de fire kjedegruppene.",
                 "“Øvrige” (others) is not included as a firm; the rest is coverage below 1 with an atomistic "
                 "residual. From 2020 the sources cover only the four chain groups."),
                ("ANTAKELSE: grossistleddet er avledet, ikke målt: hver kjedegruppe eier sin grossist (ASKO, "
                 "Coop Norge Handel, "
                 "Rema Distribusjon, ICA Norge), og grossistens andel settes lik egen kjedes andel. Bunnpris har "
                 "innkjøpsavtale med ASKO (Dagligvarerapport 2025, s. 15) og legges til ASKO alle år, som i "
                 "Coop/ICA-casen.",
                 "ASSUMPTION: the wholesale stage is derived, not measured: each chain group owns its wholesaler "
                 "(ASKO, Coop Norge Handel, Rema Distribusjon, ICA Norge), and the wholesaler’s share is set equal to "
                 "its own chain’s share. Bunnpris has a purchasing agreement with ASKO (Dagligvarerapport 2025, p. 15) "
                 "and is added to ASKO in all years, as in the Coop/ICA case."),
                ("Tilgang: grossist → annen kjedegruppe er stengt (eierbinding). Bunnpris kan kjøpe fra ASKO og "
                 "Rema Distribusjon (åpne lenker, fordi Bunnpris har vekslet mellom dem), ikke fra Coop (leverer "
                 "bare til egne butikker) eller ICA (antakelse).",
                 "Access: wholesaler → another chain group is closed (ownership tie). Bunnpris can buy from ASKO and "
                 "Rema Distribusjon (open links, because Bunnpris has switched between them), not from Coop (supplies "
                 "only its own shops) or ICA (an assumption)."),
                ("Konkurranseform: kjedeleddet logit med kjedevalgselastisitet ε 2–4 (sentralt 2,5) og "
                 "utenforandel S₀ 2–30 % (sentralt 10 %) som i Coop/ICA-casen (docs/caser/Coop-ICA_K-analyse.md, "
                 "tabell kap. 3 og kap. 11). Feltet parameter inneholder ε, ikke α. Grossistleddet ukjent.",
                 "Form of competition: the chain stage is logit with a chain-choice elasticity ε 2–4 (central 2.5) "
                 "and outside share S₀ 2–30% (central 10%) as in the Coop/ICA case (docs/caser/Coop-ICA_K-analyse.md, "
                 "table ch. 3 and ch. 11). The field parameter holds ε, not α. The wholesale stage is unknown."),
            ]
              + leverandor_antakelser(lev_info)
              + ([("ICA Norge er med på kjedeleddet i 2015 med restandelen før overtakelsen.",
                   "ICA Norge is included at the chain stage in 2015 with its residual share before the takeover.")]
                 if aar == 2015 else [])
              + ([("Bunnpris er regnet inn i NorgesGruppen dette året: Nielsen oppga Bunnpris særskilt først fra "
                   "2007 (konseptkjedene), og paraplytallene hadde Bunnpris i NorgesGruppen til og med 2009. "
                   "Grossistleddet påvirkes ikke, fordi Bunnpris uansett kjøper gjennom ASKO.",
                   "Bunnpris is included in NorgesGruppen this year: Nielsen gave Bunnpris separately only from 2007 "
                   "(the concept chains), and the umbrella figures had Bunnpris in NorgesGruppen up to and including "
                   "2009. The wholesale stage is not affected, because Bunnpris buys through ASKO in any case.")]
                 if aar <= 2006 else [])
              + ([("Bunnpris er trukket ut av NorgesGruppens paraplyandel med Nielsens tall for konseptkjeden "
                   "(3,3 % i 2007, 3,6 % i 2008).",
                   "Bunnpris is taken out of NorgesGruppen’s umbrella share using Nielsen’s figures for the concept "
                   "chain (3.3% in 2007, 3.6% in 2008).")] if aar in (2007, 2008) else [])),
        }
        kjeder.append(kjede)
        print(f"  dagligvare {aar}: {len(gross)} grossister, {len(kjeder_akt)} kjeder, "
              f"dekning {ledd_kjede['dekningsgrad']:.3f}", flush=True)

    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": "Norsk dagligvare 2004–2025 på kjedegruppenivå, med siloer der hver kjede eier sin "
                       "grossist, og et anslått leverandørledd fra leverandørenes regnskap. Tester strukturnivået "
                       "mot ICA/NorgesGruppen 2013 og Coop/ICA 2015.",
        "hendelser": [
            {"aar": 2013, **to(tekst=("Konkurransetilsynet stanser ICA/NorgesGruppens samarbeid om innkjøp og "
                                      "distribusjon (V2013-6, 19. april 2013).",
                                      "Konkurransetilsynet (Norwegian Competition Authority) stops the cooperation "
                                      "between ICA and NorgesGruppen on purchasing and distribution (V2013-6, "
                                      "19 April 2013).")),
             "kilde": kilde(("Coop/ICA-casen, kap. 2, med kilder K7–K9",
                             "The Coop/ICA case, ch. 2, with sources K7–K9"), None, "2013-04-19",
                            ("docs/caser/Coop-ICA_K-analyse.md", "docs/caser/Coop-ICA_K-analyse.md"))},
            {"aar": 2015, **to(tekst=("Coop kjøper ICA Norge; godkjent med salg av 93 butikker (V2015-24).",
                                      "Coop buys ICA Norge; cleared with the sale of 93 shops (V2015-24).")),
             "kilde": kilde(("Konkurransetilsynet, vedtak V2015-24",
                             "Konkurransetilsynet (Norwegian Competition Authority), decision V2015-24"), V2015_24,
                            2015)},
        ],
    }
    return katalog, kjeder
