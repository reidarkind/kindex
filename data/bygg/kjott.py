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
from collections import defaultdict

import dagligvare
from felles import DATA, dekning, kilde, les_andelsanslag, rad_kilde, rund, tall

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

    def kilde(self, aar: int, serie: str, art: str, aktoer: str, merknad: str | None = None) -> dict:
        r = self.rad(aar, serie, art, aktoer)
        m = "; ".join(x for x in (r.get("merknad") or "", merknad or "") if x)
        return kilde(f"{r['dokument']}, {r['sted']}", r["url"] or None, aar, m or None)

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
                    "kilde": rad_kilde(r, "kjedeandel av all dagligvare, brukt som andel av kjøttsalget")}
                   for aid, r in best.items()), key=lambda a: -a["andel"])


def bygg_aar(aar: int, s: Serie, rader: list[dict]) -> dict:
    # ---------------- import og vekter
    prod = {a: s.produksjon(aar, a) for a in ARTER}
    imp = {a: s.verdi(aar, "Ldir markedsbalanse", a, "import") for a in ARTER}
    tilf = {a: s.tilfort(aar, a) for a in ARTER}
    m = sum(imp.values()) / sum(tilf.values())
    innenlands = 1 - m

    def vektet(navn: str) -> tuple[float, str]:
        tonn, deler = 0.0, []
        for a in ARTER:
            n = s.verdi(aar, "dyr per slakterikonsern", a, navn, 0.0)
            tot = s.verdi(aar, "dyr per slakterikonsern", a, "Totalt")
            tonn += n / tot * prod[a]
            deler.append(f"{a} {n / tot:.1%}")
        return tonn / sum(prod.values()), ", ".join(deler)

    # ---------------- slakteri (andel av tilført volum; import egen aktør)
    nortura = s.verdi(aar, "Norturas andel av avregnet slakt", "storfe+småfe+gris+hest", "Nortura") / 100
    slakteri = [{"id": "nortura", "navn": "Nortura", "andel": rund(nortura * innenlands), "konsern": "Nortura",
                 "kilde": s.kilde(aar, "Norturas andel av avregnet slakt", "storfe+småfe+gris+hest", "Nortura",
                                  f"Andel av innenlands slakt ({nortura:.1%}) ganget med norsk andel av tilført "
                                  f"volum ({innenlands:.1%}).")}]
    innenlandsk_andel = {"nortura": nortura}
    for pid, pnavn in PRIVATE:
        andel, txt = vektet(NAVN_I_CSV[pid])
        if andel <= 0:
            continue
        innenlandsk_andel[pid] = andel
        a = {"id": pid, "navn": pnavn, "andel": rund(andel * innenlands), "anslatt": True,
             "kilde": s.kilde(aar, "dyr per slakterikonsern", "storfe", NAVN_I_CSV[pid],
                              "Anslag: andel av antall dyr per dyreslag vektet med norsk produksjon per dyreslag "
                              f"(Ldir), ganget med norsk andel av tilført volum. Andel dyr: {txt}.")}
        if pid in KONSERN:
            a["konsern"] = KONSERN[pid]
        slakteri.append(a)
    slakteri.append({"id": "import", "navn": "Import (kjøtt, tolltariffens kap. 2)", "andel": rund(m), "import": True,
                     "kilde": kilde("Landbruksdirektoratet, markedsrapport: produksjon og handel av storfe-, svine- "
                                    "og sau/lammekjøtt", LDIR, aar,
                                    "Import i produktvekt delt på totalt tilført (produksjon + import − eksport) "
                                    "summert over storfe, gris og sau/lam: "
                                    + ", ".join(f"{a} {imp[a]:,.0f} av {tilf[a]:,.0f} t".replace(",", " ")
                                                for a in ARTER) + ".")})
    slakteri.sort(key=lambda a: -a["andel"])
    n_andre = max(int(s.verdi(aar, "antall slakterier i Andre", a, "Andre", 0)) for a in ARTER)
    tak_sl = len(slakteri) + n_andre

    # ---------------- foredling
    nortura_fo = finn(rader, "foredling", "Nortura")
    nf_oms = finn(rader, "omsetning foredling", "Nordfjord Kjøtt")
    ind_oms = finn(rader, "omsetning kjøttindustri (SN 10.1)", "alle")
    n_foretak = finn(rader, "antall foretak kjøttindustri (SN 10.1)", "alle")

    def integrert_k(navn: str, andel: float) -> dict:
        return kilde(f"Anslag fra slakteandelen ({andel:.1%} av innenlands slakt)", V2014_13, aar,
                     f"Anslag: {navn} antas å foredle sitt eget slakt og ikke mer, slik at foredlingsandelen settes lik "
                     "andelen av innenlands slakt. Furuseth beskrives som vertikalt integrert i slakting, nedskjæring "
                     "og konsumentpakking (V2014-13, avsn. 170); Fatland driver tilsvarende. Ingen kilde oppgir andeler.")

    foredling = [
        {"id": "nortura", "navn": "Nortura (Gilde, Prior, Norfersk)", "andel": rund(tall(nortura_fo["verdi"]) / 100),
         "konsern": "Nortura", "anslatt": aar != 2024,
         "kilde": rad_kilde(nortura_fo, None if aar == 2024 else "omtrentlig tall for om lag 2024, brukt for alle år")},
        {"id": "fatland", "navn": "Fatland", "andel": rund(innenlandsk_andel["fatland"]), "konsern": "Fatland",
         "anslatt": True, "kilde": integrert_k("Fatland", innenlandsk_andel["fatland"])},
        {"id": "furuseth", "navn": "Furuseth", "andel": rund(innenlandsk_andel["furuseth"]), "konsern": "Furuseth",
         "anslatt": True, "kilde": integrert_k("Furuseth", innenlandsk_andel["furuseth"])},
        {"id": "nordfjord", "navn": "Nordfjord Kjøtt", "konsern": "Nordfjord Kjøtt",
         "andel": rund(tall(nf_oms["verdi"]) / tall(ind_oms["verdi"])), "anslatt": True,
         "kilde": kilde("Nordfjord Kjøtts omsetning delt på omsetningen i kjøttindustrien (SN 10.1), 2024",
                        nf_oms["url"], 2024,
                        f"Anslag: {tall(nf_oms['verdi']):.0f} mill. kr / {tall(ind_oms['verdi']):.0f} mill. kr "
                        "(SSB tabell 12910). Omsetningsandel, ikke volum; nevneren inkluderer slakting og fjørfe. "
                        "2024-tallet er brukt for alle år.")},
    ]
    foredling.sort(key=lambda a: -a["andel"])

    # ---------------- dagligvarekjede
    kjeder = kjedeandeler(aar)

    # ---------------- tilgang
    def eierbinding(a: str) -> dict:
        return {"fra": a, "til": a, "verdi": 1, "type": "eierbinding",
                "kilde": kilde("Samme konsern slakter og foredler (søylestruktur)", RURALIS, 2025,
                               "Nortura skar selv om lag 70 % av eget slakt i 2019 (Ruralis, figur 5); lenken er "
                               "markert, ikke stengt mot andre.")}

    sl_ids = {a["id"] for a in slakteri}
    tilgang_sl_fo = [eierbinding(a) for a in ("nortura", "fatland", "furuseth", "nordfjord") if a in sl_ids]
    nordfjord_k = kilde("Menon 67/2022, s. 13", MENON, 2022,
                        "«Nordfjord produserer kjøttprodukter eksklusivt for Rema 1000» og «leverer i dag sine "
                        "produkter kun til REMA 1000». Eksklusiv leveringsavtale; Rema eier ikke Nordfjord. "
                        "Antatt å gjelde hele perioden.")
    tilgang_fo_kj = [{"fra": "nordfjord", "til": k["id"], "verdi": 0, "type": "eksklusiv_kjoperkrav",
                      "kilde": nordfjord_k} for k in kjeder if k["id"] != "rema"]
    tilgang_fo_kj += [
        {"fra": "nordfjord", "til": "rema", "verdi": 1, "type": "eksklusiv_kjoperkrav", "kilde": nordfjord_k},
        {"fra": "fatland", "til": "coop", "verdi": 1, "type": "annet", "kilde": kilde(
            "Ruralis arbeidsnotat 1 (2025), s. 6; Menon 67/2022, s. 13", RURALIS, 2025,
            "«Nordfjordkjøtt og Fatland er i noe ulik grad knyttet til hver sin dagligvarekjede, hhv. Rema og "
            "Coop». Fatland lager også egne merkevarer for NorgesGruppen (Menon), så lenkene er ikke stengt.")},
        {"fra": "nortura", "til": "ng", "verdi": 1, "type": "annet", "kilde": kilde(
            "Menon 67/2022, s. 13–14; Ruralis arbeidsnotat 1 (2025), s. 6", MENON, 2022,
            "Nortura leverer ferskt kjøtt eksklusivt for NorgesGruppen gjennom Norfersk, men «betjener alle "
            "kjeder på like vilkår» (Ruralis). Markert, ikke stengt.")},
    ]

    hus = finn(rader, "antall husdyrbruk", "alle")
    kjede = {
        "id": ID,
        "navn": "Kjøtt: bonde → slakteri → foredling → dagligvarekjede",
        "beskrivelse": "Rødt kjøtt og gris i Norge: søylene Nortura, Fatland, Furuseth og Nordfjord Kjøtt, de mindre "
                       "private slakteriene, import, og bindingene til dagligvarekjedene.",
        "aar": aar,
        "ledd": [
            {"id": "bonde", "navn": "Bonde", "marked": "Husdyrprodusenter (storfe, småfe, gris), Norge",
             "aktorer": [], "malegrunnlag": "volum", "dekningsgrad": 0.0, "restantakelse": "atomistisk",
             "antallTak": int(tall(hus["verdi"])), "konkurranseform": "ukjent", "kilde": rad_kilde(hus)},
            {"id": "slakteri", "navn": "Slakteri og import",
             "marked": "Tilført kjøtt av storfe, småfe og gris i Norge: innenlands slakt (avregnet) og import",
             "aktorer": slakteri, "malegrunnlag": "volum", "dekningsgrad": dekning(slakteri),
             "restantakelse": "atomistisk", "antallTak": tak_sl, "konkurranseform": "ukjent",
             "kilde": kilde("Kjøttets tilstand (Animalia) og Landbruksdirektoratets markedsrapport", ANIMALIA, aar,
                            f"Norsk andel av tilført volum {innenlands:.1%}, import {m:.1%}. Uobservert rest: "
                            f"{n_andre} mindre slakterier («Andre» hos Animalia); antallTak = aktører + {n_andre}.")},
            {"id": "foredling", "navn": "Foredling", "marked": "Nedskjæring og foredling av rødt kjøtt og gris, Norge",
             "aktorer": foredling, "malegrunnlag": "annet", "dekningsgrad": dekning(foredling),
             "restantakelse": "atomistisk", "antallTak": int(tall(n_foretak["verdi"])), "konkurranseform": "ukjent",
             "kilde": kilde("Ruralis 2025; anslag fra slakteandeler; SSB tabell 12910", RURALIS, aar,
                            "Blandet målegrunnlag: Nortura volum (ca., om lag 2024), Fatland og Furuseth anslått fra "
                            "slakt i året, Nordfjord omsetning (2024).")},
            {"id": "kjede", "navn": "Dagligvarekjede", "marked": "Dagligvarehandel i butikk, Norge",
             "aktorer": kjeder, "malegrunnlag": "omsetning", "dekningsgrad": dekning(kjeder),
             "restantakelse": "en_aktor" if dekning(kjeder) >= 0.99 else "atomistisk", "konkurranseform": "logit",
             "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
             "utenforandel": {"min": 0.02, "max": 0.30, "sentral": 0.10},
             "kilde": kilde("Dagligvarekjeden i katalogen, samme år (se kilde per aktør)", None, aar)},
        ],
        "leddpar": [
            {"t": 0, "tilgang": []},
            {"t": 1, "tilgang": tilgang_sl_fo},
            {"t": 2, "tilgang": tilgang_fo_kj},
        ],
        "kilder": [
            kilde("Animalia, Kjøttets tilstand (utgavene 2016–2026)", ANIMALIA, "2016–2026",
                  "Utgavene 2021–2026 ligger på animalia.no; 2016–2020 er hentet fra Internet Archive fordi de gamle "
                  "lenkene gir 404. Ingen lisens oppgitt."),
            kilde("Landbruksdirektoratet, Markedsrapport (2018–2025)", LDIR, "2018–2026", "Ingen lisens oppgitt."),
            kilde("Ruralis arbeidsnotat 1: Kjøttsektor i endring (Pettersen og Mittenzwei 2025)", RURALIS, 2025),
            kilde("Menon 67/2022: EMV og aktørene i dagligvareverdikjeden", MENON, 2022),
            kilde("Konkurransetilsynet, vedtak V2014-13 Nortura/Prima", V2014_13, 2014),
        ],
        "antakelser": [
            "Avgrensning: rødt kjøtt og gris (storfe, småfe, gris). Kylling og egg er holdt utenfor; der eier Rema "
            "Norsk Kylling, som ville vært en eierbinding i en egen kyllingkjede.",
            "Slakterileddet er tilført volum i Norge: innenlands slakt pluss import. Nortura har sin offisielle andel "
            "av avregnet slakt (Animalia, kilde Nortura Totalmarked ref. Landbruksdirektoratet). Fatland, Furuseth, "
            "Prima, Midt-Norge Slakteri, Kvål/Eidsmo Dullum, Horns og Nordfjord Kjøtt er anslått fra andel av antall "
            "dyr per dyreslag ved slakteriene, vektet med norsk produksjon per dyreslag. Metoden er kontrollert på "
            "Nortura: den gir 61,6 % mot offisielt 61,4 % i 2025 og ligger 0–1,4 prosentpoeng over i 2015–2024. "
            "De innenlandske andelene er ganget med norsk andel av tilført volum.",
            "Prima Slakt eies av Nortura etter V2014-13 (Nortura overtok 100 % av aksjene), men slakter for Prima "
            "(leieslakt) og står som egen enhet hos Animalia. Norturas offisielle andel er uten Prima (grisandelen "
            "regnet fra dyretall uten Prima er 57,9 % mot offisielt 57,7 % i 2025). Prima er derfor egen aktør, "
            "ikke slått sammen med Nortura.",
            "Import er Landbruksdirektoratets handelstall under tolltariffens kapittel 2 (kjøtt og slakteavfall, "
            "unntatt lever) i produktvekt, mens norsk produksjon er slaktevekt. Bearbeidede kjøttvarer (kap. 16) er "
            "ikke med. Importandelen er derfor noe for lav målt i slaktevekt. Import av svinekjøtt omfatter også "
            "slakteavfall og bacon (kap. 2.06, 2.09, 2.10), ikke bare 02.03.",
            "Norsk produksjon av svinekjøtt i 2015 er tatt fra Animalia (135 355 t), fordi Markedsrapport 2025 "
            "oppgir 122 665 t for 2015, som ligner 2008-tallet (122 685 t). Importen for 2015 er fra Ldir.",
            "Bondeleddet har ingen observerte andeler: vel 26 000 husdyrbruk (2024, brukt for alle år) som atomistisk "
            "rest. Bøndenes medlemskap i Nortura (samvirke, mottaksplikt) er ikke modellert som binding.",
            "Foredling: blandet målegrunnlag (satt til 'annet'). Norturas andel (ca. 45 %, Ruralis, om lag 2024) og "
            "Nordfjord Kjøtts omsetningsandel (2024) er brukt for alle år og merket som anslått. Fatland og Furuseth "
            "er antatt å foredle eget slakt (foredlingsandel = andel av innenlands slakt i året). Grilstad, "
            "Grøstadgris (eid av NorgesGruppen), Prima Kjøtt og andre mangler andeler og ligger i resten.",
            "Kjedeleddet bruker kjedenes andel av all dagligvare (dagligvarekjeden i katalogen, samme år og samme "
            "kildevalg) som andel av kjøttsalget. Når andelene summerer til minst 0,99, er resten avrunding i "
            "kildene og behandles som én aktør (restantakelse en_aktor), ellers som atomistisk rest.",
            "Bindinger: Nordfjord Kjøtt leverer bare til Rema 1000 (eksklusiv avtale, Menon 2022) – lenkene til "
            "andre kjeder er stengt; dette er antatt for hele perioden. Fatland–Coop og Nortura–NorgesGruppen "
            "(Norfersk) er markert, men åpne. Ruralis anslår at kanskje bare 10 % av skåret vare handles på tvers av "
            "søylene; det er ikke regnet om til hemmede lenker. Import → foredling er åpen.",
            "Slakteri → foredling: samme konsern på begge ledd er markert som eierbinding (åpen). Nortura har "
            "forsyningsplikt som markedsregulator og selger helt slakt til andre, så lenkene ut av Nortura er åpne.",
            "Konkurranseform: bonde, slakteri og foredling er satt til ukjent (målpriser i jordbruksavtalen og "
            "Norturas rolle som markedsregulator gjør standardmodellene lite treffende). Kjedeleddet logit med "
            "ε 2–4 og S₀ 2–30 % som i Coop/ICA-casen. Feltet parameter inneholder ε, ikke α.",
        ] + (["Nordfjord Kjøtt er ikke lenger i Animalias slakteritabell i 2025 og er bare med på foredlingsleddet."]
             if "nordfjord" not in sl_ids else []),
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
            {"aar": 2014, "tekst": "Nortura kjøper Prima Slakt; godkjent på vilkår (V2014-13).",
             "kilde": kilde("Konkurransetilsynet, vedtak V2014-13", V2014_13, "2014-10-22")},
        ],
    }
    return katalog, kjeder
