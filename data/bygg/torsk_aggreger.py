"""Aggregerer Fiskeridirektoratets seddeldata for en art (standard torsk) til fartøy × kjøper per år.

Leser årsfilene `fangstdata_ÅÅÅÅ.csv.zip` (lastes ned til data/raw/fiskeridir/ hvis de mangler)
direkte fra zip, i biter, og skriver et lite mellomlager per år til data/raw/sjomat/torsk_agg_ÅÅÅÅ.csv.
Mellomlageret brukes på nytt ved neste kjøring. Ingenting her committes.

Avgrensning: Art - FDIR ∈ {Torsk, Nordøstarktisk torsk}, sluttseddel, Rundvekt > 0.
Norske og utenlandske fartøy tas med (utenlandske blir importaktøren). Tom kjøper-ID beholdes
som tom streng, slik at dekningsgraden på kjøperleddet kan regnes.

Fra 2022 er «Mottaker ID» tom i det åpne uttrekket. Kjøperen avledes da fra «Mottaksstasjon»
(Mattilsynets godkjenningsnummer for anlegget) via Fiskeridirektoratets kjøperregister (åpent API,
NLOD), som gir organisasjonsnummeret til hovedenheten som eier kjøpsstedet. Fryselagre og
terminaler (kjøpsstedtype FROZEN_STORAGE_FACILITY_T, eller stasjoner som hadde flere kjøpere i
2019–2021) har mange kjøpere per stasjon; der finnes ingen observert kjøper. Volumet der fordeles
(anslag, issue #7) etter kjøperfordelingen i 2019–2021: fartøy × stasjon, ellers fartøy, ellers
stasjon, ellers fartøygruppe. Fordelte rader har fordelt = 1. Se stasjonskart() og fordel().
"""

from __future__ import annotations

import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
RAW = ROT / "data" / "raw"
FISKERIDIR = RAW / "fiskeridir"
CACHE = RAW / "sjomat"
URL = "https://register.fiskeridir.no/uttrekk/fangstdata_{aar}.csv.zip"
KJOPERREGISTER = RAW / "fiskeridir_kjoper"
KJOPERREGISTER_URL = "https://api.fiskeridir.no/buyer-api/v1/locations?per_page=1000&page={side}"
FORSTE_AVLEDET = 2022          # første år uten kjøper-ID i det åpne uttrekket
HISTORIKK = (2019, 2020, 2021)  # år med kjøper-ID som brukes til å kjenne igjen enkeltkjøperstasjoner
ENKELTKJOPER = 0.9             # stasjonen regnes som enkeltkjøperstasjon når én kjøper har minst 90 %

KOLONNER = [
    "Dokumenttype",
    "Mottaker ID",
    "Landingsfylke",
    "Fartøy ID",
    "Fartøynavn",
    "Fartøyfylke",
    "Fartøynasjonalitet gruppe",
    "Lengdegruppe (kode)",
    "Redskap - hovedgruppe",
    "Art - FDIR",
    "Rundvekt",
    "Beløp for fisker",
]
NOKLER = [
    "Fartøy ID",
    "Fartøynavn",
    "Fartøyfylke",
    "Fartøynasjonalitet gruppe",
    "Lengdegruppe (kode)",
    "Redskap - hovedgruppe",
    "Mottaker ID",
    "Landingsfylke",
]


STASJON = "Mottaksstasjon"

# Artene som kan aggregeres: id → mengden av «Art - FDIR» som tas med. Torsk er standard (torskekjeden).
ARTER: dict[str, frozenset[str]] = {
    "torsk": frozenset({"Torsk", "Nordøstarktisk torsk"}),
    "hyse": frozenset({"Hyse", "Nordøstarktisk hyse"}),
    "sei": frozenset({"Sei"}),
    "makrell": frozenset({"Makrell"}),
    "sild": frozenset({"Norsk vårgytende sild", "Nordsjøsild", "Skagerraksild", "Fjordsild"}),
    "kongekrabbe": frozenset({"Kongekrabbe", "Kongekrabbe, han-", "Kongekrabbe, hann-", "Kongekrabbe, hun-",
                              "Kongekrabbe, hunn-"}),
}


def last_ned(aar: int) -> Path:
    FISKERIDIR.mkdir(parents=True, exist_ok=True)
    mal = FISKERIDIR / f"fangstdata_{aar}.csv.zip"
    if not mal.exists():
        print(f"  laster ned {URL.format(aar=aar)}", flush=True)
        tmp = mal.with_suffix(".part")
        urllib.request.urlretrieve(URL.format(aar=aar), tmp)
        tmp.rename(mal)
    return mal


def _les(aar: int, nokler: list[str], cache: Path, art: str = "torsk") -> pd.DataFrame:
    CACHE.mkdir(parents=True, exist_ok=True)
    if cache.exists():
        return pd.read_csv(cache, dtype={"Fartøy ID": str, "Mottaker ID": str, "Lengdegruppe (kode)": str,
                                         STASJON: str}, keep_default_na=False)
    zpath = last_ned(aar)
    kolonner = KOLONNER + [k for k in nokler if k not in KOLONNER]
    deler = []
    with zipfile.ZipFile(zpath) as z:
        navn = z.namelist()[0]
        with z.open(navn) as f:
            for ch in pd.read_csv(f, sep=";", usecols=kolonner, encoding="utf-8-sig", dtype=str,
                                  keep_default_na=False, chunksize=500_000, low_memory=False):
                ch = ch[ch["Art - FDIR"].isin(ARTER[art])
                        & ch["Dokumenttype"].str.contains("Sluttseddel", na=False)]
                if ch.empty:
                    continue
                ch = ch.copy()
                for c in ["Rundvekt", "Beløp for fisker"]:
                    ch[c] = pd.to_numeric(ch[c].str.replace(",", ".", regex=False), errors="coerce").fillna(0.0)
                ch = ch[ch["Rundvekt"] > 0]
                deler.append(ch.groupby(nokler, observed=True).agg(
                    vekt=("Rundvekt", "sum"), belop=("Beløp for fisker", "sum"), n=("Rundvekt", "size")
                ).reset_index())
    d = pd.concat(deler).groupby(nokler, observed=True).sum(numeric_only=True).reset_index()
    d.to_csv(cache, index=False)
    print(f"  {art} {aar}: {len(d)} rader, {d['vekt'].sum() / 1e6:.1f} kt", flush=True)
    return d


def aggreger_stasjon(aar: int, art: str = "torsk") -> pd.DataFrame:
    """Som aggreger(), men med mottaksstasjonen som ekstra nøkkel (rå kjøper-ID, ikke avledet)."""
    return _les(aar, NOKLER + [STASJON], CACHE / f"{art}_stasjon_{aar}.csv", art)


def aggreger(aar: int, art: str = "torsk") -> pd.DataFrame:
    """Fartøy × kjøper for året. Fra 2022 er kjøperen avledet fra mottaksstasjonen (kolonnen «avledet»),
    og volumet uten avledet kjøper er fordelt etter historikken (kolonnen «fordelt», anslag)."""
    if aar < FORSTE_AVLEDET:
        d = _les(aar, NOKLER, CACHE / f"{art}_agg_{aar}.csv", art)
        d["avledet"] = 0
        d["fordelt"] = 0
        return d
    return avled(aggreger_stasjon(aar, art), HISTORIKK, art=art)


def aggreger_som_avledet(aar: int, historikk: tuple[int, ...]) -> pd.DataFrame:
    """Kontroll utenfor utvalget: bygger et år med kjøper-ID som om ID-en manglet, med gitt historikk.
    Kolonnen «sann» har den observerte kjøperen."""
    d = aggreger_stasjon(aar).copy()
    d["sann"] = d["Mottaker ID"]
    d["Mottaker ID"] = ""
    return avled(d, historikk, ekstra=["sann"])


def avled(d: pd.DataFrame, historikk: tuple[int, ...], ekstra: list[str] | None = None,
          art: str = "torsk") -> pd.DataFrame:
    d = d.copy()
    kart = stasjonskart(historikk, art)
    tom = d["Mottaker ID"] == ""
    d["avledet"] = 0
    d["fordelt"] = 0
    d.loc[tom, "Mottaker ID"] = d.loc[tom, STASJON].map(lambda s: kart.get(normaliser(s), ""))
    d.loc[tom & (d["Mottaker ID"] != ""), "avledet"] = 1
    d = fordel(d, historikk, kart, art).drop(columns="fordelt_niva")
    return d.groupby(NOKLER + ["avledet", "fordelt"] + (ekstra or []), observed=True).sum(
        numeric_only=True).reset_index()


# ---------------------------------------------------------------- fordeling av fryselagervolumet (anslag)

def _gruppe(d: pd.DataFrame) -> pd.Series:
    return d["Fartøynasjonalitet gruppe"] + "|" + d["Lengdegruppe (kode)"] + "|" + d["Redskap - hovedgruppe"]


def _mikser(h: pd.DataFrame, nokkel: str) -> dict[str, dict[str, float]]:
    g = h.groupby([nokkel, "Mottaker ID"]).vekt.sum()
    tot = h.groupby(nokkel).vekt.sum()
    ut: dict[str, dict[str, float]] = {}
    for (k, kjoper), v in g.items():
        ut.setdefault(k, {})[kjoper] = v / tot[k]
    return ut


def fordel(d: pd.DataFrame, historikk: tuple[int, ...], kart: dict[str, str], art: str = "torsk") -> pd.DataFrame:
    """Fordeler rader uten kjøper på kjøpere etter kjøperfordelingen i historikkårene (anslag).

    Bare historikk fra stasjoner uten avledet kjøper (fryselagre, terminaler, flerkjøperstasjoner) brukes.
    Nøkkel i fallende presisjon: 1 fartøy × stasjon, 2 fartøy, 3 stasjon, 4 nasjonalitet × lengdegruppe ×
    redskap. Rader uten treff blir stående uten kjøper (uobservert rest). Kolonnen fordelt_niva gir nivået.
    """
    tom = d["Mottaker ID"] == ""
    if not tom.any():
        d["fordelt_niva"] = 0
        return d
    h = pd.concat([aggreger_stasjon(a, art) for a in historikk])
    h = h[h["Mottaker ID"] != ""].copy()
    h["st"] = h[STASJON].map(normaliser)
    h = h[h["st"].map(lambda s: kart.get(s, "") == "")]
    h["fst"] = h["Fartøy ID"] + "@" + h["st"]
    h["grp"] = _gruppe(h)
    nivaer = [(1, _mikser(h[h["Fartøy ID"] != ""], "fst")), (2, _mikser(h[h["Fartøy ID"] != ""], "Fartøy ID")),
              (3, _mikser(h, "st")), (4, _mikser(h, "grp"))]
    u = d[tom].copy()
    st = u[STASJON].map(normaliser)
    nokler = {1: u["Fartøy ID"] + "@" + st, 2: u["Fartøy ID"], 3: st, 4: _gruppe(u)}
    deler = []
    for i, r in u.iterrows():
        for niva, mix in nivaer:
            k = nokler[niva][i]
            if niva <= 2 and not r["Fartøy ID"]:
                continue
            if k in mix:
                for kjoper, a in mix[k].items():
                    x = r.copy()
                    x["Mottaker ID"] = kjoper
                    for c in ("vekt", "belop", "n"):
                        x[c] = r[c] * a
                    x["fordelt"] = 1
                    x["fordelt_niva"] = niva
                    deler.append(x)
                break
        else:
            x = r.copy()
            x["fordelt_niva"] = 0
            deler.append(x)
    rest = d[~tom].copy()
    rest["fordelt_niva"] = 0
    return pd.concat([rest, pd.DataFrame(deler)], ignore_index=True)


# ---------------------------------------------------------------- kjøper fra mottaksstasjon

def normaliser(stasjon: str) -> str:
    return re.sub(r"[\s-]", "", stasjon or "").upper()


def kjoperregister() -> list[dict]:
    """Fiskeridirektoratets kjøperregister (aktive kjøpssteder), mellomlagret i data/raw/fiskeridir_kjoper/."""
    KJOPERREGISTER.mkdir(parents=True, exist_ok=True)
    sider = sorted(KJOPERREGISTER.glob("side_*.json"))
    if not sider:
        side = 1
        while True:
            url = KJOPERREGISTER_URL.format(side=side)
            print(f"  laster ned {url}", flush=True)
            req = urllib.request.Request(url, headers={"Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = json.load(r)
            if not data:
                break
            (KJOPERREGISTER / f"side_{side:02d}.json").write_text(json.dumps(data, ensure_ascii=False),
                                                                  encoding="utf-8")
            side += 1
        sider = sorted(KJOPERREGISTER.glob("side_*.json"))
    alle: list[dict] = []
    for p in sider:
        alle += json.loads(p.read_text(encoding="utf-8"))
    return alle


def _historikk(historikk: tuple[int, ...], art: str = "torsk") -> tuple[dict[str, str], set[str]]:
    """Enkeltkjøperstasjoner (stasjon → kjøper) og flerkjøperstasjoner fra årene med kjøper-ID (for arten)."""
    deler = [aggreger_stasjon(a, art) for a in historikk]
    d = pd.concat(deler)
    d = d[d["Mottaker ID"] != ""].assign(st=lambda x: x[STASJON].map(normaliser))
    sk = d.groupby(["st", "Mottaker ID"]).vekt.sum().reset_index()
    tot = sk.groupby("st").vekt.sum()
    topp = sk.sort_values("vekt").drop_duplicates("st", keep="last").set_index("st")
    andel = topp.vekt / tot
    en = {s: topp.loc[s, "Mottaker ID"] for s in andel.index if andel[s] >= ENKELTKJOPER}
    flere = set(andel.index) - set(en)
    return en, flere


_KART: dict[tuple[tuple[int, ...], str], dict[str, str]] = {}


def er_lager(stasjon: str, typer: set[str]) -> bool:
    # Stasjoner med nummer 9000–9999 er fryselagre/terminaler (frosne landinger), med mange kjøpere.
    return "FROZEN_STORAGE_FACILITY_T" in typer or bool(re.fullmatch(r"[A-Z]+9\d{3}", stasjon))


def stasjonskart(historikk: tuple[int, ...] = HISTORIKK, art: str = "torsk") -> dict[str, str]:
    """Mottaksstasjon (normalisert godkjenningsnummer) → kjøperens orgnr, eller tom når ukjent.

    1. Fryselager/terminal, eller flerkjøperstasjon i 2019–2021: ukjent.
    2. Godkjenningsnummeret står på kjøpssteder med én og samme hovedenhet i kjøperregisteret: den.
    3. Ellers enkeltkjøperstasjon i 2019–2021: kjøperen derfra.
    """
    if (historikk, art) in _KART:
        return _KART[(historikk, art)]
    reg_eier: dict[str, set[str]] = {}
    reg_type: dict[str, set[str]] = {}
    for x in kjoperregister():
        for g in (x.get("approvalNumbers") or "").split(","):
            g = normaliser(g)
            if g:
                reg_eier.setdefault(g, set()).add(x.get("mainLegalEntityId") or "")
                reg_type.setdefault(g, set()).add(x.get("locationType") or "")
    en, flere = _historikk(historikk, art)
    kart: dict[str, str] = {}
    for s in set(reg_eier) | set(en) | flere:
        if er_lager(s, reg_type.get(s, set())) or s in flere:
            kart[s] = ""
        elif len(reg_eier.get(s, set()) - {""}) == 1:
            kart[s] = next(iter(reg_eier[s] - {""}))
        else:
            kart[s] = en.get(s, "")
    _KART[(historikk, art)] = kart
    return kart


if __name__ == "__main__":
    art = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ARTER else "torsk"
    aarene = [int(a) for a in sys.argv[1:] if a != art] or list(range(2002, 2026))
    for a in aarene:
        aggreger(a, art)
