"""Kjøttkjeden 2015–2025: bonde → slakteri → foredling → dagligvarekjede (issue #24, #9).

Rødt kjøtt og gris (storfe, småfe, gris). Tidsserien leses fra data/kjott_tidsserie.csv, som er skrevet
av fra Animalias «Kjøttets tilstand» (utgavene 2016–2026) og Landbruksdirektoratets markedsrapporter
(2018–2025) med side og tabell per tall. Faste tall (husdyrbruk, foredling, Nordfjord Kjøtt) leses fra
data/andelsanslag.csv. Kjedeleddet bruker dagligvareseriens kjedeandeler for samme år.

Slakterileddet: Norturas andel av avregnet volum (offisiell), de private slakteriene anslått fra antall
dyr per dyreslag vektet med norsk produksjon per dyreslag, og import (Ldir, kapittel 2) som egen aktør.
"""

from __future__ import annotations

import csv
import re
from collections import defaultdict

import dagligvare
from felles import DATA, antakelser, dekning, kilde, les_andelsanslag, rad_kilde, rund, tall, to

ID = "kjott"
AAR = list(range(2015, 2026))

RURALIS = "https://ruralis.no/wp-content/uploads/2025/07/arbeidsnotat-1-kjottsektor-i-endring-1.pdf"
MENON = "https://menon.no/uploads/images/2022-67-EMV-og-aktorene-i-dagligvareverdikjeden-2.pdf"
V2014_13 = "https://konkurransetilsynet.no/wp-content/uploads/2018/08/2014-0073-204-offentlig-versjon-av-v2014-13.pdf"
ANIMALIA = "https://animalia.no/statistikk/kjottets-tilstand"
ANIMALIA_2026 = ("https://animalia.no/assets/craft-cloud-uploads/documents/Kjottets-tilstand/"
                 "kjottets-tilstand-26-v2.pdf")
LDIR = "https://www.landbruksdirektoratet.no/nb/nyhetsrom/rapporter"

ARTER = ("storfe", "gris", "sau")
# Slakterikonsern i Animalias tabell som blir egne aktører (id, navn). «Andre» er uobservert rest.
PRIVATE = [("fatland", "Fatland"), ("furuseth", "Furuseth"), ("prima", "Prima"),
           ("midt-norge", "Midt-Norge Slakteri"), ("kval", "Kvål/Eidsmo Dullum"), ("horns", "Horns Slakteri"),
           ("nordfjord", "Nordfjord Kjøtt")]
NAVN_I_CSV = {"fatland": "Fatland", "furuseth": "Furuseth", "prima": "Prima", "midt-norge": "Midt-Norge Slakteri",
              "kval": "Kvål/Eidsmo Dullum", "horns": "Horns Slakteri", "nordfjord": "Nordfjord Kjøtt"}
KONSERN = {"nortura": "Nortura", "fatland": "Fatland", "furuseth": "Furuseth", "nordfjord": "Nordfjord Kjøtt"}

# Engelsk utgave av tekstene i kjøttradene i data/andelsanslag.csv (dokument, opprinnelig_kilde, merknad).
ANDELSANSLAG_EN = {
    "Kjøttets tilstand 2026, figur 5.4.a": "Kjøttets tilstand 2026, figure 5.4.a",
    "Kjøttets tilstand 2026, figur 5.4.a (PDF s. 73)": "Kjøttets tilstand 2026, figure 5.4.a (PDF p. 73)",
    "Kjøttets tilstand 2026, tabell 5.1.1": "Kjøttets tilstand 2026, table 5.1.1",
    "Kjøttets tilstand 2026, tabell 5.1.1 (PDF s. 67)": "Kjøttets tilstand 2026, table 5.1.1 (PDF p. 67)",
    "Kjøttets tilstand 2026, tabell 5.3.2": "Kjøttets tilstand 2026, table 5.3.2",
    "Kjøttets tilstand 2026, tabell 5.3.2 (PDF s. 73)": "Kjøttets tilstand 2026, table 5.3.2 (PDF p. 73)",
    "Kjøttets tilstand 2026, tabell 5.4.1": "Kjøttets tilstand 2026, table 5.4.1",
    "Kjøttets tilstand 2026, tabell 5.4.1 (PDF s. 74)": "Kjøttets tilstand 2026, table 5.4.1 (PDF p. 74)",
    "Kjøttets tilstand 2026, tabell 5.5.3 (PDF s. 75)": "Kjøttets tilstand 2026, table 5.5.3 (PDF p. 75)",
    "Menon 67/2022, s. 13": "Menon 67/2022, p. 13",
    "Nettavisen 17.09.2026": "Nettavisen 17 September 2026",
    "Ruralis arbeidsnotat 1, figur 3, s. 6": "Ruralis arbeidsnotat 1 (working paper), figure 3, p. 6",
    "Ruralis arbeidsnotat 1, figur 5, s. 7": "Ruralis arbeidsnotat 1 (working paper), figure 5, p. 7",
    "Ruralis arbeidsnotat 1, s. 12": "Ruralis arbeidsnotat 1 (working paper), p. 12",
    "Ruralis arbeidsnotat 1, s. 6": "Ruralis arbeidsnotat 1 (working paper), p. 6",
    "Ruralis arbeidsnotat 8/2025": "Ruralis arbeidsnotat 8/2025 (working paper)",
    "SSB tabell 12910": "SSB (Statistics Norway) table 12910",
    "Vedtak V2014-13 Nortura/Prima, avsn. 156": "Decision V2014-13 Nortura/Prima, para. 156",
    "Vedtak V2014-13, avsn. 206": "Decision V2014-13, para. 206",
    "Vedtak V2014-13, avsn. 263": "Decision V2014-13, para. 263",
    "Vedtak V2014-13, avsn. 305": "Decision V2014-13, para. 305",
    "Animalia": "Animalia",
    "Konkurransetilsynet": "Konkurransetilsynet (Norwegian Competition Authority)",
    "Menon": "Menon",
    "Norsk Fjørfelag/Ldir": "Norsk Fjørfelag/Ldir (Norwegian Agriculture Agency)",
    "Norsk egg- og kjøttråvare, ref. Landbruksdirektoratet":
        "Norsk egg- og kjøttråvare, ref. Landbruksdirektoratet (Norwegian Agriculture Agency)",
    "Norsk egg- og kjøttråvare/Ldir": "Norsk egg- og kjøttråvare/Ldir (Norwegian Agriculture Agency)",
    "Pettersen og Mittenzwei": "Pettersen and Mittenzwei",
    "Ruralis": "Ruralis",
    "SSB": "SSB (Statistics Norway)",
    "Smedshaug og Olsen (2024)": "Smedshaug and Olsen (2024)",
    "regnskap": "accounts",
    "2021=63.1; 2022=63.5; 2023=62.8; 2024=62.3": "2021=63.1; 2022=63.5; 2023=62.8; 2024=62.3",
    "2024=37.7": "2024=37.7",
    "2025=2,9 mrd. kr": "2025=NOK 2.9bn",
    "andeler sladdet, marked 233 110 tonn": "shares redacted, market 233,110 tonnes",
    "andeler sladdet, marked 90 118 tonn inkl. import": "shares redacted, market 90,118 tonnes incl. imports",
    "av 113 477 t kylling totalt": "of 113,477 t chicken in total",
    "beregnet": "calculated",
    "beregnet: 10 429 av 289 931 dyr": "calculated: 10,429 of 289,931 animals",
    "beregnet: 132 436 av 1 536 023 dyr": "calculated: 132,436 of 1,536,023 animals",
    "beregnet: 193 587 av 1 061 333 dyr": "calculated: 193,587 of 1,061,333 animals",
    "beregnet: 323 906 av 1 536 023 dyr": "calculated: 323,906 of 1,536,023 animals",
    "beregnet: 39 657 av 289 931 dyr (Jæren, Ølen, Oslo)": "calculated: 39,657 of 289,931 animals (Jæren, Ølen, Oslo)",
    "ca.": "approx.",
    "geit og kje 337 t": "goat and kid 337 t",
    "inkl. slakting og fjørfe": "incl. slaughtering and poultry",
    "lest av figur, ca.": "read from figure, approx.",
    "omtrentlig": "approximate",
    "omtrentlig, årstall ikke presist oppgitt": "approximate, year not stated precisely",
    "til aktører med egen slakting 17 %, uten egen slakting 13 %":
        "to firms with their own slaughtering 17%, without their own slaughtering 13%",
    "volum 126 038 t": "volume 126,038 t",
    "volum 26 131 t": "volume 26,131 t",
    "«kanskje så lite som ti prosent»": "“perhaps as little as ten percent”",
    "«leverer i dag sine produkter kun til REMA 1000»; eksklusiv avtale, ikke eierskap":
        "“today delivers its products only to REMA 1000”; exclusive agreement, not ownership",
    "«vel 26 000»": "“just over 26,000”",
}

# Dagligvarerader som kjedeleddet bruker (kjedeandelene). Dagligvaremodulens ordbok har forrang når den finnes.
_DAGLIGVARE_EN = {
    "Dagligvarerapport 2024": "Dagligvarerapport 2024 (grocery report)",
    "Konkurransetilsynet Dagligvarerapport 2025, Figur 10 (s. 25)":
        "Konkurransetilsynet (Norwegian Competition Authority) Dagligvarerapport 2025, Figure 10 (p. 25)",
    "Konkurransetilsynet": "Konkurransetilsynet (Norwegian Competition Authority)",
    "Konkurransetilsynet (innhentede omsetningstall fra kjedene)":
        "Konkurransetilsynet (Norwegian Competition Authority) (revenue figures collected from the chains)",
    "NIQ (gjengitt av Konkurransetilsynet)": "NIQ (cited by Konkurransetilsynet)",
    "Nielsen/NIQ": "Nielsen/NIQ",
    "KT-def. (fysisk butikksalg, 4 kjeder), svart datalabel, 2022-24 identisk i KT-rapport 2024-25 Fig. 2":
        "KT definition (physical store sales, 4 chains), black data label, 2022-24 identical in KT report 2024-25 "
        "Fig. 2",
    "NIQ-def. (tradisjonell dagligvarebutikk), trykt datalabel":
        "NIQ definition (traditional grocery store), printed data label",
    "NIQ-def. (tradisjonell dagligvarebutikk), trykt datalabel, ICA kjøpt av Coop 2015, restandel":
        "NIQ definition (traditional grocery store), printed data label, ICA bought by Coop 2015, residual share",
    "NIQ-tall (grå datalabel), KT fotnote 19 viser til DN/Nationen":
        "NIQ figures (grey data label), KT footnote 19 refers to DN/Nationen",
    "gjengitt i Coop/ICA-notatet": "cited in the Coop/ICA memo",
}
for _aar in range(2015, 2022):
    _DAGLIGVARE_EN[f"Dagligvarefasiten {_aar + 1}, kakediagram 'Paraplykjedenes markedsandeler i {_aar}'"] = \
        f"Dagligvarefasiten {_aar + 1}, pie chart “Paraplykjedenes markedsandeler i {_aar}”"


def dagligvare_en() -> dict[str, str]:
    return {**_DAGLIGVARE_EN, **getattr(dagligvare, "ANDELSANSLAG_EN", {})}


# Engelsk utgave av tekstene i data/kjott_tidsserie.csv (dokument, merknad); «sted» oversettes med sted_en().
TIDSSERIE_EN = {
    "erstatter Ldir-tallet for 2015": "replaces the Ldir figure for 2015",
    "kilde i tabellen: Norsk egg- og kjøttråvare / Nortura Totalmarked, ref. Landbruksdirektoratet":
        "source in the table: Norsk egg- og kjøttråvare / Nortura Totalmarked, ref. Landbruksdirektoratet",
    "mistenkelig: ligner 2008-tallet (122 685); ikke brukt": "suspicious: resembles the 2008 figure (122,685); not used",
    "produktvekt, tolltariffens kap. 2 unntatt lever; bearbeidet (kap. 16) ikke med":
        "product weight, customs tariff chapter 2 except liver; processed (chapter 16) not included",
    "slakterier med minst ett dyr av dyreslaget": "slaughterhouses with at least one animal of the species",
    "småfe inkl. geit": "sheep and goats incl. goat",
}


def dokument_en(d: str) -> str:
    return d.replace("Landbruksdirektoratet,", "Landbruksdirektoratet (Norwegian Agriculture Agency),")


def sted_en(st: str) -> str:
    st = re.sub(r"^s\. ", "p. ", st)
    st = st.replace("«", "“").replace("»", "”").replace("tabell ", "table ")
    return st.replace("(årsproduksjon i tonn)", "(annual production in tonnes)")


def art_en(a: str) -> str:
    return {"storfe": "cattle", "gris": "pigs", "sau": "sheep"}[a]


def finn(rader: list[dict], marked: str, aktoer: str, aar: str | None = None) -> dict:
    for r in rader:
        if r["marked"] == marked and r["aktoer"] == aktoer and (aar is None or r["aar"] == aar):
            return r
    raise KeyError(f"{marked} / {aktoer} mangler i andelsanslag.csv")


def les_serie() -> list[dict]:
    with open(DATA / "kjott_tidsserie.csv", encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter=";"))


class Serie:
    def __init__(self, rader: list[dict]):
        self.rader = rader
        self.ix: dict[tuple, dict] = {}
        for r in rader:
            self.ix[(int(r["aar"]), r["serie"], r["dyreslag"], r["aktoer"])] = r

    def rad(self, aar: int, serie: str, art: str, aktoer: str) -> dict | None:
        return self.ix.get((aar, serie, art, aktoer))

    def verdi(self, aar: int, serie: str, art: str, aktoer: str, standard: float | None = None) -> float:
        r = self.rad(aar, serie, art, aktoer)
        if r is None:
            if standard is None:
                raise KeyError((aar, serie, art, aktoer))
            return standard
        return float(r["verdi"])

    def kilde(self, aar: int, serie: str, art: str, aktoer: str, merknad: tuple[str, str] | None = None) -> dict:
        r = self.rad(aar, serie, art, aktoer)
        m_nb, m_en = merknad or ("", "")
        rm = r.get("merknad") or ""
        m = "; ".join(x for x in (rm, m_nb) if x)
        m_e = "; ".join(x for x in (TIDSSERIE_EN[rm] if rm else "", m_en) if x)
        return kilde((f"{r['dokument']}, {r['sted']}", f"{dokument_en(r['dokument'])}, {sted_en(r['sted'])}"),
                     r["url"] or None, aar, (m, m_e) if m else None)

    def produksjon(self, aar: int, art: str) -> float:
        if aar == 2015 and art == "gris":
            return self.verdi(aar, "Ldir markedsbalanse", art, "norsk produksjon (Animalia)")
        return self.verdi(aar, "Ldir markedsbalanse", art, "norsk produksjon")

    def tilfort(self, aar: int, art: str) -> float:
        """Totalt tilført = produksjon + import − eksport (regnet på nytt, så 2015-gris bruker Animalia-tallet)."""
        return (self.produksjon(aar, art) + self.verdi(aar, "Ldir markedsbalanse", art, "import")
                - self.verdi(aar, "Ldir markedsbalanse", art, "eksport"))


def kjedeandeler(aar: int) -> list[dict]:
    """Dagligvarekjedenes andeler i året, med samme kildevalg som dagligvarekjeden."""
    best: dict[str, dict] = {}
    for r in les_andelsanslag():
        if r["kjede"] != "dagligvare" or r["marked"] != dagligvare.MARKED or r["enhet"] != "% omsetning" \
                or r["aar"] != str(aar):
            continue
        aid = dagligvare.aktor_id(r["aktoer"])
        if aid and (aid not in best or dagligvare.kildevalg(aar, r) < dagligvare.kildevalg(aar, best[aid])):
            best[aid] = r
    return sorted(({"id": aid, "navn": dagligvare.KJEDE[aid], "andel": rund(tall(r["verdi"]) / 100),
                    "kilde": rad_kilde(r, ("kjedeandel av all dagligvare, brukt som andel av kjøttsalget",
                                           "chain share of all groceries, used as share of meat sales"),
                                       en=dagligvare_en())}
                   for aid, r in best.items()), key=lambda a: -a["andel"])


def bygg_aar(aar: int, s: Serie, rader: list[dict]) -> dict:
    # ---------------- import og vekter
    prod = {a: s.produksjon(aar, a) for a in ARTER}
    imp = {a: s.verdi(aar, "Ldir markedsbalanse", a, "import") for a in ARTER}
    tilf = {a: s.tilfort(aar, a) for a in ARTER}
    m = sum(imp.values()) / sum(tilf.values())
    innenlands = 1 - m

    def vektet(navn: str) -> tuple[float, str]:
        tonn, deler, deler_en = 0.0, [], []
        for a in ARTER:
            n = s.verdi(aar, "dyr per slakterikonsern", a, navn, 0.0)
            tot = s.verdi(aar, "dyr per slakterikonsern", a, "Totalt")
            tonn += n / tot * prod[a]
            deler.append(f"{a} {n / tot:.1%}")
            deler_en.append(f"{art_en(a)} {n / tot:.1%}")
        return tonn / sum(prod.values()), ", ".join(deler), ", ".join(deler_en)

    # ---------------- slakteri (andel av tilført volum; import egen aktør)
    nortura = s.verdi(aar, "Norturas andel av avregnet slakt", "storfe+småfe+gris+hest", "Nortura") / 100
    slakteri = [{"id": "nortura", "navn": "Nortura", "andel": rund(nortura * innenlands), "konsern": "Nortura",
                 "kilde": s.kilde(aar, "Norturas andel av avregnet slakt", "storfe+småfe+gris+hest", "Nortura",
                                  (f"Andel av innenlands slakt ({nortura:.1%}) ganget med norsk andel av tilført "
                                   f"volum ({innenlands:.1%}).",
                                   f"Share of domestic slaughter ({nortura:.1%}) multiplied by the Norwegian share of "
                                   f"supplied volume ({innenlands:.1%})."))}]
    innenlandsk_andel = {"nortura": nortura}
    for pid, pnavn in PRIVATE:
        andel, txt, txt_en = vektet(NAVN_I_CSV[pid])
        if andel <= 0:
            continue
        innenlandsk_andel[pid] = andel
        a = {"id": pid, "navn": pnavn, "andel": rund(andel * innenlands), "anslatt": True,
             "kilde": s.kilde(aar, "dyr per slakterikonsern", "storfe", NAVN_I_CSV[pid],
                              ("Anslag: andel av antall dyr per dyreslag vektet med norsk produksjon per dyreslag "
                               f"(Ldir), ganget med norsk andel av tilført volum. Andel dyr: {txt}.",
                               "Estimate: share of the number of animals per species weighted by Norwegian "
                               "production per species (Ldir, Norwegian Agriculture Agency), multiplied by the "
                               f"Norwegian share of supplied volume. Share of animals: {txt_en}."))}
        if pid in KONSERN:
            a["konsern"] = KONSERN[pid]
        slakteri.append(a)
    slakteri.append({"id": "import", **to(navn=("Import (kjøtt, tolltariffens kap. 2)",
                                               "Imports (meat, customs tariff chapter 2)")),
                     "andel": rund(m), "import": True,
                     "kilde": kilde(("Landbruksdirektoratet, markedsrapport: produksjon og handel av storfe-, svine- "
                                     "og sau/lammekjøtt",
                                     "Landbruksdirektoratet (Norwegian Agriculture Agency), market report: production "
                                     "and trade of beef, pork and mutton/lamb"), LDIR, aar,
                                    ("Import i produktvekt delt på totalt tilført (produksjon + import − eksport) "
                                     "summert over storfe, gris og sau/lam: "
                                     + ", ".join(f"{a} {imp[a]:,.0f} av {tilf[a]:,.0f} t".replace(",", " ")
                                                 for a in ARTER) + ".",
                                     "Imports in product weight divided by total supplied (production + imports − "
                                     "exports) summed over cattle, pigs and sheep/lamb: "
                                     + ", ".join(f"{art_en(a)} {imp[a]:,.0f} of {tilf[a]:,.0f} t" for a in ARTER)
                                     + "."))})
    slakteri.sort(key=lambda a: -a["andel"])
    n_andre = max(int(s.verdi(aar, "antall slakterier i Andre", a, "Andre", 0)) for a in ARTER)
    tak_sl = len(slakteri) + n_andre

    # ---------------- foredling
    nortura_fo = finn(rader, "foredling", "Nortura")
    nf_oms = finn(rader, "omsetning foredling", "Nordfjord Kjøtt")
    ind_oms = finn(rader, "omsetning kjøttindustri (SN 10.1)", "alle")
    n_foretak = finn(rader, "antall foretak kjøttindustri (SN 10.1)", "alle")

    def integrert_k(navn: str, andel: float) -> dict:
        return kilde((f"Anslag fra slakteandelen ({andel:.1%} av innenlands slakt)",
                      f"Estimate from the slaughter share ({andel:.1%} of domestic slaughter)"), V2014_13, aar,
                     (f"Anslag: {navn} antas å foredle sitt eget slakt og ikke mer, slik at foredlingsandelen settes "
                      "lik andelen av innenlands slakt. Furuseth beskrives som vertikalt integrert i slakting, "
                      "nedskjæring og konsumentpakking (V2014-13, avsn. 170); Fatland driver tilsvarende. Ingen kilde "
                      "oppgir andeler.",
                      f"Estimate: {navn} is assumed to process its own slaughter and no more, so the processing share "
                      "is set equal to the share of domestic slaughter. Furuseth is described as vertically "
                      "integrated in slaughtering, cutting and consumer packing (V2014-13, para. 170); Fatland "
                      "operates in the same way. No source states shares."))

    foredling = [
        {"id": "nortura", "navn": "Nortura (Gilde, Prior, Norfersk)", "andel": rund(tall(nortura_fo["verdi"]) / 100),
         "konsern": "Nortura", "anslatt": aar != 2024,
         "kilde": rad_kilde(nortura_fo, None if aar == 2024 else ("omtrentlig tall for om lag 2024, brukt for alle år",
                                                                 "approximate figure for around 2024, used for all "
                                                                 "years"), en=ANDELSANSLAG_EN)},
        {"id": "fatland", "navn": "Fatland", "andel": rund(innenlandsk_andel["fatland"]), "konsern": "Fatland",
         "anslatt": True, "kilde": integrert_k("Fatland", innenlandsk_andel["fatland"])},
        {"id": "furuseth", "navn": "Furuseth", "andel": rund(innenlandsk_andel["furuseth"]), "konsern": "Furuseth",
         "anslatt": True, "kilde": integrert_k("Furuseth", innenlandsk_andel["furuseth"])},
        {"id": "nordfjord", "navn": "Nordfjord Kjøtt", "konsern": "Nordfjord Kjøtt",
         "andel": rund(tall(nf_oms["verdi"]) / tall(ind_oms["verdi"])), "anslatt": True,
         "kilde": kilde(("Nordfjord Kjøtts omsetning delt på omsetningen i kjøttindustrien (SN 10.1), 2024",
                         "Nordfjord Kjøtt’s revenue divided by the revenue of the meat industry (SN 10.1), 2024"),
                        nf_oms["url"], 2024,
                        (f"Anslag: {tall(nf_oms['verdi']):.0f} mill. kr / {tall(ind_oms['verdi']):.0f} mill. kr "
                         "(SSB tabell 12910). Omsetningsandel, ikke volum; nevneren inkluderer slakting og fjørfe. "
                         "2024-tallet er brukt for alle år.",
                         f"Estimate: NOK {tall(nf_oms['verdi']):,.0f}m / NOK {tall(ind_oms['verdi']):,.0f}m (SSB, "
                         "Statistics Norway, table 12910). Revenue share, not volume; the denominator includes "
                         "slaughtering and poultry. The 2024 figure is used for all years."))},
    ]
    foredling.sort(key=lambda a: -a["andel"])

    # ---------------- dagligvarekjede
    kjeder = kjedeandeler(aar)

    # ---------------- tilgang
    def eierbinding(a: str) -> dict:
        return {"fra": a, "til": a, "verdi": 1, "type": "eierbinding",
                "kilde": kilde(("Samme konsern slakter og foredler (søylestruktur)",
                                "The same group slaughters and processes (pillar structure)"), RURALIS, 2025,
                               ("Nortura skar selv om lag 70 % av eget slakt i 2019 (Ruralis, figur 5); lenken er "
                                "markert, ikke stengt mot andre.",
                                "Nortura itself cut about 70% of its own slaughter in 2019 (Ruralis, figure 5); the "
                                "link is marked, not closed to others."))}

    sl_ids = {a["id"] for a in slakteri}
    tilgang_sl_fo = [eierbinding(a) for a in ("nortura", "fatland", "furuseth", "nordfjord") if a in sl_ids]
    nordfjord_k = kilde(("Menon 67/2022, s. 13", "Menon 67/2022, p. 13"), MENON, 2022,
                        ("«Nordfjord produserer kjøttprodukter eksklusivt for Rema 1000» og «leverer i dag sine "
                         "produkter kun til REMA 1000». Eksklusiv leveringsavtale; Rema eier ikke Nordfjord. "
                         "Antatt å gjelde hele perioden.",
                         "“Nordfjord produces meat products exclusively for Rema 1000” and “today delivers its "
                         "products only to REMA 1000”. Exclusive supply agreement; Rema does not own Nordfjord. "
                         "Assumed to apply for the whole period."))
    tilgang_fo_kj = [{"fra": "nordfjord", "til": k["id"], "verdi": 0, "type": "eksklusiv_kjoperkrav",
                      "kilde": nordfjord_k} for k in kjeder if k["id"] != "rema"]
    tilgang_fo_kj += [
        {"fra": "nordfjord", "til": "rema", "verdi": 1, "type": "eksklusiv_kjoperkrav", "kilde": nordfjord_k},
        {"fra": "fatland", "til": "coop", "verdi": 1, "type": "annet", "kilde": kilde(
            ("Ruralis arbeidsnotat 1 (2025), s. 6; Menon 67/2022, s. 13",
             "Ruralis arbeidsnotat 1 (2025), p. 6; Menon 67/2022, p. 13"), RURALIS, 2025,
            ("«Nordfjordkjøtt og Fatland er i noe ulik grad knyttet til hver sin dagligvarekjede, hhv. Rema og "
             "Coop». Fatland lager også egne merkevarer for NorgesGruppen (Menon), så lenkene er ikke stengt.",
             "“Nordfjordkjøtt and Fatland are, to somewhat different degrees, tied to one grocery chain each, Rema "
             "and Coop respectively”. Fatland also makes private labels for NorgesGruppen (Menon), so the links are "
             "not closed."))},
        {"fra": "nortura", "til": "ng", "verdi": 1, "type": "annet", "kilde": kilde(
            ("Menon 67/2022, s. 13–14; Ruralis arbeidsnotat 1 (2025), s. 6",
             "Menon 67/2022, pp. 13–14; Ruralis arbeidsnotat 1 (2025), p. 6"), MENON, 2022,
            ("Nortura leverer ferskt kjøtt eksklusivt for NorgesGruppen gjennom Norfersk, men «betjener alle "
             "kjeder på like vilkår» (Ruralis). Markert, ikke stengt.",
             "Nortura supplies fresh meat exclusively for NorgesGruppen through Norfersk, but “serves all chains "
             "on equal terms” (Ruralis). Marked, not closed."))},
    ]

    hus = finn(rader, "antall husdyrbruk", "alle")
    kjede = {
        "id": ID,
        **to(navn=("Kjøtt: bonde → slakteri → foredling → dagligvarekjede",
                   "Meat: farmer → slaughterhouse → processing → retail chain"),
             beskrivelse=("Rødt kjøtt og gris i Norge: søylene Nortura, Fatland, Furuseth og Nordfjord Kjøtt, de "
                          "mindre private slakteriene, import, og bindingene til dagligvarekjedene.",
                          "Red meat and pork in Norway: the Nortura, Fatland, Furuseth and Nordfjord Kjøtt pillars, "
                          "the smaller private slaughterhouses, imports, and the ties to the grocery chains.")),
        "aar": aar,
        "ledd": [
            {"id": "bonde", **to(navn=("Bonde", "Farmer"),
                                 marked=("Husdyrprodusenter (storfe, småfe, gris), Norge",
                                         "Livestock producers (cattle, sheep and goats, pigs), Norway")),
             "aktorer": [], "malegrunnlag": "volum", "dekningsgrad": 0.0, "restantakelse": "atomistisk",
             "antallTak": int(tall(hus["verdi"])), "konkurranseform": "ukjent",
             "kilde": rad_kilde(hus, en=ANDELSANSLAG_EN)},
            {"id": "slakteri", **to(navn=("Slakteri og import", "Slaughterhouse and imports"),
                                    marked=("Tilført kjøtt av storfe, småfe og gris i Norge: innenlands slakt "
                                            "(avregnet) og import",
                                            "Supplied meat from cattle, sheep and goats, and pigs in Norway: domestic "
                                            "slaughter (settled) and imports")),
             "aktorer": slakteri, "malegrunnlag": "volum", "dekningsgrad": dekning(slakteri),
             "restantakelse": "atomistisk", "antallTak": tak_sl, "konkurranseform": "ukjent",
             "kilde": kilde(("Kjøttets tilstand (Animalia) og Landbruksdirektoratets markedsrapport",
                             "Kjøttets tilstand (Animalia) and the market report of Landbruksdirektoratet (Norwegian "
                             "Agriculture Agency)"), ANIMALIA, aar,
                            (f"Norsk andel av tilført volum {innenlands:.1%}, import {m:.1%}. Uobservert rest: "
                             f"{n_andre} mindre slakterier («Andre» hos Animalia); antallTak = aktører + {n_andre}.",
                             f"Norwegian share of supplied volume {innenlands:.1%}, imports {m:.1%}. Unobserved "
                             f"residual: {n_andre} smaller slaughterhouses (“Andre” in Animalia); antallTak = firms + "
                             f"{n_andre}."))},
            {"id": "foredling", **to(navn=("Foredling", "Processing"),
                                     marked=("Nedskjæring og foredling av rødt kjøtt og gris, Norge",
                                             "Cutting and processing of red meat and pork, Norway")),
             "aktorer": foredling, "malegrunnlag": "annet", "dekningsgrad": dekning(foredling),
             "restantakelse": "atomistisk", "antallTak": int(tall(n_foretak["verdi"])), "konkurranseform": "ukjent",
             "kilde": kilde(("Ruralis 2025; anslag fra slakteandeler; SSB tabell 12910",
                             "Ruralis 2025; estimates from slaughter shares; SSB (Statistics Norway) table 12910"),
                            RURALIS, aar,
                            ("Blandet målegrunnlag: Nortura volum (ca., om lag 2024), Fatland og Furuseth anslått fra "
                             "slakt i året, Nordfjord omsetning (2024).",
                             "Mixed measurement basis: Nortura volume (approx., around 2024), Fatland and Furuseth "
                             "estimated from slaughter in the year, Nordfjord revenue (2024)."))},
            {"id": "kjede", **to(navn=("Dagligvarekjede", "Retail chain"),
                                 marked=("Dagligvarehandel i butikk, Norge", "Grocery retail in stores, Norway")),
             "aktorer": kjeder, "malegrunnlag": "omsetning", "dekningsgrad": dekning(kjeder),
             "restantakelse": "en_aktor" if dekning(kjeder) >= 0.99 else "atomistisk", "konkurranseform": "logit",
             "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
             "utenforandel": {"min": 0.02, "max": 0.30, "sentral": 0.10},
             "kilde": kilde(("Dagligvarekjeden i katalogen, samme år (se kilde per aktør)",
                             "The grocery chain in the catalogue, same year (see source per firm)"), None, aar)},
        ],
        "leddpar": [
            {"t": 0, "tilgang": []},
            {"t": 1, "tilgang": tilgang_sl_fo},
            {"t": 2, "tilgang": tilgang_fo_kj},
        ],
        "kilder": [
            kilde(("Animalia, Kjøttets tilstand (utgavene 2016–2026)", "Animalia, Kjøttets tilstand (editions 2016–2026)"),
                  ANIMALIA, "2016–2026",
                  ("Utgavene 2021–2026 ligger på animalia.no; 2016–2020 er hentet fra Internet Archive fordi de gamle "
                   "lenkene gir 404. Ingen lisens oppgitt.",
                   "The 2021–2026 editions are on animalia.no; 2016–2020 were retrieved from the Internet Archive "
                   "because the old links return 404. No licence stated.")),
            kilde(("Landbruksdirektoratet, Markedsrapport (2018–2025)",
                   "Landbruksdirektoratet (Norwegian Agriculture Agency), Markedsrapport (2018–2025)"), LDIR,
                  "2018–2026", ("Ingen lisens oppgitt.", "No licence stated.")),
            kilde(("Ruralis arbeidsnotat 1: Kjøttsektor i endring (Pettersen og Mittenzwei 2025)",
                   "Ruralis arbeidsnotat 1 (working paper): Kjøttsektor i endring (Pettersen and Mittenzwei 2025)"),
                  RURALIS, 2025),
            kilde(("Menon 67/2022: EMV og aktørene i dagligvareverdikjeden",
                   "Menon 67/2022: EMV og aktørene i dagligvareverdikjeden"), MENON, 2022),
            kilde(("Konkurransetilsynet, vedtak V2014-13 Nortura/Prima",
                   "Konkurransetilsynet (Norwegian Competition Authority), decision V2014-13 Nortura/Prima"),
                  V2014_13, 2014),
        ],
        **antakelser([
            ("Avgrensning: rødt kjøtt og gris (storfe, småfe, gris). Kylling og egg er holdt utenfor; der eier Rema "
             "Norsk Kylling, som ville vært en eierbinding i en egen kyllingkjede.",
             "Scope: red meat and pork (cattle, sheep and goats, pigs). Chicken and eggs are excluded; there Rema "
             "owns Norsk Kylling, which would be an ownership tie in a separate chicken chain."),
            ("Slakterileddet er tilført volum i Norge: innenlands slakt pluss import. Nortura har sin offisielle andel "
             "av avregnet slakt (Animalia, kilde Nortura Totalmarked ref. Landbruksdirektoratet). Fatland, Furuseth, "
             "Prima, Midt-Norge Slakteri, Kvål/Eidsmo Dullum, Horns og Nordfjord Kjøtt er anslått fra andel av antall "
             "dyr per dyreslag ved slakteriene, vektet med norsk produksjon per dyreslag. Metoden er kontrollert på "
             "Nortura: den gir 61,6 % mot offisielt 61,4 % i 2025 og ligger 0–1,4 prosentpoeng over i 2015–2024. "
             "De innenlandske andelene er ganget med norsk andel av tilført volum.",
             "The slaughterhouse stage is supplied volume in Norway: domestic slaughter plus imports. Nortura has its "
             "official share of settled slaughter (Animalia, source Nortura Totalmarked ref. Landbruksdirektoratet, "
             "the Norwegian Agriculture Agency). Fatland, Furuseth, Prima, Midt-Norge Slakteri, Kvål/Eidsmo Dullum, "
             "Horns and Nordfjord Kjøtt are estimated from their share of the number of animals per species at the "
             "slaughterhouses, weighted by Norwegian production per species. The method is checked on Nortura: it "
             "gives 61.6% against the official 61.4% in 2025 and is 0–1.4 percentage points higher in 2015–2024. "
             "The domestic shares are multiplied by the Norwegian share of supplied volume."),
            ("Prima Slakt eies av Nortura etter V2014-13 (Nortura overtok 100 % av aksjene), men slakter for Prima "
             "(leieslakt) og står som egen enhet hos Animalia. Norturas offisielle andel er uten Prima (grisandelen "
             "regnet fra dyretall uten Prima er 57,9 % mot offisielt 57,7 % i 2025). Prima er derfor egen aktør, "
             "ikke slått sammen med Nortura.",
             "Prima Slakt is owned by Nortura after V2014-13 (Nortura took over 100% of the shares), but slaughters "
             "for Prima (contract slaughter) and is listed as a separate unit by Animalia. Nortura’s official share "
             "excludes Prima (the pig share calculated from animal numbers without Prima is 57.9% against the "
             "official 57.7% in 2025). Prima is therefore a separate firm, not merged with Nortura."),
            ("Import er Landbruksdirektoratets handelstall under tolltariffens kapittel 2 (kjøtt og slakteavfall, "
             "unntatt lever) i produktvekt, mens norsk produksjon er slaktevekt. Bearbeidede kjøttvarer (kap. 16) er "
             "ikke med. Importandelen er derfor noe for lav målt i slaktevekt. Import av svinekjøtt omfatter også "
             "slakteavfall og bacon (kap. 2.06, 2.09, 2.10), ikke bare 02.03.",
             "Imports are the trade figures of Landbruksdirektoratet (Norwegian Agriculture Agency) under chapter 2 "
             "of the customs tariff (meat and offal, except liver) in product weight, while Norwegian production is "
             "carcass weight. Processed meat products (chapter 16) are not included. The import share is therefore "
             "somewhat too low measured in carcass weight. Imports of pork also include offal and bacon (headings "
             "2.06, 2.09, 2.10), not just 02.03."),
            ("Norsk produksjon av svinekjøtt i 2015 er tatt fra Animalia (135 355 t), fordi Markedsrapport 2025 "
             "oppgir 122 665 t for 2015, som ligner 2008-tallet (122 685 t). Importen for 2015 er fra Ldir.",
             "Norwegian pork production in 2015 is taken from Animalia (135,355 t), because Markedsrapport 2025 "
             "gives 122,665 t for 2015, which resembles the 2008 figure (122,685 t). Imports for 2015 are from Ldir."),
            ("Bondeleddet har ingen observerte andeler: vel 26 000 husdyrbruk (2024, brukt for alle år) som atomistisk "
             "rest. Bøndenes medlemskap i Nortura (samvirke, mottaksplikt) er ikke modellert som binding.",
             "The farmer stage has no observed shares: just over 26,000 livestock farms (2024, used for all years) as "
             "an atomistic residual. The farmers’ membership of Nortura (cooperative, obligation to accept "
             "deliveries) is not modelled as a tie."),
            ("Foredling: blandet målegrunnlag (satt til 'annet'). Norturas andel (ca. 45 %, Ruralis, om lag 2024) og "
             "Nordfjord Kjøtts omsetningsandel (2024) er brukt for alle år og merket som anslått. Fatland og Furuseth "
             "er antatt å foredle eget slakt (foredlingsandel = andel av innenlands slakt i året). Grilstad, "
             "Grøstadgris (eid av NorgesGruppen), Prima Kjøtt og andre mangler andeler og ligger i resten.",
             "Processing: mixed measurement basis (set to ‘other’). Nortura’s share (approx. 45%, Ruralis, around "
             "2024) and Nordfjord Kjøtt’s revenue share (2024) are used for all years and marked as estimated. "
             "Fatland and Furuseth are assumed to process their own slaughter (processing share = share of domestic "
             "slaughter in the year). Grilstad, Grøstadgris (owned by NorgesGruppen), Prima Kjøtt and others lack "
             "shares and are in the residual."),
            ("Kjedeleddet bruker kjedenes andel av all dagligvare (dagligvarekjeden i katalogen, samme år og samme "
             "kildevalg) som andel av kjøttsalget. Når andelene summerer til minst 0,99, er resten avrunding i "
             "kildene og behandles som én aktør (restantakelse en_aktor), ellers som atomistisk rest.",
             "The retail chain stage uses the chains’ share of all groceries (the grocery chain in the catalogue, same "
             "year and same choice of source) as their share of meat sales. When the shares sum to at least 0.99, "
             "the rest is rounding in the sources and is treated as one firm (residual assumption en_aktor), "
             "otherwise as an atomistic residual."),
            ("Bindinger: Nordfjord Kjøtt leverer bare til Rema 1000 (eksklusiv avtale, Menon 2022) – lenkene til "
             "andre kjeder er stengt; dette er antatt for hele perioden. Fatland–Coop og Nortura–NorgesGruppen "
             "(Norfersk) er markert, men åpne. Ruralis anslår at kanskje bare 10 % av skåret vare handles på tvers av "
             "søylene; det er ikke regnet om til hemmede lenker. Import → foredling er åpen.",
             "Ties: Nordfjord Kjøtt supplies only Rema 1000 (exclusive agreement, Menon 2022) – the links to other "
             "chains are closed; this is assumed for the whole period. Fatland–Coop and Nortura–NorgesGruppen "
             "(Norfersk) are marked, but open. Ruralis estimates that perhaps only 10% of cut meat is traded across "
             "the pillars; this is not converted into impeded links. Imports → processing is open."),
            ("Slakteri → foredling: samme konsern på begge ledd er markert som eierbinding (åpen). Nortura har "
             "forsyningsplikt som markedsregulator og selger helt slakt til andre, så lenkene ut av Nortura er åpne.",
             "Slaughterhouse → processing: the same group at both stages is marked as an ownership tie (open). "
             "Nortura has a supply obligation as market regulator and sells whole carcasses to others, so the links "
             "out of Nortura are open."),
            ("Konkurranseform: bonde, slakteri og foredling er satt til ukjent (målpriser i jordbruksavtalen og "
             "Norturas rolle som markedsregulator gjør standardmodellene lite treffende). Kjedeleddet logit med "
             "ε 2–4 og S₀ 2–30 % som i Coop/ICA-casen. Feltet parameter inneholder ε, ikke α.",
             "Form of competition: farmer, slaughterhouse and processing are set to unknown (target prices in the "
             "agricultural agreement and Nortura’s role as market regulator make the standard models a poor fit). "
             "The retail chain stage logit with ε 2–4 and S₀ 2–30% as in the Coop/ICA case. The parameter field "
             "contains ε, not α."),
        ] + ([("Nordfjord Kjøtt er ikke lenger i Animalias slakteritabell i 2025 og er bare med på foredlingsleddet.",
               "Nordfjord Kjøtt is no longer in Animalia’s slaughterhouse table in 2025 and is included only at the "
               "processing stage.")]
             if "nordfjord" not in sl_ids else [])),
    }
    print(f"  kjøtt {aar}: slakteri {len(slakteri)} ({dekning(slakteri):.3f}, import {m:.3f}), foredling "
          f"{len(foredling)} ({dekning(foredling):.2f}), kjede {len(kjeder)}", flush=True)
    return kjede


def bygg() -> tuple[dict, list[dict]]:
    rader = [r for r in les_andelsanslag() if r["kjede"] == "kjott"]
    s = Serie(les_serie())
    kjeder = [bygg_aar(aar, s, rader) for aar in AAR]
    katalog = {
        "id": ID,
        "navn": "Kjøtt: bonde → slakteri → foredling → dagligvarekjede",
        "beskrivelse": "Søylestrukturen i norsk kjøtt 2015–2025: Nortura, Fatland, Furuseth, Nordfjord Kjøtt og de "
                       "mindre private slakteriene, med import og bindinger til dagligvarekjedene. Private andeler "
                       "og foredlingsleddet er delvis anslått; se antakelsene.",
        "hendelser": [
            {"aar": 2014, **to(tekst=("Nortura kjøper Prima Slakt; godkjent på vilkår (V2014-13).",
                                      "Nortura buys Prima Slakt; cleared with conditions (V2014-13).")),
             "kilde": kilde(("Konkurransetilsynet, vedtak V2014-13",
                             "Konkurransetilsynet (Norwegian Competition Authority), decision V2014-13"), V2014_13,
                            "2014-10-22")},
        ],
    }
    return katalog, kjeder
