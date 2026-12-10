"""Bankkjeden 2022–2025: allianse/kredittforetak → bankkonsern → kundemarked.

Andelene er Norges Banks bankstatistikk, tabell 6 (markedsandeler for brutto utlån til person- og
næringsmarkedet per gruppe), filene for 2022–2025. Eldre filer ligger ikke ute. Filene lastes ned
til data/raw/bank/.

Ledd og valg (se også antakelsene i kjedefilene):
1. Allianse/kredittforetak: der bankene samarbeider om produkter og boligkreditt (OMF-foretak).
   DNB og Nordea har egne kredittforetak; SpareBank 1-alliansen (SpareBank 1 Boligkreditt m.fl.) og
   Eika Alliansen (Eika Boligkreditt) er hver én aktør. Resten (øvrige sparebanker, øvrige
   forretningsbanker, utenlandske filialer) er uobservert rest.
2. Bankkonsern: bare DNB og Nordea kan skilles ut som konsern i tabell 6. Alliansebankene er
   selvstendige og står i resten sammen med de andre bankene.
3. Kundemarked: personmarkedet og næringsmarkedet, andel av samlet brutto utlån.
Allianseleddet og bankleddet har samme tall for DNB og Nordea; leddet finnes for å uttrykke at et
alliansekredittforetak bare betjener egne banker (lenkene til DNB og Nordea er stengt).
"""

from __future__ import annotations

import urllib.request

from felles import RAW, dekning, kilde, rund

ID = "bank"
NAVN = "Bank: allianse/kredittforetak → bankkonsern → kundemarked"

SIDE = "https://www.norges-bank.no/tema/statistikk/bankstatistikk/"
MAPPE = "https://www.norges-bank.no/contentassets/45538c50183a4c4cbc0d8ba93d054f38/"
FILER = {
    2022: "bankstatistikk-2022.xlsx",
    2023: "bankstatistikk2023.xlsx",
    2024: "bankstatistikk--2024.xlsx",
    2025: "bankstatistikk-per-31-12-2025.xlsx",
}
PUBLISERT = {2022: "2026-06-17", 2023: "2026-06-17", 2024: "2026-06-17", 2025: "2026-05-26"}
FT_2024 = ("https://www.finanstilsynet.no/494e0e/contentassets/57018beddcf64384ba0df63e5e00f992/"
           "finanstilsynets-rapport-om-konkurransen-i-det-norske-bankmarkedet.pdf")

GRUPPER = {
    "DNB Bank": "dnb",
    "Nordea": "nordea",
    "Filialer av utenlandske banker i Norge": "filialer",
    "SpareBank 1-alliansen": "sb1",
    "Eika Alliansen": "eika",
    "Øvrige sparebanker": "ovrige_spb",
    "Øvrige forretningsbanker": "ovrige_fb",
}
ALLIANSE = {"dnb": "DNB (inkl. DNB Boligkreditt)", "nordea": "Nordea (inkl. Nordea Eiendomskreditt)",
            "sb1": "SpareBank 1-alliansen (SpareBank 1 Boligkreditt m.fl.)",
            "eika": "Eika Alliansen (Eika Boligkreditt)"}
BANK = {"dnb": "DNB", "nordea": "Nordea"}
KONSERN = {"dnb": "DNB", "nordea": "Nordea"}


def les_tabell6(aar: int) -> tuple[dict[str, tuple[float, float]], tuple[float, float], list[str]]:
    """Andeler (person, næring) i prosent per gruppe, totalmarkedet i mrd. kr, og fotnotene."""
    import openpyxl

    mal = RAW / "bank" / FILER[aar]
    if not mal.exists():
        mal.parent.mkdir(parents=True, exist_ok=True)
        print(f"  laster ned {MAPPE + FILER[aar]}", flush=True)
        urllib.request.urlretrieve(MAPPE + FILER[aar], mal)
    ark = openpyxl.load_workbook(mal, read_only=True, data_only=True)["Tabell 6"]
    andeler, total, noter = {}, None, []
    for r in ark.iter_rows(values_only=True):
        celler = [c for c in r if c is not None]
        if not celler or not isinstance(celler[0], str):
            continue
        navn = celler[0].rstrip("0123456789").strip()
        navn = navn.replace(" (ekskl. Nordea)", "").rstrip("0123456789").strip()
        tall = [c for c in celler if isinstance(c, (int, float))]
        if navn in GRUPPER and len(tall) >= 2:
            andeler[GRUPPER[navn]] = (float(tall[0]), float(tall[1]))
        elif navn.startswith("Totalmarked") and len(tall) >= 2:
            total = (float(tall[0]), float(tall[1]))
        elif celler[0][:2].strip().isdigit() and len(celler) >= 1:
            noter.append(celler[0])
    if set(andeler) != set(GRUPPER.values()) or total is None:
        raise ValueError(f"bank {aar}: fant ikke alle gruppene i tabell 6: {sorted(andeler)}")
    return andeler, total, noter


def bygg() -> tuple[dict, list[dict]]:
    kjeder = []
    for aar in sorted(FILER):
        andeler, (tp, tn), noter = les_tabell6(aar)
        url = MAPPE + FILER[aar]
        heltall = all(float(x).is_integer() for v in andeler.values() for x in v)
        presisjon = ("Andelene er oppgitt i hele prosent; avrundingen gir opptil ±0,5 prosentpoeng per gruppe og "
                     "segment." if heltall else "Andelene er oppgitt med to desimaler.")
        tot = tp + tn
        samlet = {g: (p * tp + n * tn) / 100 / tot for g, (p, n) in andeler.items()}
        tk = kilde(f"Norges Bank, Bankstatistikk per 31.12.{aar}, tabell 6", url, PUBLISERT[aar],
                   "Brutto utlån til personmarkedet og næringsmarkedet; andel av samlet utlån er vektet med "
                   f"totalmarkedene ({tp:.0f} og {tn:.0f} mrd. kr). {presisjon}")

        def aktor(g: str, navn: str) -> dict:
            p, n = andeler[g]
            a = {"id": g, "navn": navn, "andel": rund(samlet[g]),
                 "kilde": {**tk, "merknad": f"Person {p:g} %, næring {n:g} %. " + tk["merknad"]}}
            if g in KONSERN:
                a["konsern"] = KONSERN[g]
            if heltall:
                a["anslatt"] = True
            return a

        allianse = sorted((aktor(g, n) for g, n in ALLIANSE.items()), key=lambda a: -a["andel"])
        bank = sorted((aktor(g, n) for g, n in BANK.items()), key=lambda a: -a["andel"])
        rest_ids = [g for g in GRUPPER.values() if g not in ALLIANSE]
        rest_tekst = ", ".join(f"{k} {samlet[v]:.1%}" for k, v in GRUPPER.items() if v in rest_ids)
        kunde = [{"id": "person", "navn": "Personmarkedet", "andel": rund(tp / tot), "kilde": tk},
                 {"id": "naering", "navn": "Næringsmarkedet", "andel": rund(1 - rund(tp / tot)), "kilde": tk}]

        # Antall institusjoner (tabell 5) som tak på antall aktører i resten.
        tak_bank, tak_kf = antall_institusjoner(aar)

        alli_k = kilde("Norges Bank, Bankstatistikk, tabell 6, fotnote 5 og 6", url, PUBLISERT[aar],
                       "Alliansenes kredittforetak (SpareBank 1 Boligkreditt, Eika Boligkreditt) er eid av og "
                       "finansierer bare alliansens egne banker; fotnotene regner dem inn i alliansens andel. "
                       + " ".join(n for n in noter if n[:1] in "56")[:600])
        eier_k = kilde("Norges Bank, Bankstatistikk, tabell 6, fotnote 2 og 3", url, PUBLISERT[aar],
                       "DNB Boligkreditt og Nordea Eiendomskreditt er en del av eget konsern.")
        tilgang = [
            {"fra": "dnb", "til": "dnb", "verdi": 1, "type": "eierbinding", "kilde": eier_k},
            {"fra": "dnb", "til": "nordea", "verdi": 0, "type": "eierbinding", "kilde": eier_k},
            {"fra": "nordea", "til": "nordea", "verdi": 1, "type": "eierbinding", "kilde": eier_k},
            {"fra": "nordea", "til": "dnb", "verdi": 0, "type": "eierbinding", "kilde": eier_k},
            {"fra": "sb1", "til": "dnb", "verdi": 0, "type": "eierbinding", "kilde": alli_k},
            {"fra": "sb1", "til": "nordea", "verdi": 0, "type": "eierbinding", "kilde": alli_k},
            {"fra": "eika", "til": "dnb", "verdi": 0, "type": "eierbinding", "kilde": alli_k},
            {"fra": "eika", "til": "nordea", "verdi": 0, "type": "eierbinding", "kilde": alli_k},
        ]
        rest_k = (f"Uobservert rest: {rest_tekst}. Hver av disse er en samlegruppe av mange selvstendige "
                  "institusjoner, ikke ett konsern.")
        kjede = {
            "id": ID,
            "navn": NAVN,
            "beskrivelse": "Brutto utlån fra banker og kredittforetak i Norge: alliansene og deres kredittforetak, "
                           "bankkonsern og person- og næringsmarkedet.",
            "aar": aar,
            "ledd": [
                {"id": "allianse", "navn": "Allianse/kredittforetak",
                 "marked": "Produkt- og finansieringssamarbeid (boligkreditt/OMF) bak utlån i Norge",
                 "aktorer": allianse, "malegrunnlag": "annet", "dekningsgrad": dekning(allianse),
                 "restantakelse": "atomistisk", "antallTak": len(allianse) + tak_bank + tak_kf,
                 "storsteObservert": True, "konkurranseform": "ukjent",
                 "kilde": {**tk, "merknad": "Brutto utlån (beholdning). " + rest_k}},
                {"id": "bank", "navn": "Bankkonsern",
                 "marked": "Utlån fra banker og kredittforetak til kunder i Norge, konsernnivå",
                 "aktorer": bank, "malegrunnlag": "annet", "dekningsgrad": dekning(bank),
                 "restantakelse": "atomistisk", "antallTak": len(bank) + tak_bank, "storsteObservert": True,
                 "konkurranseform": "ukjent",
                 "kilde": {**tk, "merknad": "Brutto utlån (beholdning). Uobservert rest: alle andre banker og "
                                            "filialer, også de selvstendige bankene i alliansene. Taket er antall "
                                            "banker og filialer i tabell 5."}},
                {"id": "kunde", "navn": "Kundemarked", "marked": "Låntakere i Norge: person- og næringsmarkedet",
                 "aktorer": kunde, "malegrunnlag": "annet", "dekningsgrad": dekning(kunde),
                 "konkurranseform": "ukjent", "kilde": tk},
            ],
            "leddpar": [{"t": 0, "tilgang": tilgang}, {"t": 1, "tilgang": []}],
            "kilder": [
                kilde(f"Norges Bank, Bankstatistikk per 31.12.{aar} (xlsx), tabell 5 og 6", url, PUBLISERT[aar]),
                kilde("Norges Bank, Bankstatistikk (oversiktsside)", SIDE, "2026-12-10"),
                kilde("Finanstilsynet, Konkurransen i det norske bankmarkedet (2. februar 2024), figur 1 og 5",
                      FT_2024, "2024-02-02",
                      "Kontroll: HHI for boliglån og innskudd per bank om lag 1 000–1 200 i 2022–2023; de 3 største "
                      "bankene hadde 44 % av boliglånene i september 2023."),
            ],
            "antakelser": [
                "Målegrunnlag: brutto utlån (beholdning ved årsslutt) i kroner, ikke omsetning. Innskudd er ikke "
                "med. Andelen av samlet utlån er person- og næringsandelene vektet med totalmarkedene i tabell 6.",
                "Ledd: tabell 6 skiller bare ut DNB og Nordea som konsern; alliansene, øvrige sparebanker, øvrige "
                "forretningsbanker og utenlandske filialer er samlegrupper. Kjeden har derfor et allianseledd "
                "(der alliansebankene opptrer samlet gjennom felles produktselskap og kredittforetak) foran "
                "bankleddet (der de er selvstendige og står i resten). DNB og Nordea har samme andel på begge "
                "ledd. Uten allianseleddet ville samlegruppene måtte behandles som konsern, noe de ikke er.",
                "Uobservert rest: atomistisk med tak lik antall institusjoner i tabell 5. De største bankene i "
                "resten (f.eks. SpareBank 1 Sør-Norge) er mindre enn Nordea, så storsteObservert er satt.",
                "Tilgang: DNB og Nordeas kredittforetak finansierer bare eget konsern, og alliansenes kredittforetak "
                "bare alliansens egne banker. Lenkene til DNB og Nordea er derfor stengt (eierbinding). Lenkene fra "
                "alliansene til resten er åpne, fordi alliansebankene står i resten; motoren kan ikke skille "
                "SpareBank 1-bankene fra Eika-bankene der, så h på allianseleddet er en øvre grense for "
                "leverandørvalget sett fra bankene.",
                "Bankleddet → kundemarked: alle lenker åpne. Tabell 6 viser hvordan hver gruppe fordeler utlånet på "
                "person og næring (se merknaden per aktør), men strømmene er ikke lagt inn.",
                "Konkurranseform ukjent på alle ledd: bankleddet kunne vært logit, men ingen elastisitet er forankret "
                "for norske utlån her.",
                "Kontroll mot Finanstilsynet (2024, figur 5): HHI for boliglån per bank var om lag 1 000–1 050 i "
                "2022–2023. HHI på bankleddet her er et intervall: nedre grense med DNB og Nordea og resten spredt, "
                "øvre grense med resten samlet.",
            ] + ([presisjon] if heltall else []),
        }
        kjeder.append(kjede)
        print(f"  bank {aar}: allianse {len(allianse)}, bank {len(bank)}, dekning bank "
              f"{kjede['ledd'][1]['dekningsgrad']:.3f}", flush=True)

    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": "Utlån fra banker og kredittforetak i Norge 2022–2025 fra Norges Banks bankstatistikk: "
                       "DNB, Nordea, SpareBank 1- og Eika-alliansen med egne boligkredittforetak, og person- og "
                       "næringsmarkedet.",
        "hendelser": [
            {"aar": 2003, "tekst": "DnB og Gjensidige NOR fusjonerer; godkjent på vilkår (se saken DnB/Gjensidige "
                                   "NOR 2003).",
             "kilde": kilde("Kindex, saken dnb-gjensidige-2003", None, 2003, "data/saker/saker/dnb-gjensidige-2003.ts")},
            {"aar": 2022, "tekst": "DNB kjøper Sbanken; fra 2022 er Sbanken med i DNBs andel.",
             "kilde": kilde("Norges Bank, Bankstatistikk 2022, tabell 6, fotnote 2", MAPPE + FILER[2022], 2022)},
            {"aar": 2024, "tekst": "Nordea overtar Danske Banks personkundevirksomhet i Norge (sluttført rundt "
                                   "årsskiftet 2024/2025).",
             "kilde": kilde("Finanstilsynet, Konkurransen i det norske bankmarkedet (2024), fotnote 1", FT_2024,
                            "2024-02-02")},
        ],
    }
    return katalog, kjeder


def antall_institusjoner(aar: int) -> tuple[int, int]:
    """Antall banker (inkl. filialer) og kredittforetak per 31.12., Norges Bank tabell 5."""
    import openpyxl

    ark = openpyxl.load_workbook(RAW / "bank" / FILER[aar], read_only=True, data_only=True)["Tabell 5"]
    bank = kf = 0
    for r in ark.iter_rows(values_only=True):
        celler = [c for c in r if c is not None]
        if not celler or not isinstance(celler[0], str):
            continue
        tall = [c for c in celler if isinstance(c, (int, float))]
        if not tall:
            continue
        if celler[0].startswith("Banker") or celler[0].startswith("Filialer av utenlandske banker"):
            bank += int(tall[0])
        elif celler[0].startswith("Kredittforetak"):
            kf += int(tall[0])
    if not bank:
        raise ValueError(f"bank {aar}: fant ikke antall banker i tabell 5")
    return bank, kf
