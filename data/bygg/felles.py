"""Felles hjelpere for katalogbyggingen: kilder, andelsanslag.csv, Brreg-oppslag, validering og skriving.

Formatet som skrives, er definert i motor/src/modell.ts (Kjede, Katalog, Katalogkjede).
"""

from __future__ import annotations

import csv
import json
import math
import re
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROT = Path(__file__).resolve().parents[2]
DATA = ROT / "data"
RAW = DATA / "raw"
UT = ROT / "web" / "public" / "katalog"

TOLERANSE = 0.005
MALEGRUNNLAG = {"volum", "omsetning", "abonnement", "trafikk", "annet"}
KONKURRANSEFORMER = {"cournot", "logit", "ces", "ukjent"}
RESTANTAKELSER = {"atomistisk", "en_aktor", "som_observert"}
TILGANGSTYPER = {"eksklusiv_selgerkrav", "eksklusiv_kjoperkrav", "leveringsnekt", "eierbinding", "friksjon", "annet"}


# ---------------------------------------------------------------- to språk
#
# Datatekstene er på norsk med engelsk utgave i et parallelt felt med endelsen «En» (motor/src/modell.ts):
# tekst/tekstEn, merknad/merknadEn, navn/navnEn, marked/markedEn, beskrivelse/beskrivelseEn og
# antakelser/antakelserEn. I byggerne skrives en tospråklig tekst som paret (norsk, engelsk), rett ved
# siden av hverandre. Egennavn og dokumenttitler står uoversatt også på engelsk.


def _del(t):
    """(nb, en) → (nb, en); en ren streng gir (t, None)."""
    if isinstance(t, tuple):
        return t
    return t, None


def to(**felt) -> dict:
    """Tospråklige felt: to(navn=("Fartøy", "Vessel")) → {"navn": "Fartøy", "navnEn": "Vessel"}."""
    ut: dict = {}
    for navn, verdi in felt.items():
        n, e = _del(verdi)
        ut[navn] = n
        if e is not None:
            ut[navn + "En"] = e
    return ut


def antakelser(par: list) -> dict:
    """Liste med (nb, en)-par → {"antakelser": [...], "antakelserEn": [...]}."""
    return {"antakelser": [a for a, _ in par], "antakelserEn": [b for _, b in par]}


def merknad(k: dict, m, foran: bool = True) -> dict:
    """Kopi av kilden k med merknaden m (nb, en) lagt foran (eller i stedet for, med foran=False) k sin."""
    n, e = _del(m)
    ut = {key: v for key, v in k.items() if key not in ("merknad", "merknadEn")}
    if foran and k.get("merknad"):
        n = f"{n} {k['merknad']}"
        if e is not None:
            e = f"{e} {k.get('merknadEn', k['merknad'])}"
    ut["merknad"] = n
    if e is not None:
        ut["merknadEn"] = e
    return ut


def kilde(tekst, url: str | None = None, dato: str | int | None = None, merknad=None) -> dict:
    """Kilde med tekst og merknad, hver som streng eller (nb, en)-par."""
    k: dict = to(tekst=tekst)
    if url:
        k["url"] = url
    if dato is not None:
        k["dato"] = str(dato)
    if merknad:
        k.update(to(merknad=merknad))
    return k


def slug(tekst: str) -> str:
    t = tekst.lower()
    for a, b in (("æ", "ae"), ("ø", "o"), ("å", "a"), ("é", "e"), ("ü", "u"), ("ö", "o"), ("ä", "a")):
        t = t.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


# ---------------------------------------------------------------- andelsanslag.csv

def les_andelsanslag() -> list[dict]:
    with open(DATA / "andelsanslag.csv", encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter=";"))


def rad_kilde(r: dict, merknad=None, en: dict[str, str] | None = None) -> dict:
    """Kilde for en rad i andelsanslag.csv. `en` er en ordbok norsk → engelsk for tekstene i radene
    (dokument, opprinnelig_kilde, merknad), lagt i kjedens modul; `merknad` kan være et (nb, en)-par."""
    en = en or {}

    def eng(x: str) -> str | None:
        return en.get(x) if x else x

    m_nb, m_en = _del(merknad) if merknad else ("", "")
    tekst = r["dokument"]
    tekst_en = eng(tekst)
    if r.get("opprinnelig_kilde"):
        tekst += f" ({r['opprinnelig_kilde']})"
        o = eng(r["opprinnelig_kilde"])
        tekst_en = f"{tekst_en} ({o})" if tekst_en is not None and o is not None else None
    rm = r.get("merknad") or ""
    m = "; ".join(x for x in (rm, m_nb) if x)
    rm_en = eng(rm)
    m_en = "; ".join(x for x in (rm_en, m_en) if x) if rm_en is not None and m_en is not None else None
    return kilde((tekst, tekst_en) if tekst_en is not None else tekst, r.get("url") or None, r.get("aar"),
                 None if not m else (m, m_en) if m_en is not None else m)


def tall(verdi: str) -> float:
    return float(verdi.replace(",", ".").strip())


# ---------------------------------------------------------------- Brreg

BRREG_CACHE = RAW / "brreg_navn.json"


def brreg_navn(orgnr: list[str]) -> dict[str, dict]:
    """Slår opp navn (og historiske navn) i Enhetsregisteret. Mellomlagres i data/raw/brreg_navn.json."""
    cache: dict[str, dict] = {}
    if BRREG_CACHE.exists():
        cache = json.loads(BRREG_CACHE.read_text(encoding="utf-8"))
    mangler = [o for o in set(orgnr) if o and re.fullmatch(r"\d{9}", o) and o not in cache]

    def hent(o: str) -> tuple[str, dict]:
        for sti in ("enheter", "underenheter"):
            url = f"https://data.brreg.no/enhetsregisteret/api/{sti}/{o}"
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"Accept": "application/json"}),
                                            timeout=30) as r:
                    j = json.load(r)
            except urllib.error.HTTPError as e:
                if e.code == 410:
                    j = json.load(e)
                else:
                    continue
            except Exception:
                continue
            if j.get("navn"):
                return o, {"navn": j["navn"], "historiskeNavn": j.get("historiskeNavn", []),
                           "overordnet": j.get("overordnetEnhet")}
        return o, {}

    if mangler:
        print(f"  Brreg-oppslag for {len(mangler)} organisasjonsnumre", flush=True)
        with ThreadPoolExecutor(8) as ex:
            for o, v in ex.map(hent, mangler):
                cache[o] = v
        BRREG_CACHE.parent.mkdir(parents=True, exist_ok=True)
        BRREG_CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    return cache


def navn_i_aar(info: dict, aar: int) -> str | None:
    """Navnet enheten hadde midt i året, hvis historikken sier noe; ellers dagens navn."""
    if not info:
        return None
    dato = f"{aar}-07-01"
    for h in info.get("historiskeNavn", []):
        fra, til = (h.get("fraDato") or "")[:10], (h.get("tilDato") or "")[:10]
        if (not fra or fra <= dato) and (not til or dato < til):
            return h["navn"]
    return info["navn"]


# ---------------------------------------------------------------- validering

def valider(kj: dict) -> list[str]:
    feil: list[str] = []
    navn = f"{kj.get('id')}/{kj.get('aar')}"
    for felt in ("id", "navn", "aar", "ledd", "leddpar"):
        if felt not in kj:
            feil.append(f"{navn}: mangler {felt}")
    if feil:
        return feil
    ledd = kj["ledd"]
    if len(kj["leddpar"]) != len(ledd) - 1:
        feil.append(f"{navn}: leddpar.length {len(kj['leddpar'])} ≠ ledd.length − 1 ({len(ledd) - 1})")
    if len({l["id"] for l in ledd}) != len(ledd):
        feil.append(f"{navn}: ledd-id-er er ikke unike")
    idsett = []
    for l in ledd:
        ln = f"{navn}/{l['id']}"
        ids = [a["id"] for a in l["aktorer"]]
        if len(set(ids)) != len(ids):
            dup = sorted({i for i in ids if ids.count(i) > 1})
            feil.append(f"{ln}: aktør-id-er er ikke unike: {dup[:5]}")
        idsett.append(set(ids))
        if l["malegrunnlag"] not in MALEGRUNNLAG:
            feil.append(f"{ln}: ukjent målegrunnlag {l['malegrunnlag']}")
        if l["konkurranseform"] not in KONKURRANSEFORMER:
            feil.append(f"{ln}: ukjent konkurranseform {l['konkurranseform']}")
        if l.get("restantakelse") and l["restantakelse"] not in RESTANTAKELSER:
            feil.append(f"{ln}: ukjent restantakelse")
        s = 0.0
        for a in l["aktorer"]:
            v = a.get("andel")
            if not isinstance(v, (int, float)) or math.isnan(v) or v < 0 or v > 1:
                feil.append(f"{ln}/{a['id']}: andel {v} utenfor [0, 1]")
            else:
                s += v
        if s > 1 + TOLERANSE:
            feil.append(f"{ln}: sum andeler {s:.4f} > 1")
        d = l.get("dekningsgrad")
        if d is not None and (d < 0 or d > 1 or abs(d - s) > TOLERANSE):
            feil.append(f"{ln}: dekningsgrad {d} stemmer ikke med sum andeler {s:.4f}")
        if sum(1 for a in l["aktorer"] if a.get("import")) > 1:
            feil.append(f"{ln}: mer enn én importaktør")
        if l.get("antallTak") is not None and l["antallTak"] < len(l["aktorer"]):
            feil.append(f"{ln}: antallTak {l['antallTak']} < antall aktører {len(l['aktorer'])}")
        for p in ("parameter", "utenforandel"):
            if l.get(p) and l[p]["min"] > l[p]["max"]:
                feil.append(f"{ln}: {p} min > max")
    for i, lp in enumerate(kj["leddpar"]):
        if lp.get("t") != i:
            feil.append(f"{navn}: leddpar[{i}].t = {lp.get('t')}")
            continue
        if i + 1 >= len(idsett):
            continue
        for tg in lp.get("tilgang", []):
            if tg["fra"] not in idsett[i] or tg["til"] not in idsett[i + 1]:
                feil.append(f"{navn}: tilgang {tg['fra']} → {tg['til']} viser til ukjent aktør")
            if not 0 <= tg["verdi"] <= 1:
                feil.append(f"{navn}: tilgang {tg['fra']} → {tg['til']} verdi {tg['verdi']}")
            if tg.get("type") and tg["type"] not in TILGANGSTYPER:
                feil.append(f"{navn}: ukjent tilgangstype {tg['type']}")
        for st in lp.get("strommer", []) or []:
            if st["fra"] not in idsett[i] or st["til"] not in idsett[i + 1]:
                feil.append(f"{navn}: strøm {st['fra']} → {st['til']} viser til ukjent aktør")
            if st["volum"] < 0:
                feil.append(f"{navn}: negativ strøm")
    return feil


def rund(x: float, n: int = 6) -> float:
    return float(round(x, n))


def skriv_json(sti: Path, obj) -> None:
    sti.parent.mkdir(parents=True, exist_ok=True)
    sti.write_text(json.dumps(obj, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def dekning(aktorer: list[dict]) -> float:
    """Dekningsgraden: summen av andelene, avrundet og begrenset til [0, 1]."""
    return min(1.0, rund(sum(a["andel"] for a in aktorer)))


def nb(x: float, des: int = 3) -> str:
    """Tall med desimalkomma (norsk), f.eks. nb(3.9753) = '3,975'."""
    return f"{x:.{des}f}".replace(".", ",")


def nb_pst(x: float, des: int = 1) -> str:
    """Andel som prosent med desimalkomma og mellomrom, f.eks. nb_pst(0.525) = '52,5 %'."""
    return f"{x * 100:.{des}f} %".replace(".", ",")


def en_pst(x: float, des: int = 1) -> str:
    """Andel som prosent på engelsk, f.eks. en_pst(0.525) = '52.5%'."""
    return f"{x * 100:.{des}f}%"


BRREG_NACE = RAW / "brreg_nace.json"


def brreg_nace(orgnr: list[str]) -> dict[str, list[str]]:
    """Næringskodene (SN2025, slik de står i dag) for hovedenheter i Enhetsregisteret.

    Mellomlagres i data/raw/brreg_nace.json. Slettede enheter (410) gir koden de hadde ved sletting, hvis den
    er med i svaret; ellers tom liste.
    """
    cache: dict[str, list[str]] = {}
    if BRREG_NACE.exists():
        cache = json.loads(BRREG_NACE.read_text(encoding="utf-8"))
    mangler = [o for o in set(orgnr) if o and re.fullmatch(r"\d{9}", o) and o not in cache]

    def hent(o: str) -> tuple[str, list[str]]:
        url = f"https://data.brreg.no/enhetsregisteret/api/enheter/{o}"
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"Accept": "application/json"}),
                                        timeout=30) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 410:
                return o, []
            j = json.load(e)
        except Exception:
            return o, []
        return o, [j[k]["kode"] for k in ("naeringskode1", "naeringskode2", "naeringskode3") if j.get(k)]

    if mangler:
        print(f"  Brreg-oppslag (næringskode) for {len(mangler)} organisasjonsnumre", flush=True)
        with ThreadPoolExecutor(8) as ex:
            for o, v in ex.map(hent, mangler):
                cache[o] = v
        BRREG_NACE.parent.mkdir(parents=True, exist_ok=True)
        BRREG_NACE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")
    return cache
