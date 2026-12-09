"""Mobilkjeden 2015–2025: nett → tjenesteleverandør → kunde (issue #25).

Tjenesteleverandørleddet og kundeleddet regnes fra Nkoms datasett Ekomstat_Mobiltjenester.csv
(lastes ned til data/raw/nkom/). Nettleddet tas fra Nkoms markedsanalyser for marked 15
(andeler av abonnement per nett, i data/andelsanslag.csv) for 2015–2022; for 2023–2025 er det
regnet fra tilbyderdataene og nettilknytningen Nkom oppgir i analysen fra april 2024.
"""

from __future__ import annotations

import csv
import urllib.request
from collections import defaultdict

from felles import RAW, dekning, kilde, les_andelsanslag, rad_kilde, rund, slug, tall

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
# Telia kjøpte Phonero (klarert 7. april 2017). Før det var Phonero MVNO på Telenors nett (A2017-1, avsnitt 7).
PHONERO_TIL_TELIA = 2017
LYSE_ICE = ("https://konkurransetilsynet.no/wp-content/uploads/2022/02/2022_0108-3-OFF-Lyse-AS-ICE-Group-Scandinavia-"
            "Holdings-AS-Phonepartner-Norge-Holding-AS-og-ICE-Retail-Holding-AS.pdf")

# Tilbydere i Nkom-fila som hører til et nettkonsern. Navnene i fila er dagens; historikk er lagt under dem.
EGET_NETT = {"telenor norge": "telenor", "telia norge": "telia", "ice norge": "ice", "lyse tele": "ice"}
NETT_NAVN = {"telenor": "Telenor-nett", "telia": "Telia-nett", "ice": "Ice-nett"}
KONSERN = {"telenor": "Telenor", "telia": "Telia"}
# Nettilknytning for tjenesteleverandører (MVNO/SP) etter Nkoms M15-analyse 9. april 2024 (tabell 2–3,
# fotnote 77; status 2023H1 og april 2024). Brukes bare til å regne nettandeler 2023–2025.
MVNO_NETT_2024 = {
    "happybytes": "telenor", "plussmobil": "telenor", "primafon": "telenor", "saga mobil": "telenor",
    "xplora mobile": "telenor", "smb mobil": "telenor", "unifon": "telenor", "intility": "telenor",
    "chili mobil": "telia", "fjordkraft mobil": "telia",
}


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
    for r in rader:
        aar = int(r["Rapport"][:4])
        v = float(r["svar"] or 0)
        abon[aar][r["Tilbyder"]] += v
        segment[aar][r["Markedssegment"]] += v

    nett_csv = defaultdict(dict)
    for r in les_andelsanslag():
        if r["kjede"] == "mobil" and r["marked"] == "mobil grossist (nett)" and r["enhet"] == "% abonnement" \
                and r["aar"].isdigit():
            nett_csv[int(r["aar"])][r["aktoer"]] = r

    kjeder = []
    for aar in AAR:
        tot = sum(abon[aar].values())
        nkom_k = kilde("Nkom, Ekomstat_Mobiltjenester.csv (datasett helår 2025, publisert 18.06.2026)", NKOM_URL, aar,
                       "Mobiltelefoni, abonnement fakturert + kontantkort, privat + bedrift, helår. Andel av summen "
                       "over alle tilbydere i fila.")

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
                nett_aktorer.append({"id": nid, "navn": navn_csv, "andel": rund(tall(r["verdi"]) / 100),
                                     "kilde": rad_kilde(r)})
            nett_merknad = "Nettandeler fra Nkoms markedsanalyse (M15), andel av abonnement inkl. tilgangskjøpere."
        else:
            nv = defaultdict(float)
            for t, v in abon[aar].items():
                n = EGET_NETT.get(t) or MVNO_NETT_2024.get(t)
                if t == "lycamobile norway ltd":
                    n = "telia" if aar <= 2023 else "telenor"
                if n:
                    nv[n] += v
            sum_kjent = sum(nv.values())
            for nid, v in sorted(nv.items(), key=lambda x: -x[1]):
                nett_aktorer.append({"id": nid, "navn": NETT_NAVN[nid], "andel": rund(v / tot), "kilde": kilde(
                    "Beregnet fra Nkom Ekomstat_Mobiltjenester.csv og nettilknytningen i Nkoms M15-analyse "
                    "9. april 2024", M15_2024, aar,
                    "Anslag: tilbydernes abonnement summert per vertsnett. Lycamobile på Telia til og med 2023, "
                    "Telenor fra 2024. Tilbydere uten kjent vertsnett er uobservert rest.")})
            nett_merknad = (f"Beregnet; {sum_kjent / tot:.1%} av abonnementene har kjent vertsnett.")
        for a in nett_aktorer:
            a["konsern"] = KONSERN.get(a["id"]) or ice_konsern(aar)

        # --- ledd 3: kunde
        seg_tot = sum(segment[aar].values())
        kunde_aktorer = [
            {"id": slug(s), "navn": {"Privat": "Privatkunder", "Bedrift": "Bedriftskunder"}.get(s, s), "andel": rund(v / seg_tot)}
            for s, v in sorted(segment[aar].items(), key=lambda x: -x[1]) if v > 0
        ]

        # --- tilgang
        tilgang = []
        nett_ids = {a["id"] for a in nett_aktorer}
        for eier in ("telenor", "telia", "ice"):
            if eier not in tl or eier not in nett_ids:
                continue
            for n in nett_ids:
                if n == eier:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "eierbinding", "kilde": kilde(
                        "Nkom M15-analyse 9. april 2024: nettoperatørenes egne merkevarer bruker eget nett", M15_2024)})
                elif eier == "telia" and n == "telenor" and aar <= PHONERO_TIL_TELIA - 1:
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "annet", "kilde": kilde(
                        "Konkurransetilsynet, A2017-1 Telia Company/Phonero (7. april 2017), avsnitt 7 og 18",
                        A2017_1, aar,
                        "Nkom-fila fører Phonero under Telia også før oppkjøpet i 2017. Phonero var MVNO og "
                        "tjenesteleverandør på Telenors nett fram til oppkjøpet, så Telia-aggregatet kjøpte "
                        "tilgang i Telenor-nettet. Lenken er derfor åpen til og med 2016.")})
                elif eier == "ice" and n == "telia":
                    tilgang.append({"fra": n, "til": eier, "verdi": 1, "type": "annet", "kilde": kilde(
                        "Nkom M15-analyser 2020 og 2024; melding Lyse/ICE 2022", M15_2024, aar,
                        "Nasjonal gjesting: Ice bruker Telias nett der Ice ikke har dekning. Andelen av Ice-"
                        "trafikken i eget nett økte fra 41 % (1. kv. 2018) til om lag 90 % (2021–2022).")})
                else:
                    tilgang.append({"fra": n, "til": eier, "verdi": 0, "type": "eierbinding", "kilde": kilde(
                        "Nkom M15-analyse 9. april 2024", M15_2024, None,
                        "Antakelse: en nettoperatørs egne merkevarer kjøper ikke tilgang i et konkurrerende nett "
                        "(unntatt Ice' nasjonale gjesting i Telia-nettet).")})

        kjede = {
            "id": ID,
            "navn": "Mobil: nett → tjenesteleverandør → kunde",
            "beskrivelse": "Norsk mobiltelefoni målt i abonnement: mobilnett, tjenesteleverandører (inkl. "
                           "nettoperatørenes egne merkevarer) og kundesegment.",
            "aar": aar,
            "ledd": [
                {"id": "nett", "navn": "Mobilnett", "marked": "Tilgang og originering i mobilnett, Norge (marked 15)",
                 "aktorer": nett_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(nett_aktorer),
                 "restantakelse": "som_observert", "antallTak": 3, "konkurranseform": "ukjent",
                 "kilde": kilde("Nkom, markedsanalyser for marked 15", M15_2024, aar, nett_merknad)},
                {"id": "tjenesteleverandor", "navn": "Tjenesteleverandør",
                 "marked": "Mobiltelefoni til sluttbruker, privat og bedrift, Norge",
                 "aktorer": tl_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(tl_aktorer),
                 "konkurranseform": "logit", "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
                 "utenforandel": {"min": 0.01, "max": 0.05, "sentral": 0.02}, "kilde": nkom_k},
                {"id": "kunde", "navn": "Kunde", "marked": "Sluttbrukere av mobiltelefoni, Norge",
                 "aktorer": kunde_aktorer, "malegrunnlag": "abonnement", "dekningsgrad": dekning(kunde_aktorer),
                 "konkurranseform": "ukjent",
                 "kilde": kilde("Nkom, Ekomstat_Mobiltjenester.csv", NKOM_URL, aar,
                                "Abonnement fordelt på markedssegment privat og bedrift.")},
            ],
            "leddpar": [{"t": 0, "tilgang": tilgang}, {"t": 1, "tilgang": []}],
            "kilder": [
                kilde("Nkom, nedlasting av datasett (ekomstatistikken)", NKOM_SIDE, "2026-06-18"),
                kilde("Nkom, M15 Vedlegg 1 markedsanalyse 9. april 2024 (sak 2300455)", M15_2024, "2024-04-09"),
                kilde("Nkom, M15 Vedlegg 1 markedsanalyse 26. mars 2020 (sak 1804194)", M15_2020, "2020-03-26"),
                kilde("Konkurransetilsynet, melding Lyse/ICE 2022 (offentlig versjon)", LYSE_ICE, 2022),
                kilde("Konkurransetilsynet, A2017-1 Telia Company/Phonero (henleggelse)", A2017_1, "2017-04-07"),
            ],
            "antakelser": [
                "Målegrunnlag er abonnement (mobiltelefoni, fakturert + kontantkort), ikke volum. M2M og mobilt "
                "bredbånd er holdt utenfor.",
                "Nkom-fila fører historikken under dagens tilbydernavn: Telenor inkluderer Talkmore, Telia inkluderer "
                "OneCall, MyCall og Phonero (også før oppkjøpet i 2017). Ice heter «ice norge» til 2019 og «lyse tele» "
                "fra 2020 i fila; begge er samme aktør (Ice).",
                "Nettleddet 2015–2022 er Nkoms andeler av abonnement per nett, inkl. tilgangskjøpere (M15-analysene "
                "2020 og 2024). 2023–2025 er beregnet ved å summere tilbydernes abonnement per vertsnett etter "
                "Nkoms oversikt fra april 2024; tilbydere uten kjent nett er uobservert rest.",
                "Nettleddet og tjenesteleverandørleddet er målt med ulike tellinger (Nkom-analysene og datasettet), "
                "så summen av tjenesteleverandører per nett stemmer ikke eksakt med nettandelen.",
                "Nkom-fila fører Phonero under Telia også før Telias oppkjøp i 2017, men Phonero var MVNO på "
                "Telenors nett fram til oppkjøpet (Konkurransetilsynet A2017-1, avsnitt 7). Til og med 2016 er "
                "lenken Telenor-nett → Telia derfor åpen. Med Telia bundet til eget nett ville Telia-aggregatet "
                "vært større enn Telia-nettets andel i M15-analysen (2016: 39,9 mot 38 %), og Telenor-nettet "
                "kunne ikke fylles av Telenors merkevarer og de uavhengige (2015: 57,996 mot 58 %; 2016: 56,0 "
                "mot 58 %): ingen kobling ville respektert andelene. Fra 2017 er Telia bundet til eget nett; når "
                "Phonero-kundene ble flyttet, er ikke kjent.",
                "Tilgang: nettoperatørenes egne merkevarer er bundet til eget nett (eierbinding, andre nett stengt). "
                "Ice har nasjonal gjesting i Telia-nettet (åpen lenke, markert). Lenkene fra nett til uavhengige "
                "tjenesteleverandører er åpne: de kan bytte vertsnett (f.eks. Fjordkraft Telenor → Telia 2023, "
                "Lycamobile Telia → Telenor 2023/24). Strømmer er ikke observert.",
                "Konkurranseform: nettleddet ukjent (grossistsalget er lite og regulert). Tjenesteleverandørleddet "
                "logit med elastisitet ε 2–4 (sentralt 2,5) som i Coop/ICA-casen, et konvensjonelt spenn uten "
                "egen forankring for mobil; utenforandel S₀ 1–5 % fordi nesten alle har mobilabonnement. Feltet "
                "parameter inneholder her ε, ikke α. Kundeleddet ukjent.",
                "Kundeleddet (privat/bedrift) er en fordeling av abonnementene, ikke et marked med konkurrerende "
                "aktører.",
            ],
        }
        kjeder.append(kjede)
        print(f"  mobil {aar}: nett {len(nett_aktorer)}, tjenesteleverandører {len(tl_aktorer)}, "
              f"kunde {len(kunde_aktorer)}", flush=True)

    katalog = {
        "id": ID,
        "navn": "Mobil: nett → tjenesteleverandør → kunde",
        "beskrivelse": "Norsk mobiltelefoni 2015–2025 fra Nkoms ekomstatistikk og markedsanalyser. Tester "
                       "horisontale fusjoner og nettoperatørenes vertikale binding.",
        "hendelser": [
            {"aar": 2015, "tekst": "TeliaSonera kjøper Tele2 Norge (Network Norway); godkjent med tiltak (V2015-1).",
             "kilde": kilde("Konkurransetilsynet, vedtak V2015-1", V2015_1, 2015)},
            {"aar": 2022, "tekst": "Lyse kjøper Ice.", "kilde": kilde("Melding Lyse/ICE 2022", LYSE_ICE, 2022)},
        ],
    }
    return katalog, kjeder
