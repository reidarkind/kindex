"""Dekning av kjøper-ID i sluttseddeldataene, 2002–2025 (spørsmål 1 i sluttsedler_datagrunnlag.md).

Leser mellomlagrene fra sluttsedler_uttrekk.py. Skriver tabeller til stdout og
data/raw/sluttsedler/dekning_per_aar.csv.

1. Andel av verdi (Beløp for fisker) og rundvekt på sluttsedler med utfylt «Mottaker ID», per år.
2. For 2022–2025: kjøper avledet fra mottaksstasjonen etter samme regler som data/bygg/torsk_aggreger.py
   (kjøperregisteret, fryselagre og flerkjøperstasjoner gir ukjent), men med historikk fra alle arter.
   Andel på enkeltkjøperstasjon, flerkjøperstasjon/lager og ukjent stasjon.
3. Kontroll utenfor utvalget: kart bygd med historikk 2018 brukt på 2019–2021, der den sanne ID-en finnes.

Kjør: uv run --with pandas --with pyarrow python -I skript/forskning/sluttsedler_dekning.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROT / "data" / "bygg"))
import torsk_aggreger as ta  # noqa: E402  (normaliser, er_lager, kjoperregister)

INN = ROT / "data" / "raw" / "sluttsedler"
ENKELTKJOPER = ta.ENKELTKJOPER


def lenker(aar: int) -> pd.DataFrame:
    d = pd.read_parquet(INN / f"lenker_{aar}.parquet")
    d["st"] = d["Mottaksstasjon"].map(ta.normaliser)
    return d


def kart(historikk: tuple[int, ...]) -> tuple[dict[str, str], set[str]]:
    """Stasjon → kjøper (tom = flerkjøper/lager). Returnerer også mengden flerkjøper-/lagerstasjoner."""
    h = pd.concat([lenker(a) for a in historikk])
    h = h[h["Mottaker ID"] != ""]
    sk = h.groupby(["st", "Mottaker ID"]).vekt.sum().reset_index()
    tot = sk.groupby("st").vekt.sum()
    topp = sk.sort_values("vekt").drop_duplicates("st", keep="last").set_index("st")
    andel = topp.vekt / tot
    en = {s: topp.loc[s, "Mottaker ID"] for s in andel.index if andel[s] >= ENKELTKJOPER}
    flere = set(andel.index) - set(en)
    reg_eier: dict[str, set[str]] = {}
    reg_type: dict[str, set[str]] = {}
    for x in ta.kjoperregister():
        for g in (x.get("approvalNumbers") or "").split(","):
            g = ta.normaliser(g)
            if g:
                reg_eier.setdefault(g, set()).add(x.get("mainLegalEntityId") or "")
                reg_type.setdefault(g, set()).add(x.get("locationType") or "")
    k: dict[str, str] = {}
    lager: set[str] = set()
    for s in set(reg_eier) | set(en) | flere:
        if ta.er_lager(s, reg_type.get(s, set())) or s in flere:
            k[s] = ""
            lager.add(s)
        elif len(reg_eier.get(s, set()) - {""}) == 1:
            k[s] = next(iter(reg_eier[s] - {""}))
        else:
            k[s] = en.get(s, "")
    return k, lager


def klasse(d: pd.DataFrame, k: dict[str, str], lager: set[str]) -> pd.Series:
    ut = pd.Series("ukjent stasjon", index=d.index)
    ut[d["st"].map(lambda s: s in lager)] = "flerkjøper/lager"
    ut[d["st"].map(lambda s: k.get(s, "") != "")] = "én kjøper"
    return ut


def main() -> None:
    rader = []
    for aar in range(2002, 2026):
        d = lenker(aar)
        d = d[d["vekt"] > 0]
        har = d["Mottaker ID"] != ""
        norsk = d["Fartøynasjonalitet gruppe"] == "Norske fartøy"
        dek = pd.read_parquet(INN / f"dekning_{aar}.parquet")
        sl = dek[dek["Dokumenttype"].str.contains("Sluttseddel")]
        rader.append({
            "år": aar,
            "verdi_mrd": d["verdi"].sum() / 1e9,
            "vekt_kt": d["vekt"].sum() / 1e6,
            "id_verdi": d.loc[har, "verdi"].sum() / d["verdi"].sum(),
            "id_vekt": d.loc[har, "vekt"].sum() / d["vekt"].sum(),
            "id_verdi_norske": d.loc[har & norsk, "verdi"].sum() / d.loc[norsk, "verdi"].sum(),
            "fartøy_id_verdi": d.loc[d["Fartøy ID"] != "", "verdi"].sum() / d["verdi"].sum(),
            "fisker_9sifre_verdi": sl.loc[sl["fisker_type"] == "9 sifre", "verdi"].sum() / sl["verdi"].sum(),
            "fisker_tom_verdi": sl.loc[sl["fisker_type"] == "tom", "verdi"].sum() / sl["verdi"].sum(),
        })
    t = pd.DataFrame(rader)
    pd.set_option("display.width", 200)
    print("=== 1. Dekning av Mottaker ID (sluttsedler, rundvekt > 0) ===")
    print(t.round(3).to_string(index=False))

    print("\n=== 1b. Dekning per salgslag (andel verdi med ID) i utvalgte år ===")
    for aar in (2002, 2008, 2014, 2018, 2021):
        d = lenker(aar)
        g = d.assign(v=d["verdi"].where(d["Mottaker ID"] != "", 0)).groupby("Salgslag")[["v", "verdi"]].sum()
        print(aar, (g.v / g.verdi).round(3).to_dict())

    print("\n=== 2. Avledet kjøper 2022–2025 (historikk 2019–2021, alle arter) ===")
    k, lager = kart((2019, 2020, 2021))
    r2 = []
    for aar in range(2022, 2026):
        d = lenker(aar)
        d = d[d["vekt"] > 0]
        d["klasse"] = klasse(d, k, lager)
        v = d.groupby("klasse").verdi.sum() / d["verdi"].sum()
        w = d.groupby("klasse").vekt.sum() / d["vekt"].sum()
        tor = d[d["Art - FDIR"].isin(["Torsk", "Nordøstarktisk torsk"])]
        vt = tor.groupby("klasse").verdi.sum() / tor["verdi"].sum()
        pel = d[d["Art - hovedgruppe"] == "Pelagisk fisk"]
        vp = pel.groupby("klasse").verdi.sum() / pel["verdi"].sum()
        r2.append({"år": aar, **{f"verdi {i}": v.get(i, 0) for i in ["én kjøper", "flerkjøper/lager", "ukjent stasjon"]},
                   **{f"vekt {i}": w.get(i, 0) for i in ["én kjøper", "flerkjøper/lager", "ukjent stasjon"]},
                   "torsk én kjøper": vt.get("én kjøper", 0), "pelagisk én kjøper": vp.get("én kjøper", 0)})
        t.loc[t["år"] == aar, "avledet_én_kjøper_verdi"] = v.get("én kjøper", 0)
    print(pd.DataFrame(r2).round(3).to_string(index=False))

    print("\n=== 3. Kontroll utenfor utvalget: kart fra 2018 brukt på 2019–2021 ===")
    k18, lager18 = kart((2018,))
    for aar in (2019, 2020, 2021):
        d = lenker(aar)
        d = d[(d["vekt"] > 0) & (d["Mottaker ID"] != "")].copy()
        d["klasse"] = klasse(d, k18, lager18)
        d["avl"] = d["st"].map(lambda s: k18.get(s, ""))
        en = d[d["klasse"] == "én kjøper"]
        treff = en.loc[en["avl"] == en["Mottaker ID"], "verdi"].sum() / en["verdi"].sum()
        andel = d.groupby("klasse").verdi.sum() / d["verdi"].sum()
        print(aar, {i: round(x, 3) for i, x in andel.items()}, "treff blant én kjøper:", round(treff, 3))

    t.to_csv(INN / "dekning_per_aar.csv", index=False)


if __name__ == "__main__":
    main()
