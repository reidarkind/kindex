"""Mobilkjeden 2015–2025: nett → tjenesteleverandør → kunde (issue #25, #10).

Tjenesteleverandørleddet og kundeleddet regnes fra Nkoms datasett Ekomstat_Mobiltjenester.csv
(lastes ned til data/raw/nkom/). Nettleddet tas fra Nkoms markedsanalyser for marked 15
(andeler av abonnement per nett, i data/andelsanslag.csv) for 2015–2022; for 2023–2025 er det
regnet fra tilbyderdataene og vertsnettet per tilbyder og år (VERTSNETT).

Vertsnettet per tilbyder og år (VERTSNETT) er kartlagt fra Nkoms M15-analyser (2016, 2020, 2024),
Konkurransetilsynets vedtak og pressemeldinger. Det gir strømmer nett → tjenesteleverandør
(abonnement), og Nkom-fila gir strømmer tjenesteleverandør → kundesegment.
"""

from __future__ import annotations

import csv
import urllib.request
from collections import defaultdict

from felles import RAW, antakelser, dekning, kilde, les_andelsanslag, rad_kilde, rund, slug, tall, to

ID = "mobil"
AAR = list(range(2015, 2026))

NKOM_URL = ("https://nkom.no/statistikk/nedlasting-av-datasett/_/attachment/download/523578f6-0ba3-49e5-bee6-"
            "64dc29a42b4d:f8cb2e516c3911c79b8a57f389b1f35ac1c76e96/Ekomstat_Mobiltjenester.csv")
NKOM_SIDE = "https://nkom.no/statistikk/nedlasting-av-datasett"
M15_2024 = ("https://www.nkom.no/aktuelt/slik-sikres-konkurranse-i-mobilmarkedet/_/attachment/download/dfd46e00-"
            "9c19-4aa3-ab38-b5898e566200:44b19503caf01d7b9cf88a1012a4f7bfa2fc0538/Vedlegg%201%20Analyse%20av%20"
            "markedet%20for%20tilgang%20til%20og%20samtaleoriginering%20i%20mobilnett%20-%20Offentlig.pdf")
M15_2020 = ("https://www.nkom.no/ekom-markedet/markeder/marked-15-tilgang-til-mobilnett/_/attachment/download/"
            "56bc8b75-1d9f-420f-ad34-871049b7bdcd:c7b07e7682c6445aaa14e2ddf2d3c01571692d22/M15%20Vedlegg%201%20"
            "Markedsanalyse.pdf")
V2015_1 = "https://konkurransetilsynet.no/wp-content/uploads/2018/08/2014-0289-355-vedtak-v2015-1-offentlig-versjon.pdf"
A2017_1 = ("https://konkurransetilsynet.no/wp-content/uploads/2018/08/a2017-1-telia-company-ab-phonero-as-"
           "konkurranseloven-20-jf.-16-underretning-om-henleggelse-av-saken.pdf")
# Telia kjøpte Phonero (klarert 7. april 2017). Før det var Phonero MVNO på Telenors nett (A2017-1, avsnitt 7);
# kundene ble flyttet til Telias nett i første halvår 2018 (Nkom M15-analyse 2020, avsn. 505).
PHONERO_TIL_TELIA = 2018
LYSE_ICE = ("https://konkurransetilsynet.no/wp-content/uploads/2022/02/2022_0108-3-OFF-Lyse-AS-ICE-Group-Scandinavia-"
            "Holdings-AS-Phonepartner-Norge-Holding-AS-og-ICE-Retail-Holding-AS.pdf")

# Tilbydere i Nkom-fila som hører til et nettkonsern. Navnene i fila er dagens; historikk er lagt under dem.
EGET_NETT = {"telenor norge": "telenor", "telia norge": "telia", "ice norge": "ice", "lyse tele": "ice"}
NETT_NAVN = {"telenor": "Telenor-nett", "telia": "Telia-nett", "ice": "Ice-nett"}
NETT_NAVN_EN = {"Telenor-nett": "Telenor network", "Telia-nett": "Telia network", "Ice-nett": "Ice network"}

# Engelsk utgave av tekstene i mobilradene i data/andelsanslag.csv (dokument, opprinnelig_kilde, merknad).
ANDELSANSLAG_EN = {
    "Melding Lyse/ICE 2022": "Notification Lyse/ICE 2022",
    "Melding Lyse/ICE 2022, pkt. 5.2.3": "Notification Lyse/ICE 2022, section 5.2.3",
    "Nkom M15 Vedlegg 1 markedsanalyse 1. juli 2016":
        "Nkom (Norwegian Communications Authority) M15 Vedlegg 1 market analysis 1 July 2016",
    "Nkom M15 Vedlegg 1 markedsanalyse 26.03.2020 (sak 1804194)":
        "Nkom (Norwegian Communications Authority) M15 Vedlegg 1 market analysis 26 March 2020 (case 1804194)",
    "Nkom M15 Vedlegg 1 markedsanalyse 9. april 2024 (sak 2300455)":
        "Nkom (Norwegian Communications Authority) M15 Vedlegg 1 market analysis 9 April 2024 (case 2300455)",
    "Vedtak V2015-1 TeliaSonera/Tele2, fotnote 34": "Decision V2015-1 TeliaSonera/Tele2, footnote 34",
    "Vedtak V2015-1, fotnote 39": "Decision V2015-1, footnote 39",
    "Konkurransetilsynet": "Konkurransetilsynet (Norwegian Competition Authority)",
    "Nkom ekomstatistikk": "Nkom electronic communications statistics",
    "Tabell 12": "Table 12",
    "Tabell 8; inkl. tilgangskjøpere": "Table 8; incl. access buyers",
    "Tabell 8; netteier inkl. egne kunder + tilgangskjøpere (MVNO/tjenesteleverandører); Ice uten nasjonal "
    "gjesting-korreksjon": "Table 8; network owner incl. own customers + access buyers (MVNOs/service providers); Ice "
                           "without correction for national roaming",
    "avrundet": "rounded",
    "resten: tjenesteleverandører": "the rest: service providers",
}
KONSERN = {"telenor": "Telenor", "telia": "Telia"}
M15_2016 = ("https://nkom.no/ekom-markedet/markeder/marked-15-tilgang-til-mobilnett/_/attachment/download/7222b6dd-"
            "8e5d-4c4c-8069-071d12cb3025:fa60df9f9d37595d03ae1762628a6b089fb2e7e9/Vedlegg%201%20Markedsanalyse.pdf")
NKOM_2023 = ("https://nkom.no/ekom-markedet/markeder/marked-15-tilgang-til-mobilnett/_/attachment/download/0e01828f-"
             "c638-43ec-9b10-5688f4766df0:8b5d1c456ea2cfc4c36a0181055cbf2c5e872f6b/Rapport%20-%20B%C3%A6rekraftig%20"
             "konkurranse%20i%20det%20norske%20mobilmarkedet_290623.pdf")
ICE_GJESTING = "https://kommunikasjon.ntb.no/pressemelding/18260628/ice-bytter-leverandor-av-nasjonal-gjesting"
TEK_CHILI = "https://www.tek.no/nyheter/nyhet/i/naOam5/er-du-chili-kunde-snart-blir-du-overfoert-til-telias-nett"
TEK_VIPPS = "https://www.tek.no/nyheter/nyhet/i/dlOAzO/vipps-lanserer-mobilabonnement"
ICE_GJESTING_TELENOR = 2025   # nasjonal gjesting flyttet fra Telia til Telenor fra 1.1.2025

# Vertsnett per tjenesteleverandør og år: (fra år, til år, nett, kilde). År merket «utledet» i kilden er
# ikke nevnt i noen kilde, men har samme nett i kildene før og etter. Tilbydere som mangler, har ukjent nett.
_M15 = "Nkom M15-analyse"
VERTSNETT: dict[str, list[tuple[int, int, str, str]]] = {
    "chili mobil": [(2015, 2016, "telenor", f"{_M15} 2016 avsn. 362, fotnote 72"),
                    (2017, 2025, "telia", f"Tek.no 1.3.2017 (flyttet etter påske 2017); {_M15} 2020 tabell 4, "
                                          "2024 tabell 3")],
    "fjordkraft mobil": [(2015, 2022, "telenor", f"{_M15} 2016 fotnote 72 (forgjengerne); 2020 tabell 4"),
                         (2023, 2025, "telia", f"{_M15} 2024 avsn. 307–309, fotnote 77 (flyttet 2. kv. 2023)")],
    "lycamobile norway ltd": [(2015, 2023, "telia", f"{_M15} 2016 avsn. 188; 2020 avsn. 557"),
                              (2024, 2025, "telenor", f"{_M15} 2024 avsn. 179, tabell 3, fotnote 77 "
                                                      "(MVNO-avtale med Telenor nov. 2023)")],
    "unifon": [(2015, 2025, "telenor", f"{_M15} 2016 fotnote 72; 2020 tabell 4, fotnote 87; 2024 tabell 3")],
    "xplora mobile": [(2015, 2025, "telenor", f"{_M15} 2016 avsn. 362; 2020 tabell 4; 2024 fotnote 39")],
    "happybytes": [(2018, 2025, "telenor", f"{_M15} 2020 fotnote 87, tabell 4; 2024 fotnote 36–37")],
    "saga mobil": [(2017, 2025, "telenor", f"{_M15} 2020 fotnote 87, tabell 4; 2024 fotnote 39 (2017 utledet)")],
    "primafon": [(2015, 2025, "telenor", f"{_M15} 2016 fotnote 72; 2020 fotnote 87; 2024 fotnote 39")],
    "plussmobil": [(2022, 2025, "telenor", f"{_M15} 2024 avsn. 308, fotnote 39 og 77")],
    "smb mobil": [(2022, 2025, "telenor", f"{_M15} 2024 tabell 3, fotnote 40")],
    "intility": [(2023, 2025, "telenor", f"{_M15} 2024 tabell 3")],
    "atea": [(2017, 2021, "telenor", f"{_M15} 2020 fotnote 54 og 87, tabell 4 (via eRate; 2017, 2020–2021 utledet)")],
    "gudbrandsdal energi": [(2018, 2022, "telenor", f"{_M15} 2020 fotnote 54 og 87 (via eRate)")],
    "vipps mobil": [(2020, 2022, "telenor", "Tek.no 20.10.2020 («Vipps har Telenor-dekning»); "
                                            f"{_M15} 2024 avsn. 308")],
    "norgesenergi": [(2021, 2022, "telenor", "Nkom, Bærekraftig konkurranse i det norske mobilmarkedet (2023), s. 10")],
    "release mobile": [(2019, 2022, "telenor", "Svak kilde: brukeromtaler på Bytt.no; kundene flyttet til Ice og "
                                               f"SMB Mobil april 2023 ({_M15} 2024 avsn. 308)")],
    "komplett mobil": [(2016, 2018, "telenor", f"{_M15} 2016 avsn. 362; 2020 fotnote 87")],
    "hello": [(2015, 2016, "telenor", f"{_M15} 2016 fotnote 72")],
    "xito": [(2015, 2015, "telenor", f"{_M15} 2016 avsn. 362")],
    "nextgentel": [(2015, 2019, "telia", f"{_M15} 2016 fotnote 72; 2020 fotnote 87")],
    "lyse marked": [(2015, 2016, "telia", f"{_M15} 2016 avsn. 360, fotnote 72 (2016 utledet)")],
    "nte telekom": [(2015, 2017, "telia", f"{_M15} 2016 fotnote 72 (2016–2017 utledet)")],
    "klepp energi": [(2015, 2017, "telia", f"{_M15} 2016 fotnote 72 (2016–2017 utledet)")],
    "notodden energi": [(2015, 2016, "telia", f"{_M15} 2016 fotnote 72 (2016 utledet)")],
}


def vertsnett(tilbyder: str, aar: int) -> tuple[str, str] | None:
    """(nett, kilde) for en tjenesteleverandør i året, eller None når nettet er ukjent."""
    for fra, til, nett, k in VERTSNETT.get(tilbyder, []):
        if fra <= aar <= til:
            return nett, k
    return None


def ice_konsern(aar: int) -> str:
    return "Lyse" if aar >= 2022 else "ICE Group"


def last_nkom() -> list[dict]:
    mal = RAW / "nkom" / "Ekomstat_Mobiltjenester.csv"
    if not mal.exists():
        mal.parent.mkdir(parents=True, exist_ok=True)
        print(f"  laster ned {NKOM_URL}", flush=True)
        urllib.request.urlretrieve(NKOM_URL, mal)
    with open(mal, encoding="utf-8-sig") as f:
        return [r for r in csv.DictReader(f)
                if r["Delkategori"] == "Mobiltelefoni" and r["Hovedgruppe"] == "Abonnement"
                and r["Nivå1"] in ("Fakturert", "Kontantkort") and r["Rapport"].endswith("Helår")]


def bygg() -> tuple[dict, list[dict]]:
    rader = last_nkom()
    abon = defaultdict(lambda: defaultdict(float))         # år → tilbyder → abonnement
    segment = defaultdict(lambda: defaultdict(float))      # år → segment → abonnement
    tl_seg = defaultdict(lambda: defaultdict(float))       # år → (tilbyder, segment) → abonnement
    for r in rader:
        aar = int(r["Rapport"][:4])
        v = float(r["svar"] or 0)
        abon[aar][r["Tilbyder"]] += v
        segment[aar][r["Markedssegment"]] += v
        tl_seg[aar][(r["Tilbyder"], r["Markedssegment"])] += v

    nett_csv = defaultdict(dict)
    for r in les_andelsanslag():
        if r["kjede"] == "mobil" and r["marked"] == "mobil grossist (nett)" and r["enhet"] == "% abonnement" \
                and r["aar"].isdigit():
            nett_csv[int(r["aar"])][r["aktoer"]] = r

    kjeder = []
    for aar in AAR:
        tot = sum(abon[aar].values())
        nkom_k = kilde(("Nkom, Ekomstat_Mobiltjenester.csv (datasett helår 2025, publisert 18.06.2026)",
                        "Nkom (Norwegian Communications Authority), Ekomstat_Mobiltjenester.csv (full-year dataset "
                        "2025, published 18 June 2026)"), NKOM_URL, aar,
                       ("Mobiltelefoni, abonnement fakturert + kontantkort, privat + bedrift, helår. Andel av summen "
                        "over alle tilbydere i fila.",
                        "Mobile telephony, subscriptions billed + prepaid, private + business, full year. Share of the "
                        "total across all providers in the file."))

        # --- ledd 2: tjenesteleverandør
        tl = defaultdict(float)
        tl_navn = {}
        for t, v in abon[aar].items():
            if v <= 0:
                continue
            aid = EGET_NETT.get(t, slug(t))
            tl[aid] += v
            tl_navn[aid] = {"telenor": "Telenor (inkl. Talkmore)", "telia": "Telia (inkl. OneCall, MyCall, Phonero)",
                            "ice": "Ice"}.get(aid, t.title())
        tl_aktorer = []
        for aid, v in sorted(tl.items(), key=lambda x: -x[1]):
            a = {"id": aid, "navn": tl_navn[aid], "andel": rund(v / tot)}
            if "(inkl. " in tl_navn[aid]:
                a["navnEn"] = tl_navn[aid].replace("(inkl. ", "(incl. ")
            if aid in KONSERN:
                a["konsern"] = KONSERN[aid]
            if aid == "ice":
                a["konsern"] = ice_konsern(aar)
            tl_aktorer.append(a)

        # --- ledd 1: nett
        nett_aktorer = []
        if aar in nett_csv:
            for navn_csv, r in sorted(nett_csv[aar].items(), key=lambda x: -tall(x[1]["verdi"])):
                nid = {"Telenor-nett": "telenor", "Telia-nett": "telia", "Ice-nett": "ice"}[navn_csv]
                nett_aktorer.append({"id": nid, **to(navn=(navn_csv, NETT_NAVN_EN[navn_csv])),
                                     "andel": rund(tall(r["verdi"]) / 100),
                                     "kilde": rad_kilde(r, en=ANDELSANSLAG_EN)})
            nett_merknad = ("Nettandeler fra Nkoms markedsanalyse (M15), andel av abonnement inkl. tilgangskjøpere.",
                            "Network shares from Nkom’s market analysis (M15), share of subscriptions incl. access "
                            "buyers.")
        else:
            nv = defaultdict(float)
            for t, v in abon[aar].items():
                vn = vertsnett(t, aar)
                n = EGET_NETT.get(t) or (vn[0] if vn else None)
                if n:
                    nv[n] += v
            sum_kjent = sum(nv.values())
            for nid, v in sorted(nv.items(), key=lambda x: -x[1]):
                nett_aktorer.append({"id": nid, **to(navn=(NETT_NAVN[nid], NETT_NAVN_EN[NETT_NAVN[nid]])),
                                     "andel": rund(v / tot), "kilde": kilde(
                    ("Beregnet fra Nkom Ekomstat_Mobiltjenester.csv og vertsnettet per tilbyder og år",
                     "Calculated from Nkom (Norwegian Communications Authority) Ekomstat_Mobiltjenester.csv and the "
                     "host network per provider and year"), M15_2024, aar,
                    ("Anslag: tilbydernes abonnement summert per vertsnett (Nkoms M15-analyse 9. april 2024 og "
                     "kildene i antakelsene). Lycamobile på Telia til og med 2023, Telenor fra 2024; Fjordkraft på "
                     "Telia fra 2023. Tilbydere uten kjent vertsnett er uobservert rest.",
                     "Estimate: the providers’ subscriptions summed per host network (Nkom’s M15 analysis of 9 April "
                     "2024 and the sources in the assumptions). Lycamobile on Telia up to and including 2023, Telenor "
                     "from 2024; Fjordkraft on Telia from 2023. Providers without a known host network are the "
                     "unobserved residual."))})
            nett_merknad = (f"Beregnet; {sum_kjent / tot:.1%} av abonnementene har kjent vertsnett.",
                            f"Calculated; {sum_kjent / tot:.1%} of the subscriptions have a known host network.")
        for a in nett_aktorer:
            a["konsern"] = KONSERN.get(a["id"]) or ice_konsern(aar)

        # --- ledd 3: kunde
        seg_tot = sum(segment[aar].values())
        kunde_aktorer = [
            {"id": slug(s), "navn": {"Privat": "Privatkunder", "Bedrift": "Bedriftskunder"}.get(s, s),
             **({"navnEn": {"Privat": "Private customers", "Bedrift": "Business customers"}[s]}
                if s in ("Privat", "Bedrift") else {}),
             "andel": rund(v / seg_tot)}
            for s, v in sorted(segment[aar].items(), key=lambda x: -x[1]) if v > 0
        ]

        # --- tilgang
        tilgang = []
        nett_ids = [a["id"] for a in nett_aktorer]  # liste, ikke mengde: fast rekkefølge i fila
        for eier in ("telenor", "telia", "ice"):
            if eier not in tl or eier not in nett_ids:
                continue
            for n in nett_ids:
                if n == eier:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "eierbinding", "kilde": kilde(
                        ("Nkom M15-analyse 9. april 2024: nettoperatørenes egne merkevarer bruker eget nett",
                         "Nkom (Norwegian Communications Authority) M15 analysis 9 April 2024: the network operators’ "
                         "own brands use their own network"), M15_2024)})
                elif eier == "telia" and n == "telenor" and aar <= PHONERO_TIL_TELIA - 1:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "annet", "kilde": kilde(
                        ("Konkurransetilsynet, A2017-1 Telia Company/Phonero (7. april 2017), avsnitt 7 og 18",
                         "Konkurransetilsynet (Norwegian Competition Authority), A2017-1 Telia Company/Phonero "
                         "(7 April 2017), paras. 7 and 18"),
                        A2017_1, aar,
                        ("Nkom-fila fører Phonero under Telia også før oppkjøpet i 2017. Phonero var MVNO og "
                         "tjenesteleverandør på Telenors nett fram til oppkjøpet, så Telia-aggregatet kjøpte "
                         "tilgang i Telenor-nettet. Kundene ble flyttet til Telias nett i første halvår 2018 (Nkom "
                         "M15-analyse 2020, avsn. 505). Lenken er derfor åpen til og med 2017.",
                         "The Nkom file lists Phonero under Telia also before the acquisition in 2017. Phonero was an "
                         "MVNO and service provider on Telenor’s network until the acquisition, so the Telia aggregate "
                         "bought access in the Telenor network. The customers were moved to Telia’s network in the "
                         "first half of 2018 (Nkom M15 analysis 2020, para. 505). The link is therefore open up to "
                         "and including 2017."))})
                elif eier == "ice" and n == "telia" and aar < ICE_GJESTING_TELENOR:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "annet", "kilde": kilde(
                        ("Nkom M15-analyser 2020 og 2024; melding Lyse/ICE 2022",
                         "Nkom (Norwegian Communications Authority) M15 analyses 2020 and 2024; notification "
                         "Lyse/ICE 2022"), M15_2024, aar,
                        ("Nasjonal gjesting: Ice bruker Telias nett der Ice ikke har dekning. Andelen av Ice-"
                         "trafikken i eget nett økte fra 41 % (1. kv. 2018) til om lag 90 % (2021–2022).",
                         "National roaming: Ice uses Telia’s network where Ice has no coverage. The share of Ice "
                         "traffic on its own network rose from 41% (Q1 2018) to about 90% (2021–2022)."))})
                elif eier == "ice" and n == "telenor" and aar >= ICE_GJESTING_TELENOR:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "annet", "kilde": kilde(
                        ("Ice/Lyse, pressemelding «Ice bytter leverandør av nasjonal gjesting» (1. oktober 2024)",
                         "Ice/Lyse, press release “Ice bytter leverandør av nasjonal gjesting” (1 October 2024)"),
                        ICE_GJESTING, aar,
                        ("Nasjonal gjesting i Telenors nett fra 1. januar 2025 (avtale over tre år); overgangen fra "
                         "Telia var ferdig høsten 2025.",
                         "National roaming in Telenor’s network from 1 January 2025 (three-year agreement); the "
                         "transition from Telia was completed in autumn 2025."))})
                else:
                    tilgang.append({"fra": n, "til": eier, "verdi": 0, "type": "eierbinding", "kilde": kilde(
                        ("Nkom M15-analyse 9. april 2024",
                         "Nkom (Norwegian Communications Authority) M15 analysis 9 April 2024"), M15_2024, None,
                        ("Antakelse: en nettoperatørs egne merkevarer kjøper ikke tilgang i et konkurrerende nett "
                         "(unntatt Ice' nasjonale gjesting).",
                         "Assumption: a network operator’s own brands do not buy access in a competing network "
                         "(except Ice’s national roaming)."))})

        # --- strømmer: nett → tjenesteleverandør (vertsnett) og tjenesteleverandør → kundesegment
        st_nett = defaultdict(float)
        for t, v in abon[aar].items():
            if v <= 0:
                continue
            aid = EGET_NETT.get(t, slug(t))
            if aar < PHONERO_TIL_TELIA - 1:
                continue  # Phonero (på Telenor-nettet) ligger i Telia-tallene; fordelingen er ukjent
            if aid in ("telenor", "telia", "ice"):
                n = aid if aid in nett_ids else "telia"  # Ice 2015: all trafikk i Telias nett
            else:
                vn = vertsnett(t, aar)
                if not vn:
                    continue
                n = vn[0]
            if n in nett_ids:
                st_nett[(n, aid)] += v
        strom_nett = [{"fra": n, "til": a, "volum": rund(v, 0), "enhet": "abonnement"}
                      for (n, a), v in sorted(st_nett.items())]
        st_kunde = defaultdict(float)
        kunde_ids = {a["id"] for a in kunde_aktorer}
        for (t, seg), v in tl_seg[aar].items():
            aid = EGET_NETT.get(t, slug(t))
            if v > 0 and aid in tl and slug(seg) in kunde_ids:
                st_kunde[(aid, slug(seg))] += v
        strom_kunde = [{"fra": a, "til": k, "volum": rund(v, 0), "enhet": "abonnement"}
                       for (a, k), v in sorted(st_kunde.items())]

        kjede = {
            "id": ID,
            **to(navn=("Mobil: nett → tjenesteleverandør → kunde", "Mobile: network → service provider → customer"),
                 beskrivelse=("Norsk mobiltelefoni målt i abonnement: mobilnett, tjenesteleverandører (inkl. "
                              "nettoperatørenes egne merkevarer) og kundesegment.",
                              "Norwegian mobile telephony measured in subscriptions: mobile networks, service "
                              "providers (incl. the network operators’ own brands) and customer segments.")),
            "aar": aar,
            "ledd": [
                {"id": "nett", **to(navn=("Mobilnett", "Mobile network"),
                                    marked=("Tilgang og originering i mobilnett, Norge (marked 15)",
                                            "Access and call origination in mobile networks, Norway (market 15)")),
                 "aktorer": nett_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(nett_aktorer),
                 "restantakelse": "som_observert", "antallTak": 3, "konkurranseform": "ukjent",
                 "kilde": kilde(("Nkom, markedsanalyser for marked 15",
                                 "Nkom (Norwegian Communications Authority), market analyses for market 15"),
                                M15_2024, aar, nett_merknad)},
                {"id": "tjenesteleverandor", **to(navn=("Tjenesteleverandør", "Service provider"),
                                                  marked=("Mobiltelefoni til sluttbruker, privat og bedrift, Norge",
                                                          "Mobile telephony to end users, private and business, "
                                                          "Norway")),
                 "aktorer": tl_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(tl_aktorer),
                 "konkurranseform": "logit", "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
                 "utenforandel": {"min": 0.01, "max": 0.05, "sentral": 0.02}, "kilde": nkom_k},
                {"id": "kunde", **to(navn=("Kunde", "Customer"),
                                     marked=("Sluttbrukere av mobiltelefoni, Norge",
                                             "End users of mobile telephony, Norway")),
                 "aktorer": kunde_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(kunde_aktorer),
                 "konkurranseform": "ukjent",
                 "kilde": kilde(("Nkom, Ekomstat_Mobiltjenester.csv",
                                 "Nkom (Norwegian Communications Authority), Ekomstat_Mobiltjenester.csv"), NKOM_URL,
                                aar, ("Abonnement fordelt på markedssegment privat og bedrift.",
                                      "Subscriptions split by market segment, private and business."))},
            ],
            "leddpar": [
                {"t": 0, "tilgang": tilgang, **({"strommer": strom_nett,
                 "strommerDekning": rund(sum(x["volum"] for x in strom_nett) / tot, 4)} if strom_nett else {})},
                {"t": 1, "tilgang": [], "strommer": strom_kunde,
                 "strommerDekning": rund(sum(x["volum"] for x in strom_kunde) / tot, 4)},
            ],
            "kilder": [
                kilde(("Nkom, nedlasting av datasett (ekomstatistikken)",
                       "Nkom (Norwegian Communications Authority), download of datasets (electronic communications "
                       "statistics)"), NKOM_SIDE, "2026-06-18"),
                kilde(("Nkom, M15 Vedlegg 1 markedsanalyse 9. april 2024 (sak 2300455)",
                       "Nkom, M15 Vedlegg 1 market analysis 9 April 2024 (case 2300455)"), M15_2024, "2024-04-09"),
                kilde(("Nkom, M15 Vedlegg 1 markedsanalyse 26. mars 2020 (sak 1804194)",
                       "Nkom, M15 Vedlegg 1 market analysis 26 March 2020 (case 1804194)"), M15_2020, "2020-03-26"),
                kilde(("Konkurransetilsynet, melding Lyse/ICE 2022 (offentlig versjon)",
                       "Konkurransetilsynet (Norwegian Competition Authority), notification Lyse/ICE 2022 (public "
                       "version)"), LYSE_ICE, 2022),
                kilde(("Konkurransetilsynet, A2017-1 Telia Company/Phonero (henleggelse)",
                       "Konkurransetilsynet, A2017-1 Telia Company/Phonero (case closed)"), A2017_1, "2017-04-07"),
                kilde(("Nkom, M15 Vedlegg 1 markedsanalyse 2016", "Nkom, M15 Vedlegg 1 market analysis 2016"), M15_2016,
                      2016),
                kilde(("Nkom, Bærekraftig konkurranse i det norske mobilmarkedet (29.6.2023)",
                       "Nkom, Bærekraftig konkurranse i det norske mobilmarkedet (29 June 2023)"), NKOM_2023,
                      "2023-06-29"),
                kilde(("Ice/Lyse, «Ice bytter leverandør av nasjonal gjesting» (pressemelding)",
                       "Ice/Lyse, “Ice bytter leverandør av nasjonal gjesting” (press release)"), ICE_GJESTING,
                      "2024-10-01"),
                kilde(("Tek.no, Chili-kunder overføres til Telias nett",
                       "Tek.no, Chili customers are transferred to Telia’s network"), TEK_CHILI, "2017-03-01"),
                kilde(("Tek.no, Vipps lanserer mobilabonnement (Telenor-dekning)",
                       "Tek.no, Vipps launches mobile subscriptions (Telenor coverage)"), TEK_VIPPS, "2020-10-20"),
            ],
            **antakelser([
                ("Målegrunnlag er abonnement (mobiltelefoni, fakturert + kontantkort), ikke volum. M2M og mobilt "
                 "bredbånd er holdt utenfor.",
                 "The measurement basis is subscriptions (mobile telephony, billed + prepaid), not volume. M2M and "
                 "mobile broadband are excluded."),
                ("Nkom-fila fører historikken under dagens tilbydernavn: Telenor inkluderer Talkmore, Telia inkluderer "
                 "OneCall, MyCall og Phonero (også før oppkjøpet i 2017). Ice heter «ice norge» til 2019 og «lyse tele» "
                 "fra 2020 i fila; begge er samme aktør (Ice).",
                 "The Nkom file records the history under today’s provider names: Telenor includes Talkmore, Telia "
                 "includes OneCall, MyCall and Phonero (also before the acquisition in 2017). Ice is called “ice "
                 "norge” until 2019 and “lyse tele” from 2020 in the file; both are the same firm (Ice)."),
                ("Nettleddet 2015–2022 er Nkoms andeler av abonnement per nett, inkl. tilgangskjøpere (M15-analysene "
                 "2020 og 2024). 2023–2025 er beregnet ved å summere tilbydernes abonnement per vertsnett etter "
                 "Nkoms oversikt fra april 2024; tilbydere uten kjent nett er uobservert rest.",
                 "The network stage 2015–2022 uses Nkom’s (Norwegian Communications Authority) shares of "
                 "subscriptions per network, incl. access buyers (the M15 analyses 2020 and 2024). 2023–2025 is "
                 "calculated by summing the providers’ subscriptions per host network according to Nkom’s overview "
                 "from April 2024; providers without a known network are the unobserved residual."),
                ("Nettleddet og tjenesteleverandørleddet er målt med ulike tellinger (Nkom-analysene og datasettet), "
                 "så summen av tjenesteleverandører per nett stemmer ikke eksakt med nettandelen.",
                 "The network stage and the service provider stage are measured with different counts (the Nkom "
                 "analyses and the dataset), so the sum of service providers per network does not match the network "
                 "share exactly."),
                ("Nkom-fila fører Phonero under Telia også før Telias oppkjøp i 2017, men Phonero var MVNO på "
                 "Telenors nett fram til oppkjøpet (Konkurransetilsynet A2017-1, avsnitt 7), og kundene ble flyttet "
                 "til Telias nett i første halvår 2018 (Nkom M15-analyse 2020, avsn. 505). Til og med 2017 er lenken "
                 "Telenor-nett → Telia derfor åpen. Med Telia bundet til eget nett ville Telia-aggregatet vært større "
                 "enn Telia-nettets andel i M15-analysen (2016: 39,9 mot 38 %), og ingen kobling ville respektert "
                 "andelene. Fra 2018 er Telia bundet til eget nett.",
                 "The Nkom file lists Phonero under Telia also before Telia’s acquisition in 2017, but Phonero was an "
                 "MVNO on Telenor’s network until the acquisition (Konkurransetilsynet (Norwegian Competition "
                 "Authority) A2017-1, para. 7), and the customers were moved to Telia’s network in the first half of "
                 "2018 (Nkom M15 analysis 2020, para. 505). Up to and including 2017 the link Telenor network → "
                 "Telia is therefore open. With Telia tied to its own network, the Telia aggregate would have been "
                 "larger than the Telia network’s share in the M15 analysis (2016: 39.9 against 38%), and no "
                 "coupling would have respected the shares. From 2018 Telia is tied to its own network."),
                ("Vertsnett per tjenesteleverandør og år (issue #10) er kartlagt fra Nkoms M15-analyser 2016, 2020 og "
                 "2024, Konkurransetilsynets vedtak og presseoppslag; kilden per tilbyder står i data/bygg/mobil.py "
                 "(VERTSNETT). Bytter: Chili Mobil Telenor → Telia 2017, Fjordkraft Mobil Telenor → Telia 2023, "
                 "Lycamobile Telia → Telenor 2024. År uten egen kilde (Saga 2017, Atea 2017 og 2020–21, Lyse Marked "
                 "2016, NTE/Klepp/Notodden 2016–17) er utledet fordi nettet er det samme før og etter. Release Mobile "
                 "har bare en svak kilde (brukeromtaler). Bitpro og BT Solutions har ukjent vertsnett.",
                 "The host network per service provider and year (issue #10) is mapped from Nkom’s M15 analyses "
                 "2016, 2020 and 2024, decisions by Konkurransetilsynet and press reports; the source per provider "
                 "is in data/bygg/mobil.py (VERTSNETT). Switches: Chili Mobil Telenor → Telia 2017, Fjordkraft Mobil "
                 "Telenor → Telia 2023, Lycamobile Telia → Telenor 2024. Years without their own source (Saga 2017, "
                 "Atea 2017 and 2020–21, Lyse Marked 2016, NTE/Klepp/Notodden 2016–17) are inferred because the "
                 "network is the same before and after. Release Mobile has only a weak source (user reviews). Bitpro "
                 "and BT Solutions have an unknown host network."),
                ("Strømmer nett → tjenesteleverandør er tilbyderens abonnement lagt på vertsnettet. Nettoperatørenes "
                 "egne merkevarer ligger på eget nett; Ice i 2015 på Telias nett (all Ice-trafikk gikk i Telia-nettet "
                 "til juni 2016). For 2015–2016 er strømmene nett → tjenesteleverandør utelatt: Telia-aggregatet "
                 "rommer Phonero-kundene på Telenor-nettet, og fordelingen er ukjent; uten Telia ville strømmene "
                 "dekket bare om lag halvparten av abonnementene. Strømmer tjenesteleverandør → kunde er abonnement per "
                 "tilbyder og markedssegment i Nkom-fila. Strømmene er tellinger fra Nkom-fila; nettandelene er fra "
                 "M15-analysene, så marginalene avviker noe.",
                 "Flows network → service provider are the provider’s subscriptions placed on its host network. The "
                 "network operators’ own brands are on their own network; Ice in 2015 on Telia’s network (all Ice "
                 "traffic went through the Telia network until June 2016). For 2015–2016 the flows network → service "
                 "provider are left out: the Telia aggregate contains the Phonero customers on the Telenor network, "
                 "and the split is unknown; without Telia the flows would have covered only about half of the "
                 "subscriptions. Flows service provider → customer are subscriptions per provider and market segment "
                 "in the Nkom file. The flows are counts from the Nkom file; the network shares are from the M15 "
                 "analyses, so the marginals differ somewhat."),
                ("Tilgang: nettoperatørenes egne merkevarer er bundet til eget nett (eierbinding, andre nett stengt). "
                 "Ice har nasjonal gjesting i Telia-nettet til og med 2024 og i Telenor-nettet fra 1. januar 2025 "
                 "(åpen lenke, markert; pressemelding fra Ice/Lyse 1. oktober 2024). Lenkene fra nett til uavhengige "
                 "tjenesteleverandører er åpne: de kan bytte vertsnett (f.eks. Fjordkraft Telenor → Telia 2023, "
                 "Lycamobile Telia → Telenor 2023/24).",
                 "Access: the network operators’ own brands are tied to their own network (ownership tie, other "
                 "networks closed). Ice has national roaming in the Telia network up to and including 2024 and in "
                 "the Telenor network from 1 January 2025 (open link, marked; press release from Ice/Lyse 1 October "
                 "2024). The links from networks to independent service providers are open: they can switch host "
                 "network (e.g. Fjordkraft Telenor → Telia 2023, Lycamobile Telia → Telenor 2023/24)."),
                ("Konkurranseform: nettleddet ukjent (grossistsalget er lite og regulert). Tjenesteleverandørleddet "
                 "logit med elastisitet ε 2–4 (sentralt 2,5) som i Coop/ICA-casen, et konvensjonelt spenn uten "
                 "egen forankring for mobil; utenforandel S₀ 1–5 % fordi nesten alle har mobilabonnement. Feltet "
                 "parameter inneholder her ε, ikke α. Kundeleddet ukjent.",
                 "Form of competition: the network stage unknown (wholesale sales are small and regulated). The "
                 "service provider stage logit with elasticity ε 2–4 (central 2.5) as in the Coop/ICA case, a "
                 "conventional range without its own basis for mobile; outside share S₀ 1–5% because almost "
                 "everyone has a mobile subscription. The parameter field here contains ε, not α. The customer stage "
                 "unknown."),
                ("Kundeleddet (privat/bedrift) er en fordeling av abonnementene, ikke et marked med konkurrerende "
                 "aktører.",
                 "The customer stage (private/business) is a split of the subscriptions, not a market with competing "
                 "firms."),
            ]),
        }
        kjeder.append(kjede)
        print(f"  mobil {aar}: nett {len(nett_aktorer)}, tjenesteleverandører {len(tl_aktorer)}, "
              f"kunde {len(kunde_aktorer)}", flush=True)

    katalog = {
        "id": ID,
        "navn": "Mobil: nett → tjenesteleverandør → kunde",
        "beskrivelse": "Norsk mobiltelefoni 2015–2025 fra Nkoms ekomstatistikk og markedsanalyser, med vertsnett "
                       "per tjenesteleverandør og år. Tester horisontale fusjoner og nettoperatørenes vertikale binding.",
        "hendelser": [
            {"aar": 2015, **to(tekst=("TeliaSonera kjøper Tele2 Norge (Network Norway); godkjent med tiltak (V2015-1).",
                                      "TeliaSonera buys Tele2 Norge (Network Norway); cleared with remedies "
                                      "(V2015-1).")),
             "kilde": kilde(("Konkurransetilsynet, vedtak V2015-1",
                             "Konkurransetilsynet (Norwegian Competition Authority), decision V2015-1"), V2015_1, 2015)},
            {"aar": 2022, **to(tekst=("Lyse kjøper Ice.", "Lyse buys Ice.")),
             "kilde": kilde(("Melding Lyse/ICE 2022", "Notification Lyse/ICE 2022"), LYSE_ICE, 2022)},
            {"aar": 2025, **to(tekst=("Ice flytter nasjonal gjesting fra Telias til Telenors nett (fra 1. januar 2025).",
                                      "Ice moves national roaming from Telia’s to Telenor’s network (from 1 January "
                                      "2025).")),
             "kilde": kilde(("Ice/Lyse, pressemelding 1. oktober 2024", "Ice/Lyse, press release 1 October 2024"),
                            ICE_GJESTING, "2024-10-01")},
        ],
    }
    return katalog, kjeder
