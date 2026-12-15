"""Uttrekk av Norges Råfisklags minsteprislister for torsk, hyse og sei, 2008–2021.

Kilde: rundskrivene «Minstepriser til fisker fra og med ...», hentet fra Internet Archive (Wayback Machine),
fordi Råfisklagets gamle nettsted (gammel.rafisklaget.no) ikke svarer lenger. Hvert rundskriv ligger i sin egen
mappe under data/raw/rafisklaget/rs_ÅÅÅÅ_NN/rundskriv.pdf (gitignorert), med nedlastingsloggen
data/raw/rafisklaget/nedlasting.json (rundskrivnummer, dato, original-URL og Wayback-URL).

PDF-ene er uklarerte data. Teksten hentes med pdftotext (poppler) som egen prosess; ingen PDF-kode kjøres i
Python. Noen lister har pristabellen som bilde. Prisene i dem er lest av fra bildet og står i MANUELL nedenfor,
merket i kolonnen «merknad».

Skriver data/forskning/minstepriser_rafisklaget.csv. Se docs/forskning/sluttsedler_forhandsregistrering.md,
del 12 og endringsloggen.

Kjør: python -I skript/forskning/rafisklaget_minstepris_uttrekk.py
"""

from __future__ import annotations

import csv
import datetime as dt
import json
import re
import subprocess
from pathlib import Path

ROT = Path(__file__).resolve().parents[2]
RAW = ROT / "data" / "raw" / "rafisklaget"
UT = ROT / "data" / "forskning" / "minstepriser_rafisklaget.csv"

MND = {"januar": 1, "februar": 2, "mars": 3, "april": 4, "mai": 5, "juni": 6, "juli": 7, "august": 8,
       "september": 9, "oktober": 10, "november": 11, "desember": 12}
# Dynamiske minstepriser kunngjort på nettsiden (ikke i rundskrivene) fra disse datoene (rundskriv 31/2016,
# 4/2017 og 34/2018). Etter datoen har listene «Se web» eller ingen pris for arten.
DYNAMISK_FRA = {"torsk": dt.date(2016, 10, 3), "sei": dt.date(2017, 1, 30), "hyse": dt.date(2018, 12, 17)}
# Hovedlistene. Rekkefølgen gir gyldighet: en liste gjelder til dagen før neste liste for samme art.
HOVEDLISTER = ["2011_01", "2011_13", "2011_22", "2012_03", "2012_17", "2012_26", "2012_35", "2013_17", "2013_29",
               "2013_38", "2014_15", "2014_21", "2014_28", "2015_14", "2015_24", "2015_29", "2016_17", "2016_28",
               "2016_36", "2017_17", "2017_23", "2017_30", "2018_16", "2018_29", "2018_33"]

# Priser lest av fra bilde (øre/kg). Nøkkel: rundskriv → liste av (art, tilstand, størrelsestekst, øre).
MANUELL: dict[str, list[tuple[str, str, str, int]]] = {
    "2015_14": [("torsk", "Sløyd uten hode", "minst 6 kg", 1625),
                ("torsk", "Sløyd uten hode", "minst 2,5 kg under 6 kg", 1500),
                ("torsk", "Sløyd uten hode", "minst 1 kg, under 2,5 kg", 1325),
                ("torsk", "Sløyd uten hode", "under 1 kg, lovlig fanget", 1100),
                ("hyse", "Sløyd uten hode", "minst 8 hg, snørefanget", 1300),
                ("hyse", "Sløyd uten hode", "minst 8 hg", 1050),
                ("hyse", "Sløyd uten hode", "under 8 hg", 700),
                ("sei", "Sløyd uten hode", "minst 2,3 kg", 1100),
                ("sei", "Sløyd uten hode", "minst 1,2 kg, under 2,3 kg", 950),
                ("sei", "Sløyd uten hode", "under 1,2 kg, lovlig fanget", 800),
                ("sei", "Rund", "minst 3,1 kg", 785),
                ("sei", "Rund", "minst 1,6 kg, under 3,1 kg", 674),
                ("sei", "Rund", "under 1,6 kg, lovlig fanget", 563)],
}
# Rundskriv som forlenger en liste til neste liste kommer (lest): 29/2011 viderefører 22/2011 «inntil videre»;
# 27/2014 forlenger 21/2014 til nye priser er fastsatt; 13/2015 forlenger 28/2014 til og med 10. mai 2015.
# Småhyse har lavere minstepris i en del av vårperioden (fotnote * eller ** i listen, lest):
# (liste) → (til og med, øre/kg for sløyd hyse under 8 hg i den perioden).
SMAAHYSE_VAAR = {"2016_17": (dt.date(2016, 5, 29), 500), "2017_17": (dt.date(2017, 6, 11), 500)}
FORLENGET = {"2011_22": "2011/29", "2014_21": "2014/27", "2014_28": "2015/13"}


def tekst(nr: str) -> str:
    pdf = RAW / f"rs_{nr}" / "rundskriv.pdf"
    return subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True, text=True,
                          check=False).stdout


def dato(s: str, aar_default: int) -> dt.date | None:
    m = re.search(r"(\d{1,2})\.?\s*([a-zæøå]+)\s*(\d{4})?", s)
    if not m or m.group(2) not in MND:
        return None
    return dt.date(int(m.group(3) or aar_default), MND[m.group(2)], int(m.group(1)))


def tall(s: str) -> float:
    return float(s.replace(",", "."))


def storrelse(s: str) -> tuple[float | None, float | None]:
    """Størrelsestekst fra listen → (fra kg, til kg). «minst X» er nedre grense, «under/u/ Y» øvre."""
    s = s.lower().replace("lovlig fanget", "").replace("snørefanget", "")
    enhet = 0.1 if "hg" in s else 1.0
    lo = hi = None
    m = re.search(r"(?:minst|m/)\s*(\d+(?:,\d+)?)", s)
    if m:
        lo = tall(m.group(1)) * enhet
    m = re.search(r"(?:under|u/)\s*(\d+(?:,\d+)?)", s)
    if m:
        hi = tall(m.group(1)) * enhet
    m = re.search(r"(\d+(?:,\d+)?)\s*(?:kg)?\s*-\s*(\d+(?:,\d+)?)", s)
    if m:
        lo, hi = tall(m.group(1)) * enhet, tall(m.group(2)) * enhet
    return lo, hi


def les_liste(nr: str) -> dict:
    t = tekst(nr)
    aar = int(nr[:4])
    hode = re.search(r"(?:fra og med|f\.o\.m\.?)\s+(\d{1,2}\.?\s*[a-zæøå]+(?:\s+\d{4})?)", t)
    utover = re.search(r"utover\s+(\d{1,2}\.?\s*[a-zæøå]+(?:\s+\d{4})?)", t)
    fra = dato(hode.group(1), aar) if hode else None
    if fra and nr.endswith(("_35", "_36", "_38", "_28", "_29", "_30", "_33")) and fra.month < 6:
        fra = fra.replace(year=aar + 1)
    til = dato(utover.group(1), fra.year if fra else aar) if utover else None
    if fra and til and til < fra:
        til = til.replace(year=til.year + 1)
    rader = []
    del_ = "sluh"
    for linje in t.splitlines():
        v = linje[:110]
        if re.match(r"\s*Rund sei:", v):
            del_ = "rund_sei"
            continue
        if re.match(r"\s*(Akkar:|Biprodukter|Restråstoff)", v):
            del_ = "annet"
        if re.search(r"\bRundfisk\b", v):
            del_ = "rundfisk"
        m = re.match(r"\s*(Torsk|Hyse|Sei),?\s+([^…]*?)\s*[…\.]+[^0-9]*?([A-Z]{0,3})\*?\s+(\d{3,5}|[Ss]e web)\b", v)
        if m and del_ in ("sluh", "rund_sei"):
            art, st, henv, pris = m.groups()
            tilst = "Rund" if del_ == "rund_sei" else "Sløyd uten hode"
            rader.append((art.lower(), tilst, st.strip(), None if pris.lower() == "se web" else int(pris)))
            continue
        m = re.match(r"\s*(Torsk|Hyse) ((?:minst |m/|u/|\d).*?)\s{2,}(\d{3,4})\b", v)
        if m and del_ == "rundfisk":
            rader.append((m.group(1).lower(), "Rund", m.group(2).strip(), int(m.group(3))))
    fak = {"torsk": (0.787, 1.200), "hyse": (0.814, 1.179), "sei": (0.889, None)}
    m = re.search(r"med\s+(\d,\d+)\.\s*Tilsvarende\s+faktorer\s+blir\s+(\d,\d+)\s+for\s+hyse,\s+(\d,\d+)\s+for\s+sei",
                  re.sub(r"\s+", " ", t))
    if m:
        fak["torsk"] = (tall(m.group(1)), fak["torsk"][1])
        fak["hyse"] = (tall(m.group(2)), fak["hyse"][1])
        fak["sei"] = (tall(m.group(3)), None)
    for art, tilst, st, ore in MANUELL.get(nr, []):
        rader.append((art, tilst, st, ore, "lest av fra bilde i PDF-en"))
    return {"nr": nr, "fra": fra, "til": til, "rader": rader, "faktorer": fak}


def main() -> None:
    logg = {re.sub(r"\D", "_", x["nr"]).strip("_"): x for x in json.loads((RAW / "nedlasting.json").read_text())}
    lister = [les_liste(n) for n in HOVEDLISTER]
    ut = []
    for i, L in enumerate(lister):
        info = logg[L["nr"]]
        for art in ("torsk", "hyse", "sei"):
            rader = [r for r in L["rader"] if r[0] == art]
            ekstra: list = []
            # gyldig til: dagen før neste liste, og ikke etter «ikke utover»-datoen
            neste = next((M["fra"] for M in lister[i + 1:] if M["fra"]), None)
            til = min(d for d in [L["til"], neste - dt.timedelta(days=1) if neste else None] if d)
            if L["nr"] in FORLENGET and neste:
                til = neste - dt.timedelta(days=1)
            fra = L["fra"]
            if fra >= DYNAMISK_FRA[art]:
                continue
            til = min(til, DYNAMISK_FRA[art] - dt.timedelta(days=1))
            for r in rader:
                _, tilst, st, ore = r[:4]
                if ore is None:
                    continue
                lo, hi = storrelse(st)
                rfra, rtil = fra, til
                m = re.search(r"\(fra (\d+)/(\d+) tom\. (\d+)/(\d+)\)", st)
                if m:  # periode i størrelsesteksten, f.eks. «Hyse u/11,2 hg (fra 24/4 tom. 11/6)»
                    rfra = dt.date(fra.year, int(m.group(2)), int(m.group(1)))
                    rtil = dt.date(fra.year, int(m.group(4)), int(m.group(3)))
                if (L["nr"] in SMAAHYSE_VAAR and art == "hyse" and tilst == "Sløyd uten hode"
                        and lo is None and hi is not None and hi < 1):
                    sl, sore = SMAAHYSE_VAAR[L["nr"]]
                    ekstra.append((rfra, sl, sore))
                    rfra = sl + dt.timedelta(days=1)
                snore = "snørefanget" in st
                merk = r[4] if len(r) > 4 else ""
                if L["nr"] in FORLENGET:
                    merk = (merk + "; " if merk else "") + f"forlenget med rundskriv {FORLENGET[L['nr']]}"
                basis = {"art": art, "kvalitet": "god vare (A)", "storrelse_tekst": st,
                         "fra_kg": None if lo is None else round(lo, 3), "til_kg": None if hi is None else round(hi, 3), "snorefanget": int(snore), "gyldig_fra": rfra.isoformat(),
                         "gyldig_til": rtil.isoformat(), "rundskriv_nr": L["nr"].replace("_", "/"),
                         "kilde_url": info["wayback"].replace("id_/", "/", 1),
                         "opprinnelig_url": "https://www.rafisklaget.no" + info["url"]}
                ut.append({**basis, "produkttilstand": tilst, "kr_per_kg": ore / 100, "avledet": 0,
                           "merknad": merk})
                for efra, etil, eore in ekstra:
                    ut.append({**basis, "gyldig_fra": efra.isoformat(), "gyldig_til": etil.isoformat(),
                               "produkttilstand": tilst, "kr_per_kg": eore / 100, "avledet": 0,
                               "merknad": "vårpris for småhyse (fotnote i listen)"})
                ekstra = []
                if tilst == "Sløyd uten hode":
                    fm, fo = L["faktorer"][art]
                    ut.append({**basis, "produkttilstand": "Sløyd med hode", "kr_per_kg": round(ore * fm) / 100,
                               "fra_kg": None if lo is None else round(lo / fm, 2),
                               "til_kg": None if hi is None else round(hi / fm, 2), "avledet": 1,
                               "merknad": f"omregnet fra sløyd uten hode med faktor {fm} (listens punkt A); "
                                          "størrelse delt på faktoren"})
                    if fo:
                        ut.append({**basis, "produkttilstand": "Sløyd uten hode og ørebein",
                                   "kr_per_kg": round(ore * fo) / 100,
                                   "fra_kg": None if lo is None else round(lo / fo, 2),
                                   "til_kg": None if hi is None else round(hi / fo, 2), "avledet": 1,
                                   "merknad": f"omregnet fra sløyd uten hode med faktor {fo} (listens punkt B); "
                                              "størrelse delt på faktoren"})
    kol = ["art", "produkttilstand", "kvalitet", "storrelse_tekst", "fra_kg", "til_kg", "snorefanget", "gyldig_fra",
           "gyldig_til", "kr_per_kg", "avledet", "rundskriv_nr", "kilde_url", "opprinnelig_url", "merknad"]
    UT.parent.mkdir(parents=True, exist_ok=True)
    with UT.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=kol)
        w.writeheader()
        w.writerows(ut)
    for L in lister:
        n = {a: sum(1 for r in L["rader"] if r[0] == a) for a in ("torsk", "hyse", "sei")}
        print(L["nr"], L["fra"], L["til"], n, L["faktorer"]["torsk"][0], L["faktorer"]["sei"][0])
    print(f"{len(ut)} rader skrevet til {UT.relative_to(ROT)}")


if __name__ == "__main__":
    main()
