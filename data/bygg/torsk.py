"""Torskekjeden 2002–2025: fartøy(grupper) → kjøper, med observerte strømmer per lenke (issue #22, #7).

Kilde: Fiskeridirektoratets seddeldata (åpne data, NLOD), aggregert av torsk_aggreger.py.
Kjøpernavn fra Enhetsregisteret. Fra 2022 mangler kjøper-ID i det åpne uttrekket; kjøperen er da
avledet fra mottaksstasjonen og Fiskeridirektoratets kjøperregister (se torsk_aggreger.py).
Eksportleddet er ikke bygget: åpne data har ikke eksportør (se antakelsene).
"""

from __future__ import annotations

from collections import defaultdict

import pandas as pd

import torsk_aggreger
from felles import brreg_navn, dekning as dekningsgrad, kilde, navn_i_aar, rund, slug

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
        return "norway-seafoods", "Norway Seafoods / Aker Seafoods (Aker-sfæren)"
    if "NERGÅRD" in n:
        return "nergard", "Nergård"
    return None


def havfisk_konsern(aar: int) -> str | None:
    if aar >= 2016:
        return "Lerøy Seafood Group"
    if aar >= 2014:
        return "Aker-sfæren"
    return None


def les(aar: int) -> pd.DataFrame:
    d = torsk_aggreger.aggreger(aar).copy()
    d["vekt"] = d["vekt"].astype(float) / 1000.0  # tonn
    d["belop"] = d["belop"].astype(float)
    return d


def bygg_aar(aar: int, navn: dict[str, dict]) -> dict:
    d = les(aar)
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

    def selger(r) -> tuple[str, str]:
        if r["Fartøynasjonalitet gruppe"] != "Norske fartøy":
            return "import", "Utenlandske fartøy (import)"
        kode = r["Lengdegruppe (kode)"]
        if kode in LENGDE and r["Fartøyfylke"] in REGION:
            reg = REGION[r["Fartøyfylke"]]
            return f"kyst-{slug(reg)}-{kode}", f"Kystfartøy {LENGDE[kode]}, {reg}"
        if kode == "5":
            if r["Fartøy ID"] in egne:
                return f"fartoy-{r['Fartøy ID']}", f"{fart_navn[r['Fartøy ID']].title()} (fartøy-ID {r['Fartøy ID']})"
            rg = r["Redskap - hovedgruppe"] or "ukjent redskap"
            return f"hav-ovrige-{slug(rg)}", f"Øvrige fartøy 28 m og over, {rg.lower()}"
        return "norske-uten-fartoydata", "Norske fartøy uten lengde- eller fylkesopplysninger"

    nokkel = ["Fartøynasjonalitet gruppe", "Lengdegruppe (kode)", "Fartøyfylke", "Fartøy ID", "Redskap - hovedgruppe"]
    sel = d[nokkel].drop_duplicates()
    sel[["sid", "snavn"]] = sel.apply(lambda r: pd.Series(selger(r)), axis=1)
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
        return f"ovrige-{slug(reg)}", f"Øvrige kjøpere, {reg}", None

    kmap = {o: kjoper(o) for o in kj_vekt.index}
    d["kid"] = d["Mottaker ID"].map(lambda o: kmap[o][0] if o in kmap else "")

    # ---------------- aktører
    fdir_kilde = kilde("Fiskeridirektoratet, fangstdata (seddel) koblet med fartøydata, sluttsedler for torsk",
                       FDIR_FIL.format(aar=aar), aar,
                       "Rundvekt summert per aktør; andel av alle torskelandinger med sluttseddel i året.")
    s_andel = d.groupby(["sid", "snavn"]).vekt.sum().reset_index().sort_values("vekt", ascending=False)
    fartoy_aktorer = []
    gadus_ids = []
    for _, r in s_andel.iterrows():
        a = {"id": r["sid"], "navn": r["snavn"], "andel": rund(r["vekt"] / total)}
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
    kjoper_aktorer = []
    for kid, v in k_andel.items():
        a = {"id": kid, "navn": knavn[kid], "andel": rund(v / total)}
        if korg.get(kid):
            a["orgnr"] = korg[kid]
        if kid == "leroy" and aar >= 2016:
            a["konsern"] = "Lerøy Seafood Group"
        if kid == "norway-seafoods" and aar >= 2014:
            a["konsern"] = "Aker-sfæren"
        kjoper_aktorer.append(a)
    dekning = dekningsgrad(kjoper_aktorer)

    # ---------------- strømmer og tilgang
    st = d[d["kid"] != ""].groupby(["sid", "kid"]).vekt.sum().reset_index()
    strommer = [{"fra": r["sid"], "til": r["kid"], "volum": rund(r["vekt"], 3)}
                for _, r in st.sort_values(["sid", "kid"]).iterrows()]
    tilgang = []
    mottaker = "leroy" if aar >= 2016 else ("norway-seafoods" if aar >= 2014 else None)
    if mottaker and mottaker in k_andel.index:
        for g in gadus_ids:
            tilgang.append({
                "fra": g, "til": mottaker, "verdi": 1, "type": "eierbinding",
                "kilde": kilde(
                    "Melding Lerøy/Havfisk/Norway Seafoods 2016 og sjømatnotatet kap. 1 og 5", MELDING_LEROY, 2016,
                    "Eierbinding uten lukking: lenken er markert, ikke stengt. Fartøyet leverer også til andre "
                    "kjøpere (se strømmene). Før 2016 søsterselskaper i Aker-sfæren med leveringsarrangementer; "
                    "fra 2016 felles kontroll i Lerøy."),
            })

    belop = d["belop"].sum()
    avledet = rund(d.loc[d["avledet"] == 1, "vekt"].sum() / total, 3)
    if aar >= FORSTE_AVLEDET:
        kjoper_kilde = kilde(
            "Fiskeridirektoratet, fangstdata (seddel), mottaksstasjon; Fiskeridirektoratets kjøperregister "
            "(åpent API, NLOD); kjøpernavn fra Enhetsregisteret", FDIR_FIL.format(aar=aar), aar,
            "Mottaker ID er tom i det åpne uttrekket fra 2022. Kjøperen er avledet fra mottaksstasjonen "
            "(Mattilsynets godkjenningsnummer) via hovedenheten som står som eier av kjøpsstedet i kjøperregisteret "
            "(uttrekk desember 2026), ellers via kjøperen stasjonen hadde i 2019–2021. Fryselagre og terminaler "
            f"har mange kjøpere og er uobservert rest. Avledet andel av volumet: {avledet:.1%}. "
            "Markedsstørrelse = sum «Beløp for fisker» for alle torskesedler i året.")
    else:
        kjoper_kilde = kilde(
            "Fiskeridirektoratet, fangstdata (seddel); kjøpernavn fra Enhetsregisteret",
            FDIR_FIL.format(aar=aar), aar,
            "Mottaker ID (orgnr) slått opp i Enhetsregisteret med navnet som gjaldt i året. "
            "Markedsstørrelse = sum «Beløp for fisker» for alle torskesedler i året.")
    kjede = {
        "id": ID,
        "navn": "Torsk: fartøy → kjøper",
        "beskrivelse": ("Førstehåndsomsetning av torsk i Norge: fartøy og fartøygrupper som lander, og kjøperne "
                        "(fiskemottak, foredlere, eksportører) som tar imot. Strømmene er observert per seddel."),
        "aar": aar,
        "ledd": [
            {
                "id": "fartoy",
                "navn": "Fartøy",
                "marked": ("Landinger av torsk og nordøstarktisk torsk i Norge med sluttseddel, alle redskap, "
                           "norske og utenlandske fartøy, rundvekt"),
                "aktorer": fartoy_aktorer,
                "malegrunnlag": "volum",
                "dekningsgrad": dekningsgrad(fartoy_aktorer),
                "konkurranseform": "ukjent",
                "kilde": fdir_kilde,
            },
            {
                "id": "kjoper",
                "navn": "Kjøper (mottak)",
                "marked": "Kjøp av torsk i førstehånd i Norge (sluttsedler), rundvekt",
                "aktorer": kjoper_aktorer,
                "malegrunnlag": "volum",
                "dekningsgrad": rund(dekning),
                "restantakelse": "som_observert",
                "konkurranseform": "logit",
                "parameter": ALFA,
                "markedsstorrelseMnok": rund(belop / 1e6, 1),
                "kilde": kjoper_kilde,
            },
        ],
        "leddpar": [{"t": 0, "tilgang": tilgang, "strommer": strommer,
                     "strommerDekning": rund(sum(x["volum"] for x in strommer) / total, 4)}],
        "kilder": [
            kilde("Fiskeridirektoratet, åpne data: fangstdata (seddel) koblet med fartøydata (NLOD)", FDIR_URL, aar),
            kilde("Brønnøysundregistrene, Enhetsregisteret (åpent API)", BRREG_URL),
        ] + ([
            kilde("Fiskeridirektoratet, kjøperregisteret (åpent API, NLOD): kjøpssteder med godkjenningsnummer og "
                  "organisasjonsnummer", KJOPERREG_URL, "2026-12"),
        ] if aar >= FORSTE_AVLEDET else []) + [
            kilde("K-analyse av norsk torskekjede (sjømatnotatet)", None, "2026-08",
                  f"{SJOMAT_NOTAT}; α̂ og Lerøy/Havfisk-identifikasjonen"),
            kilde("Melding Lerøy/Havfisk/Norway Seafoods 2016 (offentlig versjon)", MELDING_LEROY, 2016),
        ],
        "antakelser": antakelser(aar, total, dekning, avledet),
    }
    return kjede


def antakelser(aar: int, total: float, dekning: float, avledet: float = 0.0) -> list[str]:
    a = [
        "Utvalg: Art - FDIR ∈ {Torsk, Nordøstarktisk torsk}, dokumenttype sluttseddel, rundvekt > 0. "
        "Andelene er rundvekt; teorien forutsetter volum, og alt landet volum regnes som videreført.",
        f"Totalt {total / 1000:.1f} kt i {aar}. Andelene på begge ledd er regnet mot dette totalvolumet.",
        "Aktør på fartøyleddet er ikke konsern: kystfartøy (under 28 m) er slått sammen per region × lengdegruppe, "
        "fordi eierdata (rederi) ikke finnes i det åpne uttrekket. Fartøy 28 m og over er egne aktører når de har "
        f"minst {FARTOY_TERSKEL:.1%} av årets landinger; mindre havfiskefartøy er slått sammen per redskapsgruppe.",
        "Fylkene er harmonisert til regionene fra 2020 (f.eks. Troms og Finnmark samlet) for hele perioden, "
        "slik at fartøygruppene er sammenlignbare over år.",
        "Utenlandske fartøys landinger i Norge er importaktøren på fartøyleddet.",
        f"Kjøperleddet: de {KJOPER_MAKS} største kjøperne (konsern der det er slått sammen) er egne aktører; "
        "resten er slått sammen til «Øvrige kjøpere» per region der kjøperen kjøpte mest torsk.",
        "Kjøpere er juridiske enheter (orgnr). Konsernsammenslåing er bare gjort for Lerøy-systemet (navn med "
        "Lerøy, Norway Seafoods eller Aker Seafoods; fra 2016 samlet i Lerøy Seafood Group, før 2016 er Norway "
        "Seafoods/Aker Seafoods egen aktør) og Nergård. Andre konsern er ikke konsolidert.",
        f"Sedler uten kjøper-ID er uobservert rest på kjøperleddet (dekningsgrad {dekning:.3f}); antatt fordelt "
        "som de observerte (restantakelse som_observert). Strømmer finnes bare for sedler med kjøper-ID.",
        "Havfisk er bare representert ved de tre GADUS-trålerne (navneidentifisert som i sjømatnotatet); resten "
        "av Havfisk-flåten er ikke koblet. Eierbindingen GADUS → Lerøy (fra 2016) og GADUS → Norway Seafoods "
        "(2014–2015, Aker-sfæren) er markert med verdi 1 (ikke stengt), fordi strømmene viser leveranser også "
        "til andre kjøpere. Eierforhold før 2014 er ikke kontrollert og ikke markert.",
        "Konkurranseform: fartøyleddet er satt til ukjent, fordi kvantum er bestemt av kvoter og prisgulvet av "
        "salgslagenes minstepris. Kjøperleddet er logit med α = 0,047–0,127 per kr/kg (sentralt 0,087), ±1 SE "
        "rundt OLS-estimatet for fersk torsk sløyd uten hode i Råfisklagets distrikt 2014–2018 (sjømatnotatet "
        "kap. 6.1). Estimatet gjelder kystflåtens kjøpervalg og overføres her til hele leddet og alle år.",
        "Eksportleddet er ikke bygget. SSBs åpne utenrikshandel (tabell 08801 og bulkfila) gir eksport per "
        "varenummer og land, men ikke per eksportør. Eksport per foretak finnes bare i tolldeklarasjonene "
        "(Tolletaten/SSB), som er søknadspliktige mikrodata. Sjømatrådets åpne rapporter gir marked og "
        "produktform, ikke eksportør. Meldingen Lerøy/Havfisk 2016 har ingen eksportørandeler. Det finnes "
        "altså ingen åpne eksportørandeler å bygge leddet på.",
    ]
    if aar >= FORSTE_AVLEDET:
        a.append(
            f"Kjøper-ID mangler i det åpne uttrekket fra 2022. Kjøperen er avledet fra mottaksstasjonen for "
            f"{avledet:.1%} av volumet: stasjonens godkjenningsnummer slås opp i Fiskeridirektoratets kjøperregister "
            "(eier = hovedenhetens orgnr, slik registeret står i desember 2026), ellers brukes kjøperen stasjonen "
            "hadde i 2019–2021 når én kjøper hadde minst 90 % av volumet der. Fryselagre og terminaler (stasjoner "
            "nr. 9000–9999 og kjøpsstedtype fryselager) tar imot frosne landinger for mange kjøpere og blir "
            "uobservert rest; de hadde om lag 42 % av volumet i 2021. Kontroll mot 2021, der kjøper-ID finnes: "
            "med historikk fra 2018–2020 gir avledningen riktig kjøper for 96,5 % av det avledede volumet og "
            "dekker 44 % av alt volum. Eierskifter etter 2021 som ikke står i registeret, er ikke fanget.")
        a.append(
            "Fordi resten er de frosne landingene til fryselager (i hovedsak havfiskeflåten og handelshus), er "
            "restantakelsen som_observert svakere fra 2022 enn før: resten er ikke et tilfeldig utvalg. "
            "Kjøperleddet 2022–2025 er derfor ikke direkte sammenlignbart med 2002–2021.")
    if aar <= 2006:
        a.append("Kjøper-ID mangler for en vesentlig del av sedlene i de første årene (38 % av volumet i 2002), "
                 "også for utenlandske fartøy. Dekningsgraden på kjøperleddet er derfor lav disse årene.")
    if aar == 2016:
        a.append("2016 er oppkjøpsåret (Lerøy overtok Havfisk og Norway Seafoods i løpet av året); hele året er "
                 "regnet med Lerøy som konsern.")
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
              f"{len(kjeder[-1]['ledd'][1]['aktorer'])} kjøperaktører", flush=True)
    katalog = {
        "id": ID,
        "navn": "Torsk: fartøy → kjøper",
        "beskrivelse": ("Førstehåndsomsetning av torsk 2002–2025 fra Fiskeridirektoratets seddeldata. Eneste kjede "
                        "med observerte strømmer per lenke. Fra 2022 mangler kjøper-ID i det åpne uttrekket; "
                        "kjøperen er da avledet fra mottaksstasjonen for om lag halvparten av volumet."),
        "hendelser": [
            {"aar": 2016, "tekst": "Lerøy Seafood Group kjøper Havfisk (trålrederi) og Norway Seafoods (foredling). "
                                   "Vertikalt oppkjøp, klarert uten inngrep.",
             "kilde": kilde("Melding Lerøy/Havfisk/Norway Seafoods 2016", MELDING_LEROY, 2016)},
        ],
    }
    return katalog, kjeder
