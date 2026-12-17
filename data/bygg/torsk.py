"""Torskekjeden 2002–2025: fartøy(grupper) → kjøper, med observerte strømmer per lenke (issue #22, #7).

Kilde: Fiskeridirektoratets seddeldata (åpne data, NLOD), aggregert av torsk_aggreger.py.
Kjøpernavn fra Enhetsregisteret. Fra 2022 mangler kjøper-ID i det åpne uttrekket; kjøperen er da
avledet fra mottaksstasjonen og Fiskeridirektoratets kjøperregister (se torsk_aggreger.py).
Eksportleddet (kjøper → eksportør) er anslått: åpne data har ikke eksportør (issue #7, se eksportledd()).
"""

from __future__ import annotations

import math
from collections import defaultdict

import numpy as np
import pandas as pd

import torsk_aggreger
from felles import antakelser as tospraklige_antakelser
from felles import (brreg_nace, brreg_navn, dekning as dekningsgrad, en_pst, kilde, navn_i_aar, nb, nb_pst,
                    rund, slug, to)

AAR = list(range(2002, 2026))
FORSTE_AVLEDET = torsk_aggreger.FORSTE_AVLEDET
ID = "torsk"

FDIR_URL = ("https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/"
            "apne-data-fangstdata-seddel-koblet-med-fartoydata")
FDIR_FIL = "https://register.fiskeridir.no/uttrekk/fangstdata_{aar}.csv.zip"
BRREG_URL = "https://data.brreg.no/enhetsregisteret/api/enheter"
KJOPERREG_URL = "https://api.fiskeridir.no/buyer-api/swagger-ui/index.html"
SSB_UH = "https://www.ssb.no/en/utenriksokonomi/utenrikshandel/artikler/import-og-eksport-alle-land-og-varenummer"
MELDING_LEROY = ("https://konkurransetilsynet.no/wp-content/uploads/2016/06/2016_0292-1-OFF-Leroy-Leroy-Seafood-"
                 "Group-ASA-Havfisk-ASA-Norway-Seafoods-Group-AS.pdf")
SJOMAT_NOTAT = "data/sjomat/Sjomat_K-analyse.md"

# Fylker harmonisert til regioninndelingen fra 2020, slik at fartøygruppene er like over hele perioden.
REGION = {
    "Østfold": "Viken", "Akershus": "Viken", "Buskerud": "Viken", "Oslo": "Viken", "Viken": "Viken",
    "Hedmark": "Innlandet", "Oppland": "Innlandet", "Innlandet": "Innlandet",
    "Vestfold": "Vestfold og Telemark", "Telemark": "Vestfold og Telemark",
    "Vestfold og Telemark": "Vestfold og Telemark",
    "Aust-Agder": "Agder", "Vest-Agder": "Agder", "Agder": "Agder",
    "Rogaland": "Rogaland",
    "Hordaland": "Vestland", "Sogn og Fjordane": "Vestland", "Vestland": "Vestland",
    "Møre og Romsdal": "Møre og Romsdal",
    "Sør-Trøndelag": "Trøndelag", "Nord-Trøndelag": "Trøndelag", "Trøndelag": "Trøndelag",
    "Nordland": "Nordland",
    "Troms": "Troms og Finnmark", "Finnmark": "Troms og Finnmark", "Troms og Finnmark": "Troms og Finnmark",
}
LENGDE = {"1": "under 11 m", "2": "11–14,99 m", "3": "15–20,99 m", "4": "21–27,99 m"}
LENGDE_EN = {"1": "under 11 m", "2": "11–14.99 m", "3": "15–20.99 m", "4": "21–27.99 m"}
REDSKAP_EN = {"trål": "trawl", "not": "seine", "konvensjonelle": "conventional gear", "annet": "other gear",
              "ukjent redskap": "unknown gear"}


def en(x: float, des: int = 3) -> str:
    """Tall med desimalpunktum (engelsk), f.eks. en(3.9753) = '3.975'."""
    return f"{x:.{des}f}"


def region_en(reg: str) -> str:
    return "unknown region" if reg == "ukjent region" else reg

FARTOY_TERSKEL = 0.001   # fartøy 28 m+ med minst 0,1 % av årets landinger blir egne aktører
KJOPER_MAKS = 180        # de største kjøperne blir egne aktører; resten slås sammen per region
GADUS = {"GADUS NJORD", "GADUS POSEIDON", "GADUS NEPTUN"}
ALFA = {"type": "alpha", "min": 0.047, "max": 0.127, "sentral": 0.087}  # ±1 SE rundt α̂ = 0,087 per kr/kg (sjømatnotatet kap. 6.1)


def konsern_kjoper(navn: str, aar: int) -> tuple[str, str] | None:
    """Kuratert konsernsammenslåing av kjøpere. Returnerer (id, navn) for konsernaktøren."""
    n = navn.upper()
    if "LERØY" in n or "NORWAY SEAFOODS" in n or "AKER SEAFOODS" in n:
        if aar >= 2016 or "LERØY" in n:
            return "leroy", "Lerøy Seafood Group"
        return "norway-seafoods", "Norway Seafoods / Aker Seafoods (Aker-sfæren)"  # navnEn: se NAVN_EN_KJOPER
    if "NERGÅRD" in n:
        return "nergard", "Nergård"
    return None


NAVN_EN_KJOPER = {"norway-seafoods": "Norway Seafoods / Aker Seafoods (Aker group)"}


def havfisk_konsern(aar: int) -> str | None:
    if aar >= 2016:
        return "Lerøy Seafood Group"
    if aar >= 2014:
        return "Aker-sfæren"
    return None


# Mottakere som er lager eller terminal, ikke kjøpere: volumet regnes som uobservert kjøper (ingen strøm).
# Vesterålen Shipping AS: heleid av Eimskip Norway, næringskode 52.100 Lagring, tar bare imot fryst fisk fra
# utenlandske fartøy ved kjølelagre (docs/forskning/sluttsedler_forhandsregistrering.md på grenen sluttsedler-test).
LAGER_ORGNR = {"879418712"}
EIMSKIP_KILDE = "https://old.eimskip.com/media/3545/2023-06-20-eimskip-norway-as-redegjoerelse-iht-a-penhetsloven.pdf"


def uten_lager(d: pd.DataFrame) -> pd.DataFrame:
    """Gjør lager- og terminalmottakere til uobservert kjøper (tom kjøper-ID, ikke fordelt)."""
    lager = d["Mottaker ID"].isin(LAGER_ORGNR)
    d.loc[lager, "Mottaker ID"] = ""
    if "fordelt" in d:
        d.loc[lager, "fordelt"] = 0
    return d


def lager_antakelse(andel: float) -> tuple[str, str]:
    return (f"Lager og terminaler som står som mottaker, er ikke kjøpere: Vesterålen Shipping AS (heleid av Eimskip "
            f"Norway, kjølelagre for fryst fisk fra utenlandske fartøy) regnes som uobservert kjøper. Det gjelder "
            f"{nb_pst(andel)} av volumet i året. Ellers ville alle disse båtene sett ut til å ha én fast kjøper, som gir "
            f"for høy I og for lav h. Kilde: Eimskip Norway, redegjørelse etter åpenhetsloven 2023 ({EIMSKIP_KILDE}).",
            f"Cold stores and terminals recorded as recipient are not buyers: Vesterålen Shipping AS (wholly owned by "
            f"Eimskip Norway, cold stores for frozen fish from foreign vessels) is treated as an unobserved buyer. This "
            f"concerns {en_pst(andel)} of the volume in the year. Otherwise all these vessels would appear to have one "
            f"fixed buyer, which gives too high I and too low h. Source: Eimskip Norway, statement under the "
            f"Transparency Act 2023 ({EIMSKIP_KILDE}).")


def les(aar: int, d: pd.DataFrame | None = None) -> pd.DataFrame:
    d = (torsk_aggreger.aggreger(aar) if d is None else d).copy()
    d["vekt"] = d["vekt"].astype(float) / 1000.0  # tonn
    d["belop"] = d["belop"].astype(float)
    d["lager"] = d["Mottaker ID"].isin(LAGER_ORGNR).astype(int)
    return uten_lager(d)


def bygg_aar(aar: int, navn: dict[str, dict], rå: pd.DataFrame | None = None,
             eksport: bool = True) -> dict:
    """Bygger kjeden for året. `rå` overstyrer aggregatet (brukes i kontrollen utenfor utvalget)."""
    d = les(aar, rå)
    total = d["vekt"].sum()
    norsk = d["Fartøynasjonalitet gruppe"] == "Norske fartøy"
    lg = d["Lengdegruppe (kode)"]

    # ---------------- ledd 1: fartøy og fartøygrupper
    fart_navn = (d[norsk & (lg == "5")].groupby(["Fartøy ID", "Fartøynavn"]).vekt.sum()
                 .reset_index().sort_values("vekt").drop_duplicates("Fartøy ID", keep="last")
                 .set_index("Fartøy ID")["Fartøynavn"])
    fart_vekt = d[norsk & (lg == "5")].groupby("Fartøy ID").vekt.sum()
    egne = set(fart_vekt[fart_vekt / total >= FARTOY_TERSKEL].index)
    egne |= {f for f, n in fart_navn.items() if n in GADUS}

    def selger(r) -> tuple[str, str, str]:
        if r["Fartøynasjonalitet gruppe"] != "Norske fartøy":
            return "import", "Utenlandske fartøy (import)", "Foreign vessels (imports)"
        kode = r["Lengdegruppe (kode)"]
        if kode in LENGDE and r["Fartøyfylke"] in REGION:
            reg = REGION[r["Fartøyfylke"]]
            return (f"kyst-{slug(reg)}-{kode}", f"Kystfartøy {LENGDE[kode]}, {reg}",
                    f"Coastal vessels {LENGDE_EN[kode]}, {reg}")
        if kode == "5":
            if r["Fartøy ID"] in egne:
                fn = fart_navn[r['Fartøy ID']].title()
                return (f"fartoy-{r['Fartøy ID']}", f"{fn} (fartøy-ID {r['Fartøy ID']})",
                        f"{fn} (vessel ID {r['Fartøy ID']})")
            rg = r["Redskap - hovedgruppe"] or "ukjent redskap"
            return (f"hav-ovrige-{slug(rg)}", f"Øvrige fartøy 28 m og over, {rg.lower()}",
                    f"Other vessels 28 m and over, {REDSKAP_EN.get(rg.lower(), rg.lower())}")
        return ("norske-uten-fartoydata", "Norske fartøy uten lengde- eller fylkesopplysninger",
                "Norwegian vessels without length or county data")

    nokkel = ["Fartøynasjonalitet gruppe", "Lengdegruppe (kode)", "Fartøyfylke", "Fartøy ID", "Redskap - hovedgruppe"]
    sel = d[nokkel].drop_duplicates()
    sel[["sid", "snavn", "snavn_en"]] = sel.apply(lambda r: pd.Series(selger(r)), axis=1)
    d = d.merge(sel, on=nokkel, how="left")

    # ---------------- ledd 2: kjøpere
    kj = d[d["Mottaker ID"] != ""]
    kj_vekt = kj.groupby("Mottaker ID").vekt.sum()
    kj_region = (kj.assign(reg=kj["Landingsfylke"].map(REGION).fillna("ukjent region"))
                 .groupby(["Mottaker ID", "reg"]).vekt.sum().reset_index()
                 .sort_values("vekt").drop_duplicates("Mottaker ID", keep="last").set_index("Mottaker ID")["reg"])

    kjoperinfo: dict[str, tuple[str, str, str | None]] = {}
    for o in kj_vekt.index:
        nv = navn_i_aar(navn.get(o, {}), aar)
        ks = konsern_kjoper(nv, aar) if nv else None
        if ks:
            kjoperinfo[o] = (ks[0], ks[1], None)
        else:
            kjoperinfo[o] = (f"k-{o}", nv.title() if nv else f"Kjøper {o}", o)
            if not nv:
                NAVN_EN_KJOPER[f"k-{o}"] = f"Buyer {o}"
    # rangér konsern/enheter etter volum
    enhetvekt: dict[str, float] = defaultdict(float)
    for o, v in kj_vekt.items():
        enhetvekt[kjoperinfo[o][0]] += v
    topp = set(sorted(enhetvekt, key=enhetvekt.get, reverse=True)[:KJOPER_MAKS])
    topp |= {"leroy", "norway-seafoods", "nergard"} & set(enhetvekt)

    def kjoper(o: str) -> tuple[str, str, str | None]:
        kid, knavn, orgnr = kjoperinfo[o]
        if kid in topp:
            return kid, knavn, orgnr
        reg = kj_region[o]
        NAVN_EN_KJOPER[f"ovrige-{slug(reg)}"] = f"Other buyers, {region_en(reg)}"
        return f"ovrige-{slug(reg)}", f"Øvrige kjøpere, {reg}", None

    kmap = {o: kjoper(o) for o in kj_vekt.index}
    d["kid"] = d["Mottaker ID"].map(lambda o: kmap[o][0] if o in kmap else "")

    # ---------------- aktører
    fdir_kilde = kilde(("Fiskeridirektoratet, fangstdata (seddel) koblet med fartøydata, sluttsedler for torsk",
                        "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes) linked with vessel "
                        "data, final sales notes for cod"),
                       FDIR_FIL.format(aar=aar), aar,
                       ("Rundvekt summert per aktør; andel av alle torskelandinger med sluttseddel i året.",
                        "Round weight summed per firm; share of all cod landings with a final sales note in the "
                        "year."))
    s_andel = d.groupby(["sid", "snavn", "snavn_en"]).vekt.sum().reset_index().sort_values("vekt", ascending=False)
    fartoy_aktorer = []
    gadus_ids = []
    for _, r in s_andel.iterrows():
        a = {"id": r["sid"], "navn": r["snavn"], "andel": rund(r["vekt"] / total)}
        if r["snavn_en"] != r["snavn"]:
            a = {"id": r["sid"], "navn": r["snavn"], "navnEn": r["snavn_en"], "andel": a["andel"]}
        if r["sid"] == "import":
            a["import"] = True
        if r["sid"].startswith("fartoy-") and fart_navn.get(r["sid"][7:]) in GADUS:
            gadus_ids.append(r["sid"])
            if havfisk_konsern(aar):
                a["konsern"] = havfisk_konsern(aar)
        fartoy_aktorer.append(a)

    k_andel = d[d["kid"] != ""].groupby("kid").vekt.sum().sort_values(ascending=False)
    knavn = {v[0]: v[1] for v in kmap.values()}
    korg = {v[0]: v[2] for v in kmap.values()}
    k_fordelt = d[(d["kid"] != "") & (d["fordelt"] == 1)].groupby("kid").vekt.sum()
    kjoper_aktorer = []
    for kid, v in k_andel.items():
        a = {"id": kid, "navn": knavn[kid], "andel": rund(v / total)}
        if kid in NAVN_EN_KJOPER:
            a = {"id": kid, "navn": knavn[kid], "navnEn": NAVN_EN_KJOPER[kid], "andel": a["andel"]}
        if korg.get(kid):
            a["orgnr"] = korg[kid]
        f = float(k_fordelt.get(kid, 0.0)) / v if v > 0 else 0.0
        if f > 0:
            a["anslatt"] = True
            a["kilde"] = kilde(
                ("Anslag: fryselagervolumet fordelt etter kjøperfordelingen 2019–2021 (Fiskeridirektoratet, "
                 "seddeldata)",
                 "Estimate: the cold-store volume distributed by the buyer distribution 2019–2021 "
                 "(Fiskeridirektoratet (Directorate of Fisheries), sales-note data)"), FDIR_FIL.format(aar=aar), aar,
                (f"{nb_pst(f)} av aktørens volum er fordelt fra fryselagre og terminaler etter hvem som kjøpte fra "
                 "samme fartøy og stasjon i 2019–2021; resten er avledet fra mottaksstasjonen. Ikke observert.",
                 f"{en_pst(f)} of the firm’s volume is distributed from cold stores and terminals according to who "
                 "bought from the same vessel and station in 2019–2021; the rest is derived from the receiving "
                 "station. Not observed."))
        if kid == "leroy" and aar >= 2016:
            a["konsern"] = "Lerøy Seafood Group"
        if kid == "norway-seafoods" and aar >= 2014:
            a["konsern"] = "Aker-sfæren"
        kjoper_aktorer.append(a)
    dekning = dekningsgrad(kjoper_aktorer)
    eks_ledd, eks_par, eks_info = ([], [], None)
    if eksport:
        el, ep, eks_info = eksportledd(aar, kjoper_aktorer)
        eks_ledd, eks_par = [el], [ep]

    # ---------------- strømmer og tilgang
    # Strømmer bare for observert eller avledet kjøper; det fordelte fryselagervolumet er anslag og gir ingen strøm.
    st = d[(d["kid"] != "") & (d["fordelt"] == 0)].groupby(["sid", "kid"]).vekt.sum().reset_index()
    strommer = [{"fra": r["sid"], "til": r["kid"], "volum": rund(r["vekt"], 3)}
                for _, r in st.sort_values(["sid", "kid"]).iterrows()]
    tilgang = []
    mottaker = "leroy" if aar >= 2016 else ("norway-seafoods" if aar >= 2014 else None)
    if mottaker and mottaker in k_andel.index:
        for g in gadus_ids:
            tilgang.append({
                "fra": g, "til": mottaker, "verdi": 1, "type": "eierbinding",
                "kilde": kilde(
                    ("Melding Lerøy/Havfisk/Norway Seafoods 2016 og sjømatnotatet kap. 1 og 5",
                     "Notification Lerøy/Havfisk/Norway Seafoods 2016 and the seafood note, chs. 1 and 5"),
                    MELDING_LEROY, 2016,
                    ("Eierbinding uten lukking: lenken er markert, ikke stengt. Fartøyet leverer også til andre "
                     "kjøpere (se strømmene). Før 2016 søsterselskaper i Aker-sfæren med leveringsarrangementer; "
                     "fra 2016 felles kontroll i Lerøy.",
                     "Ownership tie without closure: the link is marked, not closed. The vessel also supplies other "
                     "buyers (see the flows). Before 2016 sister companies in the Aker group with supply "
                     "arrangements; from 2016 under common control in Lerøy.")),
            })

    belop = d["belop"].sum()
    lagerandel = float(d.loc[d["lager"] == 1, "vekt"].sum() / total)
    avledet = rund(d.loc[d["avledet"] == 1, "vekt"].sum() / total, 3)
    fordelt = rund(d.loc[d["fordelt"] == 1, "vekt"].sum() / total, 3)
    restint = restintervall(d, total) if fordelt > 0 else None
    if avledet > 0:
        kjoper_kilde = kilde(
            ("Fiskeridirektoratet, fangstdata (seddel), mottaksstasjon; Fiskeridirektoratets kjøperregister "
             "(åpent API, NLOD); kjøpernavn fra Enhetsregisteret",
             "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes), receiving station; the "
             "directorate’s buyer register (open API, NLOD); buyer names from Enhetsregisteret (Central Coordinating "
             "Register for Legal Entities)"), FDIR_FIL.format(aar=aar), aar,
            ("Mottaker ID er tom i det åpne uttrekket fra 2022. Kjøperen er avledet fra mottaksstasjonen "
             "(Mattilsynets godkjenningsnummer) via hovedenheten som står som eier av kjøpsstedet i kjøperregisteret "
             "(uttrekk desember 2026), ellers via kjøperen stasjonen hadde i 2019–2021. Fryselagre og terminaler "
             f"har mange kjøpere; volumet der ({nb_pst(fordelt)}) er fordelt på kjøpere etter kjøperfordelingen "
             f"2019–2021 (anslag, aktørene er merket anslått). Avledet andel av volumet: {nb_pst(avledet)}. "
             "Markedsstørrelse = sum «Beløp for fisker» for alle torskesedler i året.",
             "The recipient ID (Mottaker ID) is empty in the open extract from 2022. The buyer is derived from the "
             "receiving station (Mattilsynet’s approval number) via the main entity listed as owner of the purchase "
             "site in the buyer register (extract December 2026), otherwise via the buyer the station had in "
             "2019–2021. Cold stores and terminals have many buyers; the volume there "
             f"({en_pst(fordelt)}) is distributed over buyers according to the buyer distribution 2019–2021 "
             f"(estimate; the firms are marked as estimated). Derived share of the volume: {en_pst(avledet)}. "
             "Market size = sum of “Beløp for fisker” (amount paid to the fisher) for all cod sales notes in the "
             "year."))
    else:
        kjoper_kilde = kilde(
            ("Fiskeridirektoratet, fangstdata (seddel); kjøpernavn fra Enhetsregisteret",
             "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes); buyer names from "
             "Enhetsregisteret (Central Coordinating Register for Legal Entities)"),
            FDIR_FIL.format(aar=aar), aar,
            ("Mottaker ID (orgnr) slått opp i Enhetsregisteret med navnet som gjaldt i året. "
             "Markedsstørrelse = sum «Beløp for fisker» for alle torskesedler i året.",
             "The recipient ID (organisation number) looked up in Enhetsregisteret with the name that applied in "
             "the year. Market size = sum of “Beløp for fisker” (amount paid to the fisher) for all cod sales notes "
             "in the year."))
    kjede = {
        "id": ID,
        **to(navn=(NAVN, NAVN_EN) if eksport else ("Torsk: fartøy → kjøper", "Cod: vessel → buyer"),
             beskrivelse=("Førstehåndsomsetning av torsk i Norge: fartøy og fartøygrupper som lander, og kjøperne "
                          "(fiskemottak, foredlere, eksportører) som tar imot. Strømmene er observert per seddel. "
                          "Eksportleddet er anslått (se antakelsene).",
                          "First-hand sales of cod in Norway: the vessels and vessel groups that land, and the buyers "
                          "(fish receiving stations, processors, exporters) that receive the catch. The flows are "
                          "observed per sales note. The export stage is estimated (see the assumptions).")),
        "aar": aar,
        "ledd": [
            {
                "id": "fartoy",
                **to(navn=("Fartøy", "Vessel"),
                     marked=("Landinger av torsk og nordøstarktisk torsk i Norge med sluttseddel, alle redskap, "
                             "norske og utenlandske fartøy, rundvekt",
                             "Landings of cod and Northeast Arctic cod in Norway with a final sales note, all gear, "
                             "Norwegian and foreign vessels, round weight")),
                "aktorer": fartoy_aktorer,
                "malegrunnlag": "volum",
                "dekningsgrad": dekningsgrad(fartoy_aktorer),
                "konkurranseform": "ukjent",
                "kilde": fdir_kilde,
            },
            {
                "id": "kjoper",
                **to(navn=("Kjøper (mottak)", "Buyer (receiving station)"),
                     marked=("Kjøp av torsk i førstehånd i Norge (sluttsedler), rundvekt",
                             "First-hand purchases of cod in Norway (final sales notes), round weight")),
                "aktorer": kjoper_aktorer,
                "malegrunnlag": "volum",
                "dekningsgrad": rund(dekning),
                "restantakelse": "som_observert",
                "konkurranseform": "logit",
                "parameter": ALFA,
                "markedsstorrelseMnok": rund(belop / 1e6, 1),
                "kilde": kjoper_kilde,
            },
        ] + eks_ledd,
        "leddpar": [{"t": 0, "tilgang": tilgang, "strommer": strommer,
                     "strommerDekning": rund(sum(x["volum"] for x in strommer) / total, 4)}] + eks_par,
        "kilder": [
            kilde(("Fiskeridirektoratet, åpne data: fangstdata (seddel) koblet med fartøydata (NLOD)",
                   "Fiskeridirektoratet (Directorate of Fisheries), open data: catch data (sales notes) linked with "
                   "vessel data (NLOD)"), FDIR_URL, aar),
            kilde(("Brønnøysundregistrene, Enhetsregisteret (åpent API)",
                   "Brønnøysundregistrene (Brønnøysund Register Centre), Enhetsregisteret (open API)"), BRREG_URL),
        ] + ([
            kilde(("Fiskeridirektoratet, kjøperregisteret (åpent API, NLOD): kjøpssteder med godkjenningsnummer og "
                   "organisasjonsnummer",
                   "Fiskeridirektoratet (Directorate of Fisheries), buyer register (open API, NLOD): purchase sites "
                   "with approval number and organisation number"), KJOPERREG_URL, "2026-12"),
        ] if aar >= FORSTE_AVLEDET else []) + [
            kilde(("K-analyse av norsk torskekjede (sjømatnotatet)",
                   "K-index analysis of the Norwegian cod chain (the seafood note)"), None, "2026-08",
                  (f"{SJOMAT_NOTAT}; α̂ og Lerøy/Havfisk-identifikasjonen",
                   f"{SJOMAT_NOTAT}; α̂ and the Lerøy/Havfisk identification")),
            kilde(("Melding Lerøy/Havfisk/Norway Seafoods 2016 (offentlig versjon)",
                   "Notification Lerøy/Havfisk/Norway Seafoods 2016 (public version)"), MELDING_LEROY, 2016),
        ] + ([eks_info["ssb_kilde"]] if eks_info else []),
        **tospraklige_antakelser(antakelser(aar, total, dekning, avledet, fordelt, restint)
                                 + ([lager_antakelse(lagerandel)] if lagerandel > 0 else [])
                                 + eksport_antakelser(eks_info)),
    }
    return kjede


# Kontroll utenfor utvalget for fordelingen av fryselagervolumet (scratch-skript t7/kontroll2021.py, 10.12.2026).
KONTROLL_2021 = {"rad": 0.32, "overlapp": 0.74, "H_anslag": 3.977, "H_obs": 4.013, "HHI_anslag": 0.035,
                 "HHI_obs": 0.042, "K_anslag": 7.956, "K_obs": 7.992, "K_rest": 8.175}
N_KJOPERREG = 904  # hovedenheter i kjøperregisteret (uttrekk 10.12.2026), tak på antall kjøpere


def restintervall(d: pd.DataFrame, total: float) -> dict:
    """Intervallet for kjøperleddet når det fordelte volumet regnes som uobservert rest (sats 14–15).

    To nedre grenser: sats 15 med resten på egne, uobserverte aktører (m = r), og den svakere grensen der
    hele resten kan gå til den største observerte kjøperen (fordelingen legger volum på kjente kjøpere).
    Øvre grense: sats 15 med tak N = hovedenhetene i kjøperregisteret.
    """
    obs = d[(d["kid"] != "") & (d["fordelt"] == 0)].groupby("kid").vekt.sum() / total
    obs = obs[obs > 0]
    alle = d[d["kid"] != ""].groupby("kid").vekt.sum() / total
    r = max(0.0, 1.0 - float(obs.sum()))
    h_obs = float(-(obs * np.log(obs)).sum())
    hhi_obs = float((obs ** 2).sum())
    s1 = obs.sort_values(ascending=False)
    stor = s1.copy()
    stor.iloc[0] += r
    return {
        "r": r,
        "H_lav_s15": h_obs + r * math.log(1 / r),
        "H_lav_storst": float(-(stor * np.log(stor)).sum()),
        "H_hoy": h_obs + r * math.log(N_KJOPERREG / r),
        "H_anslag": float(-(alle * np.log(alle)).sum()),
        "HHI_lav": hhi_obs, "HHI_hoy": float((stor ** 2).sum()),
        "HHI_anslag": float((alle ** 2).sum()),
    }



# ---------------------------------------------------------------- eksportleddet (anslag, issue #7)

NAVN = "Torsk: fartøy → kjøper → eksportør"
NAVN_EN = "Cod: vessel → buyer → exporter"
SSB_08801 = "https://www.ssb.no/statbank/table/08801"
SSB_API = "https://data.ssb.no/api/pxwebapi/v2/tables/08801/data"
REGNSKAP = "https://data.brreg.no/regnskapsregisteret/regnskap/{orgnr}"
SJOMATRAD_2023 = ("https://seafood.no/globalassets/om-norges-sjomatrad/arsmeldinger-og-generalforsamlinger/"
                  "norges-sjomatrad-arsberetning-og-regnskap-2023.pdf")
NFD_2016 = ("https://www.regjeringen.no/contentassets/9a8956192b3a4ef0aeb5d807f70d82db/"
            "horingsnotat-forsalg-om-endringer-i-markedsavgiften.pdf")
NFD_2015 = ("https://www.regjeringen.no/contentassets/beaae00e345a426ca500597cd4f80d2d/"
            "horingsnotat-sjomatradet-130215.pdf")

# SSB tabell 08801: eksport av torsk (Gadus morhua), alle land, 47 varenumre (fersk, fryst, filet, saltet,
# tørrfisk, klippfisk), mill. kr. Hentet 10.12.2026; 2025 er foreløpig (revidert mai 2026). Annen torsk
# (stillehavs-/grønlandstorsk), hoder og panert er ikke med. Saltet filet ligger fra 2013 i en blandet kode.
SSB_TORSK_EKSPORT_MNOK = {
    2002: 5153, 2003: 4449, 2004: 4780, 2005: 4981, 2006: 5426, 2007: 6167, 2008: 5429, 2009: 4656,
    2010: 5474, 2011: 5924, 2012: 5476, 2013: 5695, 2014: 7118, 2015: 7771, 2016: 8615, 2017: 8975,
    2018: 9263, 2019: 9857, 2020: 9434, 2021: 9595, 2022: 12022, 2023: 11993, 2024: 11347, 2025: 12343,
}

# Konsern med eget mottak som dokumentert eksporterer selv (årsrapportene): eksporterer eget volum.
EKSPORT_KONSERN = {
    "leroy": ("Lerøy Seafood Group", ("Lerøy Seafood Group, årsrapport 2024, note G2.1 (hvitfisk 4 537 mill. kr i 2024) "
                                      "og eierskap 100 % i Lerøy Norway Seafoods og salgsselskapet Lerøy Seafood AS",
                                      "Lerøy Seafood Group, annual report 2024, note G2.1 (whitefish NOK 4,537m in "
                                      "2024) and 100% ownership of Lerøy Norway Seafoods and the sales company Lerøy "
                                      "Seafood AS"),
              "https://www.leroyseafood.com/globalassets/02--documents/english/annual-reports/lsg-annual-report-2024.pdf"),
    "norway-seafoods": ("Aker-sfæren", ("Norway Seafoods (fra 2016 Lerøy Norway Seafoods AS): foredler og eksportør av "
                                        "hvitfisk; melding Lerøy/Havfisk/Norway Seafoods 2016",
                                        "Norway Seafoods (from 2016 Lerøy Norway Seafoods AS): processor and exporter "
                                        "of whitefish; notification Lerøy/Havfisk/Norway Seafoods 2016"),
                        MELDING_LEROY),
    "nergard": ("Nergård", ("Nergård AS, årsregnskap 2025, note 2: segmentene Hvitfisk og Salg (salgsselskapet "
                            "Nergård Seafood AS, 100 % eid)",
                            "Nergård AS, annual accounts 2025, note 2: the segments Hvitfisk (whitefish) and Salg "
                            "(sales) (the sales company Nergård Seafood AS, 100% owned)"),
                "https://nergard.no/wp-content/uploads/2026/04/Nergard_2025_Arsregnskap.pdf"),
}
HANDEL = "46.322"  # SN2025: engroshandel med fisk, skalldyr og bløtdyr

# Rene eksportører/handelshus (uten eget anlegg i kjøperregisteret) med åpent regnskap: driftsinntekter i
# mill. kr fra Regnskapsregisteret (åpent API, siste tre år). Torskeandelen av omsetningen er ukjent.
RENE_EKSPORTORER = {
    "979557272": ("Nor Seafoods AS", {2023: 2599.5, 2024: 2629.6, 2025: 3200.2}, ("laks og hvitfisk",
                                                                                  "salmon and whitefish")),
    "967791377": ("Norwegian Seafood Company AS", {2023: 1115.2, 2024: 1188.9, 2025: 1559.9}, ("hvitfisk", "whitefish")),
    "976578988": ("Nordic Group AS", {2023: 1215.4, 2024: 1211.5, 2025: 1101.4},
                  ("villfanget hvitfisk; eid av Insula (som eier AS Båtsfjordbruket) siden 2017",
                   "wild-caught whitefish; owned by Insula (which owns AS Båtsfjordbruket) since 2017")),
    "920040446": ("Coast Tromsø AS", {2023: 534.7, 2024: 461.2, 2025: 430.6}, ("hvitfisk", "whitefish")),
}

# Tak på antall eksportører: godkjente sjømateksportører (Sjømatrådet/NFD), nærmeste dokumenterte år.
def antall_eksportorer(aar: int) -> tuple[int, tuple[str, str], str]:
    """Taket, kildeteksten som (nb, en) og URL."""
    if aar >= 2020:
        return 504, ("Norges sjømatråd, årsberetning og regnskap 2023, note 1 (504 godkjente eksportører "
                     "31.12.2023, PDF s. 12)",
                     "Norges sjømatråd (Norwegian Seafood Council), annual report and accounts 2023, note 1 (504 "
                     "approved exporters on 31 December 2023, PDF p. 12)"), SJOMATRAD_2023
    if aar >= 2016:
        return 453, ("NFD, høringsnotat om markedsavgiften 6.10.2016 (453 registrerte eksportører 8.6.2016, "
                     "avsn. 1.2)",
                     "NFD (Ministry of Trade, Industry and Fisheries), consultation paper on the marketing levy "
                     "6 October 2016 (453 registered exporters on 8 June 2016, para. 1.2)"), NFD_2016
    if aar == 2015:
        return 441, ("NFD, høringsnotat om Sjømatrådet 2015 (441 registrerte eksportører, avsn. 2.2)",
                     "NFD (Ministry of Trade, Industry and Fisheries), consultation paper on the Seafood Council 2015 "
                     "(441 registered exporters, para. 2.2)"), NFD_2015
    return 444, ("NFD, høringsnotat om Sjømatrådet 2015 (444 registrerte eksportører i 2014, Menons undersøkelse, "
                 "PDF s. 11)",
                 "NFD (Ministry of Trade, Industry and Fisheries), consultation paper on the Seafood Council 2015 (444 "
                 "registered exporters in 2014, Menon’s survey, PDF p. 11)"), NFD_2015


# Valg for anslaget. Følsomhetsskriptet overstyrer disse.
EKSPORT_VALG = {
    "integrert": "sentral",   # sentral: konsern + handelshus (46.322); smal: bare konsern; bred: alle navngitte kjøpere
    "torskeandel": 0.4,       # torskens andel av omsetningen hos rene eksportører (spenn 0,2–0,6)
    "rene": True,             # ta med rene eksportører fra regnskapet (2023–2025)
    "lukking": False,         # integrerte kjøpere stengt mot andre eksportører
    "rest": "som_observert",  # restantakelse på eksportleddet (atomistisk med tak N gir øvre grense som punkt)
    "N_faktor": 1.0,
}


def er_integrert(a: dict, nace: dict[str, list[str]], variant: str) -> str | None:
    """Grunnen til at kjøperen regnes som eksportør av eget volum, eller None."""
    if a["id"] in EKSPORT_KONSERN:
        return "konsern"
    if variant == "smal" or a["id"].startswith("ovrige-"):
        return None
    if variant == "bred":
        return "bred"
    if HANDEL in nace.get(a.get("orgnr", ""), []):
        return "handel"
    return None


def eksportledd(aar: int, kjopere: list[dict]) -> tuple[dict, dict, dict]:
    v = EKSPORT_VALG
    nace = brreg_nace([a["orgnr"] for a in kjopere if a.get("orgnr")])
    ssb = SSB_TORSK_EKSPORT_MNOK[aar]
    ssb_k = kilde(("SSB, tabell 08801 Utenrikshandel med varer: eksport av torsk (47 varenumre for Gadus morhua), "
                   "alle land, verdi",
                   "SSB (Statistics Norway), table 08801 Utenrikshandel med varer: exports of cod (47 commodity "
                   "codes for Gadus morhua), all countries, value"), SSB_08801, aar,
                  ("Lisens NLOD/CC BY 4.0. Hentet via PxWebApi v2 10.12.2026.",
                   "Licence NLOD/CC BY 4.0. Retrieved via PxWebApi v2 on 10 December 2026."))
    aktorer, tilgang, grunner = [], [], {}
    for a in kjopere:
        g = er_integrert(a, nace, v["integrert"])
        if not g:
            continue
        grunner[a["id"]] = g
        kons = (EKSPORT_KONSERN[a["id"]][0] if g == "konsern" else None) or a.get("konsern") or a["navn"]
        a["konsern"] = kons  # samme konsern på kjøper- og eksportørleddet
        if g == "konsern":
            k = kilde(EKSPORT_KONSERN[a["id"]][1], EKSPORT_KONSERN[a["id"]][2], aar,
                      ("Anslag: andelen er konsernets andel av førstehåndskjøpet (rundvekt), antatt eksportert selv.",
                       "Estimate: the share is the group’s share of first-hand purchases (round weight), assumed to be "
                       "exported by the group itself."))
        elif g == "handel":
            k = kilde(("Enhetsregisteret: næringskode 46.322 Engroshandel med fisk, skalldyr og bløtdyr",
                       "Enhetsregisteret (Central Coordinating Register for Legal Entities): industry code 46.322 "
                       "Engroshandel med fisk, skalldyr og bløtdyr (wholesale of fish, crustaceans and molluscs)"),
                      f"https://data.brreg.no/enhetsregisteret/api/enheter/{a.get('orgnr')}", "2026-12",
                      ("Anslag: handelshus som kjøper i førstehånd, antatt å eksportere det de kjøper. Andelen er "
                       "andelen av førstehåndskjøpet (rundvekt). Næringskoden er dagens, ikke årets.",
                       "Estimate: a trading house that buys first-hand, assumed to export what it buys. The share is "
                       "the share of first-hand purchases (round weight). The industry code is today’s, not the "
                       "year’s."))
        else:
            k = kilde(("Følsomhetsvariant: kjøperen antatt å eksportere eget volum",
                       "Sensitivity variant: the buyer is assumed to export its own volume"), None, aar,
                      ("Anslag.", "Estimate."))
        aktorer.append({"id": a["id"], "navn": a["navn"], **({"navnEn": a["navnEn"]} if a.get("navnEn") else {}),
                        "andel": a["andel"], "konsern": kons, "anslatt": True,
                        **({"orgnr": a["orgnr"]} if a.get("orgnr") else {}), "kilde": k})
        tilgang.append({"fra": a["id"], "til": a["id"], "verdi": 1, "type": "eierbinding",
                        "kilde": kilde(("Samme foretak eller konsern på begge ledd",
                                        "The same company or group at both stages"), None, aar,
                                       ("Eierbinding uten lukking: markert, ikke stengt.",
                                        "Ownership tie without closure: marked, not closed."))})
    rene = []
    if v["rene"]:
        for orgnr, (navn, oms, (merk, merk_en)) in RENE_EKSPORTORER.items():
            if aar not in oms:
                continue
            e = oms[aar] * v["torskeandel"] / ssb
            lo, hi = oms[aar] * 0.2 / ssb, oms[aar] * 0.6 / ssb
            k = kilde((f"Regnskapsregisteret, driftsinntekter {aar}: {nb(oms[aar], 1)} mill. kr; SSB 08801 eksport av "
                       f"torsk {aar}: {ssb} mill. kr",
                       f"Regnskapsregisteret (Register of Company Accounts), operating revenue {aar}: NOK "
                       f"{oms[aar]:,.1f}m; SSB (Statistics Norway) 08801 exports of cod {aar}: NOK {ssb:,}m"),
                      REGNSKAP.format(orgnr=orgnr), aar,
                      (f"Anslag: andel = driftsinntekter × torskeandel / SSBs torskeeksport, med torskeandel "
                       f"{nb(v['torskeandel'], 1)} (spenn 0,2–0,6 gir {nb_pst(lo)}–{nb_pst(hi)}). Torskeandelen er ikke "
                       f"oppgitt i regnskapet ({merk}). Verdiandel, ikke volumandel.",
                       f"Estimate: share = operating revenue × cod share / SSB’s cod exports, with cod share "
                       f"{en(v['torskeandel'], 1)} (the range 0.2–0.6 gives {en_pst(lo)}–{en_pst(hi)}). The cod share is "
                       f"not stated in the accounts ({merk_en}). Value share, not volume share."))
            eid = f"k-{orgnr}"
            eks = next((x for x in aktorer if x["id"] == eid), None)
            if eks:
                if e > eks["andel"]:
                    rene.append((navn, e - eks["andel"]))
                    eks["andel"] = e
                    eks["kilde"] = k
            else:
                aktorer.append({"id": f"e-{orgnr}", "navn": navn, "andel": e, "orgnr": orgnr, "anslatt": True,
                                "kilde": k})
                rene.append((navn, e))
    s = sum(x["andel"] for x in aktorer)
    if s > 1:
        for x in aktorer:
            x["andel"] = x["andel"] / s
    for x in aktorer:
        x["andel"] = rund(x["andel"])
    aktorer.sort(key=lambda x: -x["andel"])
    if v["lukking"]:
        ids = [x["id"] for x in aktorer]
        for kid in grunner:
            for eid in ids:
                if eid != kid:
                    tilgang.append({"fra": kid, "til": eid, "verdi": 0, "type": "eierbinding"})
    n, ntekst, nurl = antall_eksportorer(aar)
    tak = max(len(aktorer) + 1, int(round(n * v["N_faktor"])))
    ledd = {
        "id": "eksportor",
        **to(navn=("Eksportør", "Exporter"),
             marked=("Eksport av torsk fra Norge, alle produktformer. Andelene er anslått: andel av landet volum "
                     "(rundvekt) som antas eksportert av samme foretak, og for rene eksportører andel av "
                     "eksportverdien (SSB)",
                     "Exports of cod from Norway, all product forms. The shares are estimated: the share of landed "
                     "volume (round weight) assumed to be exported by the same company, and for pure exporters the "
                     "share of export value (SSB, Statistics Norway)")),
        "aktorer": aktorer,
        "malegrunnlag": "volum",
        "dekningsgrad": dekningsgrad(aktorer),
        "restantakelse": v["rest"],
        "antallTak": tak,
        "konkurranseform": "ukjent",
        "markedsstorrelseMnok": ssb,
        "kilde": kilde((f"Anslag. Markedsstørrelse: SSB 08801, eksport av torsk {aar}. Tak på antall aktører: "
                        f"{ntekst[0]}",
                        f"Estimate. Market size: SSB (Statistics Norway) 08801, exports of cod {aar}. Cap on the "
                        f"number of firms: {ntekst[1]}"),
                       nurl, aar, ("Uobservert rest: kjøpere som ikke er identifisert som eksportører (foredlere "
                                   "som eksporterer selv eller selger til eksportører, og mindre handelshus).",
                                   "Unobserved residual: buyers not identified as exporters (processors that export "
                                   "themselves or sell to exporters, and smaller trading houses).")),
    }
    par = {"t": 1, "tilgang": tilgang}
    info = {"aar": aar, "ssb_kilde": ssb_k, "grunner": grunner, "rene": rene, "dekning": ledd["dekningsgrad"], "tak": tak,
            "ntekst": ntekst, "aktorer": aktorer}
    return ledd, par, info


def eksport_antakelser(info: dict | None) -> list[tuple[str, str]]:
    if not info:
        return []
    v = EKSPORT_VALG
    nk = sum(1 for g in info["grunner"].values() if g == "konsern")
    nh = sum(1 for g in info["grunner"].values() if g == "handel")
    a = [
        ("ANSLAG: eksportleddet er ikke observert. Eksport per foretak finnes bare i tolldeklarasjonene, som ikke "
        "er åpne. Leddet er bygget slik: (1) Integrerte kjøpere eksporterer eget volum, og andelen deres på "
        "eksportleddet er lik andelen på kjøperleddet (rundvekt). Integrert er konsernene Lerøy (og Norway "
        "Seafoods før 2016) og Nergård, dokumentert med årsrapportene, og kjøpere som har næringskode 46.322 "
        "(hoved- eller bikode) "
        "Engroshandel med fisk i Enhetsregisteret (handelshus og mottak som selger videre selv). "
        f"I år: {nk} konsern og {nh} handelshus. (2) Rene eksportører uten eget mottak får for 2023–2025 en "
        "andel fra regnskapet: driftsinntekter × torskeandel / SSBs eksportverdi for torsk, med torskeandel "
        f"{nb(v['torskeandel'], 1)} (spenn 0,2–0,6), fordi omsetningen ikke er delt på art. For andre år er de i "
        "resten. (3) Resten er uobservert: foredlere som eksporterer selv eller selger videre, og mindre "
        f"eksportører. Dekningsgrad {nb(info['dekning'], 3)}; restantakelse {v['rest']} med tak "
        f"N = {info['tak']} ({info['ntekst'][0]}).",
         "ESTIMATE: the export stage is not observed. Exports per company exist only in the customs declarations, "
         "which are not open. The stage is built as follows: (1) Integrated buyers export their own volume, and "
         "their share at the export stage equals their share at the buyer stage (round weight). Integrated means "
         "the groups Lerøy (and Norway Seafoods before 2016) and Nergård, documented by their annual reports, and "
         "buyers with industry code 46.322 (main or secondary code) Engroshandel med fisk (wholesale of fish) in "
         "Enhetsregisteret (trading houses and receiving stations that sell on themselves). "
         f"This year: {nk} groups and {nh} trading houses. (2) Pure exporters without their own receiving station "
         "get a share from the accounts for 2023–2025: operating revenue × cod share / SSB’s export value for cod, "
         f"with cod share {en(v['torskeandel'], 1)} (range 0.2–0.6), because revenue is not split by species. For "
         "other years they are in the residual. (3) The rest is unobserved: processors that export themselves or "
         f"sell on, and smaller exporters. Coverage {en(info['dekning'], 3)}; residual assumption {v['rest']} with "
         f"cap N = {info['tak']} ({info['ntekst'][1]})."),
        ("Antakelser bak tallene: all landet torsk eksporteres (hjemmemarkedet er lite og ikke trukket fra), og "
        "verdien per kg er lik for alle eksportører, slik at volumandeler og verdiandeler kan blandes. Næringskoden "
        "er dagens (SN2025), også for tidligere år. Vesterålen Shipping AS (stor kjøper av frosne landinger, "
        "næringskode 52.100 Lagring) er ikke regnet som eksportør, fordi rollen ikke er dokumentert. Konsern ut over "
        "Lerøy og Nergård er ikke konsolidert (f.eks. Nergårds 52,3 % i Lofoten Viking, Insula med Båtsfjordbruket "
        "og Nordic Group, Coast/Br. Karlsen/Gunnar Klo i North Coast).",
         "Assumptions behind the figures: all landed cod is exported (the home market is small and not deducted), "
         "and the value per kg is the same for all exporters, so that volume shares and value shares can be mixed. "
         "The industry code is today’s (SN2025), also for earlier years. Vesterålen Shipping AS (a large buyer of "
         "frozen landings, industry code 52.100 Storage) is not counted as an exporter, because its role is not "
         "documented. Groups other than Lerøy and Nergård are not consolidated (e.g. Nergård’s 52.3% of Lofoten "
         "Viking, Insula with Båtsfjordbruket and Nordic Group, Coast/Br. Karlsen/Gunnar Klo in North Coast)."),
        ("Tilgang kjøper → eksportør: integrerte kjøpere har eierbinding (markert, ikke stengt) til seg selv på "
        "eksportleddet; øvrige lenker er åpne. Ingen strømmer: volumet mellom kjøper og eksportør er ikke observert.",
         "Access buyer → exporter: integrated buyers have an ownership tie (marked, not closed) to themselves at the "
         "export stage; the other links are open. No flows: the volume between buyer and exporter is not observed."),
        ("Følsomhet (se docs/05_datakilder.md): smal integrasjon (bare konsernene), bred (alle navngitte kjøpere), "
        "torskeandel 0,2 og 0,6, lukking av integrerte kjøpere mot andre eksportører, tak N halvert og doblet, og "
        "restantakelse atomistisk. Restantakelsen er valgt som_observert fordi atomistisk rest med tak N legger "
        "punktet på øvre grense (N like store eksportører); intervallet fra taket N vises uansett.",
         "Sensitivity (see docs/05_datakilder.md): narrow integration (only the groups), broad (all named buyers), "
         "cod share 0.2 and 0.6, closure of integrated buyers towards other exporters, cap N halved and doubled, and "
         "residual assumption atomistic. The residual assumption som_observert (distributed like the observed) is "
         "chosen because an atomistic residual with cap N puts the point at the upper bound (N equally sized "
         "exporters); the interval from the cap N is shown in any case."),
    ]
    if info["rene"]:
        a.append(("Rene eksportører med andel fra regnskapet i år: " + "; ".join(
            f"{n} (+{nb_pst(e)})" for n, e in info["rene"]) + ". Tallet i parentes er tillegget ut over eget "
            "førstehåndskjøp, tatt fra resten.",
            "Pure exporters with a share from the accounts this year: " + "; ".join(
                f"{n} (+{en_pst(e)})" for n, e in info["rene"]) + ". The figure in brackets is the addition beyond "
            "the company’s own first-hand purchases, taken from the residual."))
    return a

def antakelser(aar: int, total: float, dekning: float, avledet: float = 0.0, fordelt: float = 0.0,
               restint: dict | None = None) -> list[tuple[str, str]]:
    """Antakelsene som (nb, en)-par."""
    a = [
        ("Utvalg: Art - FDIR ∈ {Torsk, Nordøstarktisk torsk}, dokumenttype sluttseddel, rundvekt > 0. "
         "Andelene er rundvekt; teorien forutsetter volum, og alt landet volum regnes som videreført.",
         "Selection: Art - FDIR ∈ {Torsk, Nordøstarktisk torsk} (cod, Northeast Arctic cod), document type final "
         "sales note, round weight > 0. The shares are round weight; the theory assumes volume, and all landed "
         "volume is counted as passed on."),
        (f"Totalt {total / 1000:.1f} kt i {aar}. Andelene på begge ledd er regnet mot dette totalvolumet.",
         f"In total {total / 1000:.1f} kt in {aar}. The shares at both stages are computed against this total "
         "volume."),
        ("Aktør på fartøyleddet er ikke konsern: kystfartøy (under 28 m) er slått sammen per region × lengdegruppe, "
         "fordi eierdata (rederi) ikke finnes i det åpne uttrekket. Fartøy 28 m og over er egne aktører når de har "
         f"minst {FARTOY_TERSKEL:.1%} av årets landinger; mindre havfiskefartøy er slått sammen per redskapsgruppe.",
         "A firm at the vessel stage is not a group: coastal vessels (under 28 m) are pooled per region × length "
         "group, because ownership data (shipowner) are not in the open extract. Vessels of 28 m and over are "
         f"separate firms when they have at least {FARTOY_TERSKEL:.1%} of the year’s landings; smaller deep-sea "
         "vessels are pooled per gear group."),
        ("Fylkene er harmonisert til regionene fra 2020 (f.eks. Troms og Finnmark samlet) for hele perioden, "
         "slik at fartøygruppene er sammenlignbare over år.",
         "The counties are harmonised to the regions from 2020 (e.g. Troms og Finnmark combined) for the whole "
         "period, so that the vessel groups are comparable over the years."),
        ("Utenlandske fartøys landinger i Norge er importaktøren på fartøyleddet.",
         "Landings in Norway by foreign vessels are the import firm at the vessel stage."),
        (f"Kjøperleddet: de {KJOPER_MAKS} største kjøperne (konsern der det er slått sammen) er egne aktører; "
         "resten er slått sammen til «Øvrige kjøpere» per region der kjøperen kjøpte mest torsk.",
         f"Buyer stage: the {KJOPER_MAKS} largest buyers (groups where these are merged) are separate firms; the rest "
         "are pooled into “Other buyers” per region where the buyer bought the most cod."),
        ("Kjøpere er juridiske enheter (orgnr). Konsernsammenslåing er bare gjort for Lerøy-systemet (navn med "
         "Lerøy, Norway Seafoods eller Aker Seafoods; fra 2016 samlet i Lerøy Seafood Group, før 2016 er Norway "
         "Seafoods/Aker Seafoods egen aktør) og Nergård. Andre konsern er ikke konsolidert.",
         "Buyers are legal entities (organisation numbers). Groups are merged only for the Lerøy system (names "
         "containing Lerøy, Norway Seafoods or Aker Seafoods; from 2016 combined in Lerøy Seafood Group, before 2016 "
         "Norway Seafoods/Aker Seafoods is a separate firm) and Nergård. Other groups are not consolidated."),
        (f"Sedler uten kjøper-ID er uobservert rest på kjøperleddet (dekningsgrad {dekning:.3f}); antatt fordelt "
         "som de observerte (restantakelse som_observert). Strømmer finnes bare for sedler med kjøper-ID.",
         f"Sales notes without a buyer ID are the unobserved residual at the buyer stage (coverage {dekning:.3f}); "
         "assumed to be distributed like the observed (residual assumption som_observert). Flows exist only for "
         "sales notes with a buyer ID."),
        ("Havfisk er bare representert ved de tre GADUS-trålerne (navneidentifisert som i sjømatnotatet); resten "
         "av Havfisk-flåten er ikke koblet. Eierbindingen GADUS → Lerøy (fra 2016) og GADUS → Norway Seafoods "
         "(2014–2015, Aker-sfæren) er markert med verdi 1 (ikke stengt), fordi strømmene viser leveranser også "
         "til andre kjøpere. Eierforhold før 2014 er ikke kontrollert og ikke markert.",
         "Havfisk is represented only by the three GADUS trawlers (identified by name, as in the seafood note); the "
         "rest of the Havfisk fleet is not linked. The ownership tie GADUS → Lerøy (from 2016) and GADUS → Norway "
         "Seafoods (2014–2015, the Aker group) is marked with value 1 (not closed), because the flows show supplies "
         "to other buyers as well. Ownership before 2014 is not checked and not marked."),
        ("Konkurranseform: fartøyleddet er satt til ukjent, fordi kvantum er bestemt av kvoter og prisgulvet av "
         "salgslagenes minstepris. Kjøperleddet er logit med α = 0,047–0,127 per kr/kg (sentralt 0,087), ±1 SE "
         "rundt OLS-estimatet for fersk torsk sløyd uten hode i Råfisklagets distrikt 2014–2018 (sjømatnotatet "
         "kap. 6.1). Estimatet gjelder kystflåtens kjøpervalg og overføres her til hele leddet og alle år.",
         "Form of competition: the vessel stage is set to unknown, because quantity is set by quotas and the price "
         "floor by the sales organisations’ minimum price. The buyer stage is logit with α = 0.047–0.127 per NOK/kg "
         "(central 0.087), ±1 SE around the OLS estimate for fresh gutted headless cod in the district of "
         "Råfisklaget (Norwegian Fishermen’s Sales Organisation) 2014–2018 (the seafood note, ch. 6.1). The estimate "
         "applies to the coastal fleet’s choice of buyer and is carried over here to the whole stage and all years."),
    ]
    if avledet > 0:
        a.append((
            f"Kjøper-ID mangler i det åpne uttrekket fra 2022. Kjøperen er avledet fra mottaksstasjonen for "
            f"{avledet:.1%} av volumet: stasjonens godkjenningsnummer slås opp i Fiskeridirektoratets kjøperregister "
            "(eier = hovedenhetens orgnr, slik registeret står i desember 2026), ellers brukes kjøperen stasjonen "
            "hadde i 2019–2021 når én kjøper hadde minst 90 % av volumet der. Kontroll mot 2021, der kjøper-ID "
            "finnes: med historikk fra 2018–2020 gir avledningen riktig kjøper for 96,5 % av det avledede volumet. "
            "Eierskifter etter 2021 som ikke står i registeret, er ikke fanget.",
            f"The buyer ID is missing in the open extract from 2022. The buyer is derived from the receiving station "
            f"for {avledet:.1%} of the volume: the station’s approval number is looked up in the buyer register of "
            "Fiskeridirektoratet (Directorate of Fisheries) (owner = the main entity’s organisation number, as the "
            "register stood in December 2026); otherwise the buyer the station had in 2019–2021 is used when one buyer "
            "had at least 90% of the volume there. Check against 2021, where the buyer ID exists: with history from "
            "2018–2020 the derivation gives the right buyer for 96.5% of the derived volume. Changes of ownership "
            "after 2021 that are not in the register are not captured."))
    if fordelt > 0:
        k = KONTROLL_2021
        a.append((
            f"ANSLAG: fryselagre, terminaler og flerkjøperstasjoner ({nb_pst(fordelt, 1)} av volumet) har ingen observert "
            "kjøper. Volumet er fordelt på kjøpere etter kjøperfordelingen i 2019–2021, ført videre uendret: "
            "først etter hvem som kjøpte fra samme fartøy på samme stasjon, ellers fra samme fartøy på slike "
            "stasjoner, ellers på samme stasjon, ellers fra samme nasjonalitet × lengdegruppe × redskap. "
            "Kjøpere som har fått fordelt volum, er merket anslått, med fordelt andel i kilden. Det fordelte "
            "volumet gir ingen strømmer. Kontroll utenfor utvalget (2021 bygget med historikk 2018–2020 og "
            f"sammenlignet med observert kjøper): riktig kjøper for {nb_pst(k['rad'], 0)} av det fordelte volumet på "
            f"radnivå, men kjøperfordelingen treffer {nb_pst(k['overlapp'], 0)} (Σ min av andelene); kjøperleddets "
            f"entropi H blir {nb(k['H_anslag'], 3)} mot observert {nb(k['H_obs'], 3)} (HHI {nb(k['HHI_anslag'], 3)} mot "
            f"{nb(k['HHI_obs'], 3)}), og K for fartøy → kjøper {nb(k['K_anslag'], 3)} mot {nb(k['K_obs'], 3)} (med "
            f"fryselagrene som uobservert rest: {nb(k['K_rest'], 3)}). Fordelingen er altså brukbar for nivået, "
            "ikke for enkeltkjøpere. Jo lenger fra "
            "2021, jo svakere er antakelsen.",
            f"ESTIMATE: cold stores, terminals and multi-buyer stations ({en_pst(fordelt, 1)} of the volume) have no "
            "observed buyer. The volume is distributed over buyers according to the buyer distribution in 2019–2021, "
            "carried forward unchanged: first by who bought from the same vessel at the same station, otherwise from "
            "the same vessel at such stations, otherwise at the same station, otherwise from the same nationality × "
            "length group × gear. Buyers that have been allocated volume are marked as estimated, with the allocated "
            "share in the source. The allocated volume gives no flows. Out-of-sample check (2021 built with history "
            f"2018–2020 and compared with the observed buyer): the right buyer for {en_pst(k['rad'], 0)} of the "
            f"allocated volume at row level, but the buyer distribution matches {en_pst(k['overlapp'], 0)} (Σ min of "
            f"the shares); the entropy H of the buyer stage becomes {en(k['H_anslag'], 3)} against {en(k['H_obs'], 3)} "
            f"observed (HHI {en(k['HHI_anslag'], 3)} against {en(k['HHI_obs'], 3)}), and K for vessel → buyer "
            f"{en(k['K_anslag'], 3)} against {en(k['K_obs'], 3)} (with the cold stores as unobserved residual: "
            f"{en(k['K_rest'], 3)}). The distribution is thus usable for the level, not for individual buyers. The "
            "further from 2021, the weaker the assumption."))
    if restint:
        r = restint
        a.append((
            f"Intervall uten anslaget: regnes det fordelte volumet (r = {nb(r['r'], 3)}) som uobservert rest, ligger "
            f"H på kjøperleddet i [{nb(r['H_lav_s15'], 3)}, {nb(r['H_hoy'], 3)}] etter sats 15 (tak N = {N_KJOPERREG} "
            f"hovedenheter i kjøperregisteret), og i [{nb(r['H_lav_storst'], 3)}, {nb(r['H_hoy'], 3)}] hvis resten kan "
            f"gå til kjøpere som allerede er observert (verst: alt til den største). Anslaget gir H = "
            f"{nb(r['H_anslag'], 3)}. HHI ligger i [{nb(r['HHI_lav'], 4)}, {nb(r['HHI_hoy'], 4)}]; anslaget gir "
            f"{nb(r['HHI_anslag'], 4)}.",
            f"Interval without the estimate: if the allocated volume (r = {en(r['r'], 3)}) is treated as unobserved "
            f"residual, H at the buyer stage lies in [{en(r['H_lav_s15'], 3)}, {en(r['H_hoy'], 3)}] by Theorem 15 "
            f"(cap N = {N_KJOPERREG} main entities in the buyer register), and in [{en(r['H_lav_storst'], 3)}, "
            f"{en(r['H_hoy'], 3)}] if the residual can go to buyers that are already observed (worst case: all to the "
            f"largest). The estimate gives H = {en(r['H_anslag'], 3)}. The HHI lies in [{en(r['HHI_lav'], 4)}, "
            f"{en(r['HHI_hoy'], 4)}]; the estimate gives {en(r['HHI_anslag'], 4)}."))
        a.append((
            "Brudd i serien: 2002–2021 har observert kjøper; fra 2022 er om lag halvparten avledet og resten "
            "anslått. Kjøperleddet 2022–2025 er derfor ikke direkte sammenlignbart med 2002–2021 (se kontrollen).",
            "Break in the series: 2002–2021 have an observed buyer; from 2022 about half is derived and the rest "
            "estimated. The buyer stage 2022–2025 is therefore not directly comparable with 2002–2021 (see the "
            "check)."))
    if aar <= 2006:
        a.append(("Kjøper-ID mangler for en vesentlig del av sedlene i de første årene (38 % av volumet i 2002), "
                  "også for utenlandske fartøy. Dekningsgraden på kjøperleddet er derfor lav disse årene.",
                  "The buyer ID is missing for a substantial part of the sales notes in the first years (38% of the "
                  "volume in 2002), also for foreign vessels. The coverage at the buyer stage is therefore low in "
                  "these years."))
    if aar == 2016:
        a.append(("2016 er oppkjøpsåret (Lerøy overtok Havfisk og Norway Seafoods i løpet av året); hele året er "
                  "regnet med Lerøy som konsern.",
                  "2016 is the year of the acquisition (Lerøy took over Havfisk and Norway Seafoods during the year); "
                  "the whole year is counted with Lerøy as the group."))
    return a


def bygg() -> tuple[dict, list[dict]]:
    alle = set()
    for aar in AAR:
        alle |= set(torsk_aggreger.aggreger(aar)["Mottaker ID"])
    navn = brreg_navn(sorted(alle))
    kjeder = []
    for aar in AAR:
        kjeder.append(bygg_aar(aar, navn))
        print(f"  torsk {aar}: {len(kjeder[-1]['ledd'][0]['aktorer'])} fartøyaktører, "
              f"{len(kjeder[-1]['ledd'][1]['aktorer'])} kjøperaktører, "
              f"{len(kjeder[-1]['ledd'][-1]['aktorer'])} eksportøraktører", flush=True)
    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": ("Førstehåndsomsetning av torsk 2002–2025 fra Fiskeridirektoratets seddeldata, med et anslått "
                        "eksportledd. Strømmene er observert per lenke (fartøy → kjøper). Fra 2022 "
                        "mangler kjøper-ID i det åpne uttrekket; kjøperen er da avledet fra mottaksstasjonen for om "
                        "lag halvparten av volumet og anslått for resten (fryselagre). Eksportleddet er anslått fra "
                        "integrerte kjøpere, næringskoder og regnskap."),
        "hendelser": [
            {"aar": 2016, **to(tekst=("Lerøy Seafood Group kjøper Havfisk (trålrederi) og Norway Seafoods (foredling). "
                                      "Vertikalt oppkjøp, klarert uten inngrep.",
                                      "Lerøy Seafood Group buys Havfisk (trawler company) and Norway Seafoods "
                                      "(processing). Vertical acquisition, cleared without intervention.")),
             "kilde": kilde(("Melding Lerøy/Havfisk/Norway Seafoods 2016",
                             "Notification Lerøy/Havfisk/Norway Seafoods 2016"), MELDING_LEROY, 2016)},
        ],
    }
    return katalog, kjeder
