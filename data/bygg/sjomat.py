"""Sjømatkjeder per art 2002–2025: fartøy(grupper) → kjøper, med observerte strømmer per lenke.

Én nasjonal kjede per art (hyse, sei, makrell, sild), bygget som torskekjeden, men uten
eksportledd: alle strømmene er observert på sluttseddel. Kilde: Fiskeridirektoratets seddeldata
(åpne data, NLOD), aggregert av torsk_aggreger.py med arten som parameter. Kjøpernavn fra
Enhetsregisteret. Fra 2022 er kjøperen avledet fra mottaksstasjonen, som for torsk.
Bakgrunn og kartlegging: docs/forskning/sluttsedler_datagrunnlag.md.
"""

from __future__ import annotations

import re
from collections import defaultdict
from dataclasses import dataclass

import pandas as pd

import torsk_aggreger
from felles import antakelser as tospraklige_antakelser
from felles import (brreg_navn, dekning as dekningsgrad, en_pst, kilde, navn_i_aar, nb_pst, rund, slug, to)
from torsk import LAGER_ORGNR, lager_antakelse, uten_lager
from torsk import (BRREG_URL, FDIR_FIL, FDIR_URL, FARTOY_TERSKEL, KJOPERREG_URL, LENGDE, LENGDE_EN, REDSKAP_EN,
                   REGION, konsern_kjoper, region_en)

AAR = list(range(2002, 2026))
FORSTE_AVLEDET = torsk_aggreger.FORSTE_AVLEDET
KJOPER_MAKS = 180  # de største kjøperne blir egne aktører; resten slås sammen per region (som torsk)
NOTAT = "docs/forskning/sluttsedler_datagrunnlag.md"
# Kjøpere vises med navn bare når navnet har en selskapsform (AS, ASA, SA osv.) eller er et kuratert konsern.
# Andre er trolig enkeltpersonforetak med personnavn; de slås sammen med «Øvrige kjøpere» i regionen.
SELSKAPSFORM = re.compile(r"\b(AS|ASA|DA|ANS|SA|BA|KS|NUF|AB|LTD|GMBH|OY|APS|BV|SL|SIL|INC|LLC)\b", re.I)
NAVN_EN_KONSERN = {"norway-seafoods": "Norway Seafoods / Aker Seafoods (Aker group)"}


@dataclass(frozen=True)
class Art:
    ID: str
    navn: tuple[str, str]          # artsnavn i tekst (nb, en), små bokstaver
    tittel: tuple[str, str]        # artsnavn i kjedenavnet (nb, en)
    utvalg: str                    # «Art - FDIR»-verdiene, som tekst
    gruppe: str                    # hvitfisk, pelagisk eller skalldyr (brukes i beskrivelsen)

    # ------------------------------------------------------------------ tekster
    @property
    def kjedenavn(self) -> tuple[str, str]:
        return (f"{self.tittel[0]}: fartøy → kjøper", f"{self.tittel[1]}: vessel → buyer")

    def beskrivelse(self) -> tuple[str, str]:
        n, e = self.navn
        return (f"Førstehåndsomsetning av {n} 2002–2025 fra Fiskeridirektoratets seddeldata, med observerte "
                "strømmer per lenke (fartøy → kjøper). Fartøyene er gruppert etter region, lengde og redskap; "
                "store havfiskefartøy er egne aktører. Fra 2022 mangler kjøper-ID i det åpne uttrekket; kjøperen er "
                "da avledet fra mottaksstasjonen og anslått for fryselagre og terminaler.",
                f"First-hand sales of {e} in Norway 2002–2025 from the Directorate of Fisheries' sales notes, with "
                "observed flows per link (vessel → buyer). The vessels are grouped by region, length and gear; large "
                "deep-sea vessels are separate firms. From 2022 the open extract lacks the buyer ID; the buyer is "
                "then derived from the receiving station and estimated for cold stores and terminals.")

    # ------------------------------------------------------------------ bygging
    def bygg(self) -> tuple[dict, list[dict]]:
        alle: set[str] = set()
        for aar in AAR:
            alle |= set(torsk_aggreger.aggreger(aar, self.ID)["Mottaker ID"])
        navn = brreg_navn(sorted(alle - {""}))
        kjeder = []
        for aar in AAR:
            kjeder.append(self.bygg_aar(aar, navn))
            print(f"  {self.ID} {aar}: {len(kjeder[-1]['ledd'][0]['aktorer'])} fartøyaktører, "
                  f"{len(kjeder[-1]['ledd'][1]['aktorer'])} kjøperaktører", flush=True)
        nb, _ = self.beskrivelse()
        return {"id": self.ID, "navn": self.kjedenavn[0], "beskrivelse": nb, "hendelser": []}, kjeder

    def bygg_aar(self, aar: int, navn: dict[str, dict]) -> dict:
        d = torsk_aggreger.aggreger(aar, self.ID).copy()
        d["vekt"] = d["vekt"].astype(float) / 1000.0  # tonn
        d["belop"] = d["belop"].astype(float)
        d["lager"] = d["Mottaker ID"].isin(LAGER_ORGNR).astype(int)
        d = uten_lager(d)
        lagerandel = float(d.loc[d["lager"] == 1, "vekt"].sum() / d["vekt"].sum())
        total = d["vekt"].sum()
        norsk = d["Fartøynasjonalitet gruppe"] == "Norske fartøy"
        lg = d["Lengdegruppe (kode)"]

        # ---------------- ledd 1: fartøy og fartøygrupper (som torsk)
        hav = d[norsk & (lg == "5")]
        fart_navn = (hav.groupby(["Fartøy ID", "Fartøynavn"]).vekt.sum().reset_index().sort_values("vekt")
                     .drop_duplicates("Fartøy ID", keep="last").set_index("Fartøy ID")["Fartøynavn"])
        fart_vekt = hav.groupby("Fartøy ID").vekt.sum()
        egne = set(fart_vekt[fart_vekt / total >= FARTOY_TERSKEL].index) - {""}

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
                    fn = fart_navn[r["Fartøy ID"]].title()
                    return (f"fartoy-{r['Fartøy ID']}", f"{fn} (fartøy-ID {r['Fartøy ID']})",
                            f"{fn} (vessel ID {r['Fartøy ID']})")
                rg = r["Redskap - hovedgruppe"] or "ukjent redskap"
                return (f"hav-ovrige-{slug(rg)}", f"Øvrige fartøy 28 m og over, {rg.lower()}",
                        f"Other vessels 28 m and over, {REDSKAP_EN.get(rg.lower(), rg.lower())}")
            return ("norske-uten-fartoydata", "Norske fartøy uten lengde- eller fylkesopplysninger",
                    "Norwegian vessels without length or county data")

        nokkel = ["Fartøynasjonalitet gruppe", "Lengdegruppe (kode)", "Fartøyfylke", "Fartøy ID",
                  "Redskap - hovedgruppe"]
        sel = d[nokkel].drop_duplicates()
        sel[["sid", "snavn", "snavn_en"]] = sel.apply(lambda r: pd.Series(selger(r)), axis=1)
        d = d.merge(sel, on=nokkel, how="left")

        # ---------------- ledd 2: kjøpere
        kj = d[d["Mottaker ID"] != ""]
        kj_vekt = kj.groupby("Mottaker ID").vekt.sum()
        kj_region = (kj.assign(reg=kj["Landingsfylke"].map(REGION).fillna("ukjent region"))
                     .groupby(["Mottaker ID", "reg"]).vekt.sum().reset_index()
                     .sort_values("vekt").drop_duplicates("Mottaker ID", keep="last").set_index("Mottaker ID")["reg"])
        navn_en: dict[str, str] = dict(NAVN_EN_KONSERN)
        info: dict[str, tuple[str, str, str | None]] = {}
        for o in kj_vekt.index:
            nv = navn_i_aar(navn.get(o, {}), aar)
            ks = konsern_kjoper(nv, aar) if nv else None
            if ks:
                info[o] = (ks[0], ks[1], None)
            else:
                info[o] = (f"k-{o}", nv.title() if nv else f"Kjøper {o}", o)
                if not nv:
                    navn_en[f"k-{o}"] = f"Buyer {o}"
        enhetvekt: dict[str, float] = defaultdict(float)
        for o, v in kj_vekt.items():
            enhetvekt[info[o][0]] += v
        navngitt = {kid for kid, knavn, orgnr in info.values() if orgnr is None or SELSKAPSFORM.search(knavn)}
        topp = set(sorted(enhetvekt.keys() & navngitt, key=enhetvekt.get, reverse=True)[:KJOPER_MAKS])

        def kjoper(o: str) -> tuple[str, str, str | None]:
            kid, knavn, orgnr = info[o]
            if kid in topp:
                return kid, knavn, orgnr
            reg = kj_region[o]
            navn_en[f"ovrige-{slug(reg)}"] = f"Other buyers, {region_en(reg)}"
            return f"ovrige-{slug(reg)}", f"Øvrige kjøpere, {reg}", None

        kmap = {o: kjoper(o) for o in kj_vekt.index}
        d["kid"] = d["Mottaker ID"].map(lambda o: kmap[o][0] if o in kmap else "")

        # ---------------- aktører
        n_nb, n_en = self.navn
        fdir_kilde = kilde((f"Fiskeridirektoratet, fangstdata (seddel) koblet med fartøydata, sluttsedler for {n_nb}",
                            "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes) linked with "
                            f"vessel data, final sales notes for {n_en}"),
                           FDIR_FIL.format(aar=aar), aar,
                           (f"Rundvekt summert per aktør; andel av alle landinger av {n_nb} med sluttseddel i året.",
                            f"Round weight summed per firm; share of all landings of {n_en} with a final sales note "
                            "in the year."))
        fartoy_aktorer = []
        for _, r in (d.groupby(["sid", "snavn", "snavn_en"]).vekt.sum().reset_index()
                     .sort_values("vekt", ascending=False).iterrows()):
            a = {"id": r["sid"], "navn": r["snavn"]}
            if r["snavn_en"] != r["snavn"]:
                a["navnEn"] = r["snavn_en"]
            a["andel"] = rund(r["vekt"] / total)
            if r["sid"] == "import":
                a["import"] = True
            fartoy_aktorer.append(a)

        k_andel = d[d["kid"] != ""].groupby("kid").vekt.sum().sort_values(ascending=False)
        knavn = {v[0]: v[1] for v in kmap.values()}
        korg = {v[0]: v[2] for v in kmap.values()}
        k_fordelt = d[(d["kid"] != "") & (d["fordelt"] == 1)].groupby("kid").vekt.sum()
        kjoper_aktorer = []
        for kid, v in k_andel.items():
            a = {"id": kid, "navn": knavn[kid]}
            if kid in navn_en:
                a["navnEn"] = navn_en[kid]
            a["andel"] = rund(v / total)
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
                    (f"{nb_pst(f)} av aktørens volum er fordelt fra fryselagre og terminaler etter hvem som kjøpte "
                     "fra samme fartøy og stasjon i 2019–2021; resten er avledet fra mottaksstasjonen. Ikke observert.",
                     f"{en_pst(f)} of the firm’s volume is distributed from cold stores and terminals according to "
                     "who bought from the same vessel and station in 2019–2021; the rest is derived from the "
                     "receiving station. Not observed."))
            if kid == "leroy" and aar >= 2016:
                a["konsern"] = "Lerøy Seafood Group"
            kjoper_aktorer.append(a)
        dekning = dekningsgrad(kjoper_aktorer)

        # ---------------- strømmer: bare observert eller avledet kjøper, ikke det fordelte volumet
        st = d[(d["kid"] != "") & (d["fordelt"] == 0)].groupby(["sid", "kid"]).vekt.sum().reset_index()
        strommer = [{"fra": r["sid"], "til": r["kid"], "volum": rund(r["vekt"], 3)}
                    for _, r in st.sort_values(["sid", "kid"]).iterrows()]

        belop = d["belop"].sum()
        avledet = rund(d.loc[d["avledet"] == 1, "vekt"].sum() / total, 3)
        fordelt = rund(d.loc[d["fordelt"] == 1, "vekt"].sum() / total, 3)
        storrelse = (f"Markedsstørrelse = sum «Beløp for fisker» for alle sedler for {n_nb} i året.",
                     f"Market size = sum of “Beløp for fisker” (amount paid to the fisher) for all sales notes for "
                     f"{n_en} in the year.")
        if avledet > 0:
            kjoper_kilde = kilde(
                ("Fiskeridirektoratet, fangstdata (seddel), mottaksstasjon; Fiskeridirektoratets kjøperregister "
                 "(åpent API, NLOD); kjøpernavn fra Enhetsregisteret",
                 "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes), receiving station; the "
                 "directorate’s buyer register (open API, NLOD); buyer names from Enhetsregisteret (Central "
                 "Coordinating Register for Legal Entities)"), FDIR_FIL.format(aar=aar), aar,
                (f"Kjøperen er avledet fra mottaksstasjonen for {nb_pst(avledet)} av volumet; {nb_pst(fordelt)} er "
                 "fordelt fra fryselagre og terminaler (anslag). " + storrelse[0],
                 f"The buyer is derived from the receiving station for {en_pst(avledet)} of the volume; "
                 f"{en_pst(fordelt)} is distributed from cold stores and terminals (estimate). " + storrelse[1]))
        else:
            kjoper_kilde = kilde(
                ("Fiskeridirektoratet, fangstdata (seddel); kjøpernavn fra Enhetsregisteret",
                 "Fiskeridirektoratet (Directorate of Fisheries), catch data (sales notes); buyer names from "
                 "Enhetsregisteret (Central Coordinating Register for Legal Entities)"),
                FDIR_FIL.format(aar=aar), aar,
                ("Mottaker ID (orgnr) slått opp i Enhetsregisteret med navnet som gjaldt i året. " + storrelse[0],
                 "The recipient ID (organisation number) looked up in Enhetsregisteret with the name that applied in "
                 "the year. " + storrelse[1]))

        return {
            "id": self.ID,
            **to(navn=self.kjedenavn,
                 beskrivelse=(f"Førstehåndsomsetning av {n_nb} i Norge: fartøy og fartøygrupper som lander, og "
                              "kjøperne (fiskemottak, foredlere, fabrikker, eksportører) som tar imot. Strømmene er "
                              "observert per seddel.",
                              f"First-hand sales of {n_en} in Norway: the vessels and vessel groups that land, and the "
                              "buyers (receiving stations, processors, plants, exporters) that receive the catch. The "
                              "flows are observed per sales note.")),
            "aar": aar,
            "ledd": [
                {
                    "id": "fartoy",
                    **to(navn=("Fartøy", "Vessel"),
                         marked=(f"Landinger av {n_nb} i Norge med sluttseddel, alle redskap, norske og utenlandske "
                                 "fartøy, rundvekt",
                                 f"Landings of {n_en} in Norway with a final sales note, all gear, Norwegian and "
                                 "foreign vessels, round weight")),
                    "aktorer": fartoy_aktorer,
                    "malegrunnlag": "volum",
                    "dekningsgrad": dekningsgrad(fartoy_aktorer),
                    "konkurranseform": "ukjent",
                    "kilde": fdir_kilde,
                },
                {
                    "id": "kjoper",
                    **to(navn=("Kjøper (mottak)", "Buyer (receiving station)"),
                         marked=(f"Kjøp av {n_nb} i førstehånd i Norge (sluttsedler), rundvekt",
                                 f"First-hand purchases of {n_en} in Norway (final sales notes), round weight")),
                    "aktorer": kjoper_aktorer,
                    "malegrunnlag": "volum",
                    "dekningsgrad": rund(dekning),
                    "restantakelse": "som_observert",
                    "konkurranseform": "ukjent",
                    "markedsstorrelseMnok": rund(belop / 1e6, 1),
                    "kilde": kjoper_kilde,
                },
            ],
            "leddpar": [{"t": 0, "tilgang": [], "strommer": strommer,
                         "strommerDekning": rund(sum(x["volum"] for x in strommer) / total, 4)}],
            "kilder": [
                kilde(("Fiskeridirektoratet, åpne data: fangstdata (seddel) koblet med fartøydata (NLOD)",
                       "Fiskeridirektoratet (Directorate of Fisheries), open data: catch data (sales notes) linked "
                       "with vessel data (NLOD)"), FDIR_URL, aar),
                kilde(("Brønnøysundregistrene, Enhetsregisteret (åpent API)",
                       "Brønnøysundregistrene (Brønnøysund Register Centre), Enhetsregisteret (open API)"), BRREG_URL),
            ] + ([
                kilde(("Fiskeridirektoratet, kjøperregisteret (åpent API, NLOD): kjøpssteder med godkjenningsnummer "
                       "og organisasjonsnummer",
                       "Fiskeridirektoratet (Directorate of Fisheries), buyer register (open API, NLOD): purchase "
                       "sites with approval number and organisation number"), KJOPERREG_URL, "2026-12"),
            ] if aar >= FORSTE_AVLEDET else []) + [
                kilde(("Kartlegging av sluttseddeldataene (Kindex, forskningsnotat)",
                       "Survey of the sales-note data (Kindex, research note)"), None, "2026-12", (NOTAT, NOTAT)),
            ],
            **tospraklige_antakelser(self.antakelser(aar, total, dekning, avledet, fordelt)
                                     + ([lager_antakelse(lagerandel)] if lagerandel > 0 else [])),
        }

    def antakelser(self, aar: int, total: float, dekning: float, avledet: float,
                   fordelt: float) -> list[tuple[str, str]]:
        n_nb, n_en = self.navn
        a = [
            (f"Utvalg: Art - FDIR ∈ {{{self.utvalg}}}, dokumenttype sluttseddel, rundvekt > 0. Andelene er "
             "rundvekt; teorien forutsetter volum, og alt landet volum regnes som videreført.",
             f"Selection: Art - FDIR ∈ {{{self.utvalg}}}, document type final sales note, round weight > 0. The "
             "shares are round weight; the theory assumes volume, and all landed volume is counted as passed on."),
            (f"Totalt {total / 1000:.1f} kt i {aar}. Andelene på begge ledd er regnet mot dette totalvolumet.",
             f"In total {total / 1000:.1f} kt in {aar}. The shares at both stages are computed against this total "
             "volume."),
            ("Aktør på fartøyleddet er ikke rederi eller konsern: kystfartøy (under 28 m) er slått sammen per region × "
             "lengdegruppe, fordi eierdata ikke finnes i det åpne uttrekket. Fartøy 28 m og over er egne aktører når "
             f"de har minst {FARTOY_TERSKEL:.1%} av årets landinger; mindre havfiskefartøy er slått sammen per "
             "redskapsgruppe. Fylkene er harmonisert til regionene fra 2020. Utenlandske fartøy er importaktøren.",
             "A firm at the vessel stage is not a shipowner or group: coastal vessels (under 28 m) are pooled per "
             "region × length group, because ownership data are not in the open extract. Vessels of 28 m and over "
             f"are separate firms when they have at least {FARTOY_TERSKEL:.1%} of the year’s landings; smaller "
             "deep-sea vessels are pooled per gear group. The counties are harmonised to the regions from 2020. "
             "Foreign vessels are the import firm."),
            ("Fordi kystfartøyene er gruppert, er fartøyleddet mindre konsentrert i virkeligheten enn tallene viser, "
             "og strømmene viser grupper, ikke enkeltbåter. Kjøpermøtt konsentrasjon per båt er derfor ikke synlig "
             f"her; se {NOTAT}.",
             "Because the coastal vessels are grouped, the vessel stage is less concentrated in reality than the "
             "figures show, and the flows show groups, not single boats. Buyer-facing concentration per boat is "
             f"therefore not visible here; see {NOTAT}."),
            (f"Kjøperleddet: de {KJOPER_MAKS} største kjøperne er egne aktører; resten er slått sammen til «Øvrige "
             f"kjøpere» per region der kjøperen kjøpte mest {n_nb}. Kjøpere er juridiske enheter (orgnr). Bare "
             "Lerøy-systemet og Nergård er slått sammen til konsern, som i torskekjeden; andre konsern er ikke "
             "konsolidert, så kjøperleddet kan være mer konsentrert enn tallene viser. Kjøpere uten selskapsform i "
             "navnet (trolig enkeltpersonforetak) vises ikke med navn, men inngår i «Øvrige kjøpere».",
             f"Buyer stage: the {KJOPER_MAKS} largest buyers are separate firms; the rest are pooled into “Other "
             f"buyers” per region where the buyer bought the most {n_en}. Buyers are legal entities (organisation "
             "numbers). Only the Lerøy system and Nergård are merged into groups, as in the cod chain; other groups "
             "are not consolidated, so the buyer stage may be more concentrated than the figures show. Buyers without a "
             "company form in the name (probably sole proprietorships) are not shown by name but are part of “Other "
             "buyers”."),
            (f"Sedler uten kjøper-ID er uobservert rest på kjøperleddet (dekningsgrad {dekning:.3f}); antatt fordelt "
             "som de observerte. Strømmer finnes bare for sedler med kjøper-ID eller avledet kjøper.",
             f"Sales notes without a buyer ID are the unobserved residual at the buyer stage (coverage {dekning:.3f}); "
             "assumed to be distributed like the observed. Flows exist only for sales notes with a buyer ID or a "
             "derived buyer."),
            ("Konkurranseform: satt til ukjent på begge ledd. Kvantum er bestemt av kvoter og prisgulvet av "
             "salgslagenes minstepris, og det finnes ikke et estimat for kjøpernes priselastisitet for denne arten. "
             "Markupgulv vises derfor ikke.",
             "Form of competition: set to unknown at both stages. Quantity is set by quotas and the price floor by "
             "the sales organisations’ minimum price, and there is no estimate of the buyers’ price elasticity for "
             "this species. Markup floors are therefore not shown."),
        ]
        if avledet > 0:
            a.append((
                f"Kjøper-ID mangler i det åpne uttrekket fra 2022. Kjøperen er avledet fra mottaksstasjonen for "
                f"{avledet:.1%} av volumet, med samme regler som i torskekjeden: stasjonens godkjenningsnummer slås "
                "opp i Fiskeridirektoratets kjøperregister, ellers brukes kjøperen stasjonen hadde i 2019–2021 for "
                "denne arten når én kjøper hadde minst 90 % av volumet der. En kontroll over alle arter, der kartet "
                "ble bygd på 2018 og prøvd på 2019–2021, ga riktig kjøper for 94–97 % av verdien på "
                f"enkeltkjøperstasjoner ({NOTAT}).",
                f"The buyer ID is missing in the open extract from 2022. The buyer is derived from the receiving "
                f"station for {avledet:.1%} of the volume, with the same rules as in the cod chain: the station’s "
                "approval number is looked up in the buyer register of Fiskeridirektoratet (Directorate of "
                "Fisheries); otherwise the buyer the station had in 2019–2021 for this species is used when one buyer "
                "had at least 90% of the volume there. A check over all species, with the map built on 2018 and "
                "tested on 2019–2021, gave the right buyer for 94–97% of the value at single-buyer stations "
                f"({NOTAT})."))
        if fordelt > 0:
            a.append((
                f"ANSLAG: fryselagre, terminaler og flerkjøperstasjoner ({nb_pst(fordelt, 1)} av volumet) har ingen "
                "observert kjøper. Volumet er fordelt på kjøpere etter kjøperfordelingen i 2019–2021 (samme fartøy og "
                "stasjon, ellers samme fartøy, ellers samme stasjon, ellers samme fartøygruppe). Det fordelte volumet "
                "teller i kjøpernes andeler, men gir ingen strømmer.",
                f"ESTIMATE: cold stores, terminals and multi-buyer stations ({en_pst(fordelt, 1)} of the volume) have "
                "no observed buyer. The volume is distributed over buyers by the buyer distribution in 2019–2021 "
                "(same vessel and station, otherwise same vessel, otherwise same station, otherwise same vessel "
                "group). The distributed volume counts in the buyers’ shares but gives no flows."))
        return a


ARTER = [
    Art("hyse", ("hyse", "haddock"), ("Hyse", "Haddock"), "Hyse, Nordøstarktisk hyse", "hvitfisk"),
    Art("sei", ("sei", "saithe"), ("Sei", "Saithe"), "Sei", "hvitfisk"),
    Art("makrell", ("makrell", "mackerel"), ("Makrell", "Mackerel"), "Makrell", "pelagisk"),
    Art("sild", ("sild", "herring"), ("Sild", "Herring"),
        "Norsk vårgytende sild, Nordsjøsild, Skagerraksild, Fjordsild", "pelagisk"),
]
# Kongekrabbe er vurdert og utelatt: nesten hele flåten er små kystbåter i én region, så fartøygruppene gir et
# fartøyledd som ser konsentrert ut (HHI om lag 0,7) selv om det er svært spredt.
MODULER = {a.ID: a for a in ARTER}
ENGELSK = {a.ID: (a.kjedenavn[1], a.beskrivelse()[1]) for a in ARTER}
