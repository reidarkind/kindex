"""Eierkjeder for kjøperselskapene fra Skatteetatens aksjonærregister (aksjeeierbok), per inntektsår.

Bruk (fra repo-roten):
    uv run --with pandas python -I skript/forskning/aksjonarregister_eierkjeder.py 2013

Leser data/raw/aksjonarregister/aksjeeiebok_ÅÅÅÅ.csv (bestilt fra
https://www.skatteetaten.no/deling/aksjonarregisteret/, «Alle aksjeselskap»; gitignorert).

Personvern:
- Personlige aksjonærer lagres aldri med navn. Et person-kjennetegn (salted hash av navn, fødselsår og
  poststed) brukes bare til å se om to selskaper har samme personlige eier. Saltet lages per kjøring og
  lagres ikke, så kjennetegnene kan ikke kobles mellom kjøringer eller tilbake til personer.
- data/raw/aksjonarregister/selskapseiere_ÅÅÅÅ.csv (gitignorert) har bare selskap-til-selskap-eierskap.
- data/forskning/eierkjeder_ÅÅÅÅ.csv (committes) har bare selskaper, andeler og ja/nei for felles personlig eier.
"""

from __future__ import annotations

import csv
import hashlib
import re
import secrets
import sys
from collections import defaultdict
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
RAW = ROT / "data" / "raw" / "aksjonarregister"
UT = ROT / "data" / "forskning"
ORGNR = re.compile(r"\d{9}")
MAKS_LEDD = 8


def les(aar: int) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Selskapseiere og pseudonymiserte personeiere, aggregert over aksjeklasser."""
    fil = RAW / f"aksjeeiebok_{aar}.csv"
    salt = secrets.token_bytes(16)
    selskap, person = [], []
    for ch in pd.read_csv(fil, sep=";", dtype=str, encoding="utf-8-sig", keep_default_na=False,
                          chunksize=400_000, on_bad_lines="skip", quoting=csv.QUOTE_NONE):
        # Anførselstegn er en del av navnene (uparede fra 2020); noen få linjer med ekstra felt hoppes over.
        ch.columns = ["orgnr", "selskap", "klasse", "eier", "id", "sted", "land", "antall", "totalt"]
        ch["antall"] = pd.to_numeric(ch["antall"], errors="coerce").fillna(0)
        ch["totalt"] = pd.to_numeric(ch["totalt"], errors="coerce").fillna(0)
        er_sel = ch["id"].str.fullmatch(ORGNR)
        s = ch[er_sel]
        selskap.append(s[["orgnr", "selskap", "klasse", "id", "eier", "antall", "totalt"]])
        p = ch[~er_sel]
        nokkel = (p["eier"].str.upper() + "|" + p["id"] + "|" + p["sted"].str.upper()).map(
            lambda x: hashlib.sha256(salt + x.encode("utf-8")).hexdigest()[:16])
        person.append(pd.DataFrame({"orgnr": p["orgnr"], "klasse": p["klasse"], "person": nokkel,
                                    "antall": p["antall"], "totalt": p["totalt"]}))
    return pd.concat(selskap), pd.concat(person)


def andeler(d: pd.DataFrame, eier: str) -> pd.DataFrame:
    """Andel av alle aksjer i selskapet (summert over klasser; totalt per klasse tas én gang)."""
    tot = d.drop_duplicates(["orgnr", "klasse"]).groupby("orgnr")["totalt"].sum()
    a = d.groupby(["orgnr", eier])["antall"].sum().reset_index()
    a["andel"] = a["antall"] / a["orgnr"].map(tot)
    return a


def main(aar: int) -> None:
    sel, per = les(aar)
    navn = dict(zip(sel["orgnr"], sel["selskap"]))
    navn.update(dict(zip(sel["id"], sel["eier"])))
    sa = andeler(sel.rename(columns={"id": "eier_orgnr"}), "eier_orgnr")
    pa = andeler(per, "person")
    sa.assign(eier_navn=sa["eier_orgnr"].map(navn), selskap=sa["orgnr"].map(navn)).to_csv(
        RAW / f"selskapseiere_{aar}.csv", index=False)

    storst = sa.sort_values("andel").drop_duplicates("orgnr", keep="last").set_index("orgnr")
    pers_maj = pa[pa["andel"] > 0.5].set_index("orgnr")["person"].to_dict()
    pers_eiere = pa[pa["andel"] >= 0.1].groupby("orgnr")["person"].apply(set).to_dict()

    utvalg = set()
    for f in ("aksjonarregister_bestilling.csv", "kjoperkonsern.csv"):
        with open(UT / f, encoding="utf-8") as fh:
            utvalg |= {r["orgnr"] for r in csv.DictReader(fh)}

    rader = []
    topp_person: dict[str, str] = {}
    for o in sorted(utvalg):
        kjede, x = [o], o
        while x in storst.index and storst.loc[x, "andel"] > 0.5 and len(kjede) <= MAKS_LEDD:
            x = storst.loc[x, "eier_orgnr"]
            if x in kjede:
                break
            kjede.append(x)
        topp = kjede[-1]
        if topp in pers_maj:
            topp_person[o] = pers_maj[topp]
        st = storst.loc[o] if o in storst.index else None
        rader.append({
            "aar": aar, "orgnr": o, "navn": navn.get(o, ""),
            "i_registeret": o in navn,
            "storste_selskapseier": "" if st is None else st["eier_orgnr"],
            "storste_selskapseier_navn": "" if st is None else navn.get(st["eier_orgnr"], ""),
            "storste_selskapseier_andel": "" if st is None else round(float(st["andel"]), 4),
            "kontrollkjede": " > ".join(kjede),
            "toppselskap": topp, "toppselskap_navn": navn.get(topp, ""),
            "topp_har_personlig_majoritetseier": topp in pers_maj,
        })
    # Felles personlig kontroll: samme person har majoritet i toppen av to kjeder, eller minst 10 % i begge.
    grupper: dict[str, list[str]] = defaultdict(list)
    for o, p in topp_person.items():
        grupper[p].append(o)
    felles = {o: i for i, os in enumerate(v for v in grupper.values() if len(v) > 1) for o in os}
    for r in rader:
        r["felles_personlig_kontroll_gruppe"] = felles.get(r["orgnr"], "")
        r["antall_personeiere_10pst"] = len(pers_eiere.get(r["toppselskap"], ()))
    ut = pd.DataFrame(rader)
    ut.to_csv(UT / f"eierkjeder_{aar}.csv", index=False)
    print(f"{aar}: {len(sel):,} selskapsrader, {len(per):,} personrader (bare pseudonym i minnet). "
          f"Utvalg {len(ut)}, i registeret {int(ut['i_registeret'].sum())}, "
          f"med selskapseier > 50 %: {int((ut['kontrollkjede'].str.contains('>')).sum())}, "
          f"felles personlig kontroll: {len(felles)}.")


if __name__ == "__main__":
    main(int(sys.argv[1]))
