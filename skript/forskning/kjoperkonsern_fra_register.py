"""Konsern per kjøper og år fra aksjonærregisteret, flettet med de tidligere kildene i
kjoperkonsern_arsrapporter.csv (listen fra 15.12.2026).

Regel: kontroll = toppen av kjeden av eiere med mer enn 50 % (data/forskning/eierkjeder_2008_2025.csv, laget av
aksjonarregister_eierkjeder.py). Navnebytter og omorganiseringer i holdingleddet over et fast operativt
morselskap er ikke konsernbytter. Vurderingene står i TOPPGRUPPE og i forhåndsregistreringen, del 14.

Registeret bruker dagens navn på selskapene. Orgnr 989094823 heter i dag Pelagia AS, men var Norway Pelagic ASA
fram til 2013 (Enhetsregisteret, historiske navn). Det er derfor behandlet som «norway_pelagic» til og med 2012.

Der registeret mangler selskapet, eller selskapet ikke har noen eier i registeret det året (typisk året det ble
fusjonert og slettet), beholdes den gamle raden med sin kilde.

Kjør: uv run --with pandas python -I skript/forskning/kjoperkonsern_fra_register.py
"""

from __future__ import annotations

import re
from pathlib import Path

import pandas as pd

ROT = Path(__file__).resolve().parents[2]
KJEDER = ROT / "data" / "forskning" / "eierkjeder_2008_2025.csv"
KONSERN = ROT / "data" / "forskning" / "kjoperkonsern.csv"
# Listen fra 15.12.2026, bygd på årsrapporter, vedtak og selskapssider. Leses, men endres ikke.
TIDLIGERE = ROT / "data" / "forskning" / "kjoperkonsern_arsrapporter.csv"
AAR = range(2008, 2022)
REG_URL = "https://www.skatteetaten.no/deling/aksjonarregisteret/"
REG_KILDE = "Skatteetaten, aksjonærregisteret (aksjeeierbok), inntektsår {aar}"

LACO, AKER2, PELAGIA_HOLDING, NPEL_ASA = "937305354", "994225170", "912040305", "989094823"
NERGARD_AS, NORSK_SJOMAT, KVERVA_IND = "965618910", "986058788", "960329856"
# Toppselskap (orgnr eller navnestamme) → konsern. Hver linje er en vurdering, se del 14.2.
TOPPGRUPPE = [
    # Austevolls eier LACO. Lerøy-gruppen heter «austevoll» til 2013 og «leroy» fra 2014 (del 5.4).
    (lambda t, n, k, a: t == LACO, lambda a: "austevoll" if a <= 2013 else "leroy"),
    (lambda t, n, k, a: t == AKER2, lambda a: "aker"),
    # Pelagia Holding er eid 50/50 av Austevoll og Kvefi: felles kontroll, egen gruppe.
    (lambda t, n, k, a: t == PELAGIA_HOLDING, lambda a: "pelagia"),
    # Norway Pelagic ASA (i dag Pelagia AS) uten eier over 50 % i 2008–2012.
    (lambda t, n, k, a: t == NPEL_ASA, lambda a: "norway_pelagic" if a <= 2013 else "pelagia"),
    # Nergård AS er fast operativt morselskap. Nergård Holding, Arne Stang AS og Norsk Sjømat over det er eiersiden.
    (lambda t, n, k, a: NERGARD_AS in k, lambda a: "nergard"),
    (lambda t, n, k, a: t == NORSK_SJOMAT, lambda a: "norsk_sjomat"),
    (lambda t, n, k, a: n == "SPERREFISH AS", lambda a: "sperre"),
    # Nils Sperre Eiendom → Nils Sperre Holding → Nils Sperre AS: omorganisering i samme familieselskap.
    (lambda t, n, k, a: n.startswith("NILS SPERRE"), lambda a: "nils_sperre"),
    # Kverva Industrier er fast mellomledd. GMW Venture og Kvarv over det er eiersiden. Insula er toppen i 2021,
    # da Kverva Industrier eide 48 %; Tobø Fisk og Båtsfjordbruket er fortsatt under Insula.
    (lambda t, n, k, a: KVERVA_IND in k or n == "INSULA AS", lambda a: "kverva"),
    (lambda t, n, k, a: n == "CAPE INVEST AS", lambda a: "fjordlaks"),
    (lambda t, n, k, a: n.startswith("GLOBAL FISH"), lambda a: "global_fish"),
    (lambda t, n, k, a: n.startswith("AALESUND ENTERPRISES"), lambda a: "jangaard"),
    (lambda t, n, k, a: n.startswith("HOLMØY HOLDING"), lambda a: "holmoy"),
    (lambda t, n, k, a: n in ("HOLM EIENDOM AS", "HOLMS EFTF. AS"), lambda a: "holm"),
    (lambda t, n, k, a: n.startswith(("ERVIK", "KMS ERVIK")), lambda a: "ervik"),
    (lambda t, n, k, a: n.startswith("FOSNAVAAG SEAFOOD"), lambda a: "fosnavaag_seafood"),
]
ALIAS = {"insula": "kverva", "egersund_fisk": "kverva", "eros": "topp_988911151"}  # Eros AS eies av PME AS


def gruppe(r: pd.Series) -> str:
    t, n, k, a = r["toppselskap"], str(r["toppselskap_navn"] or ""), str(r["kontrollkjede"] or ""), int(r["aar"])
    for test, navn in TOPPGRUPPE:
        if test(t, n, k, a):
            return navn(a)
    if t == r["orgnr"]:
        return "frittstaende"
    return "topp_" + re.sub(r"\D", "", t)


def main() -> None:
    kj = pd.read_csv(KJEDER, dtype=str, keep_default_na=False)
    kj = kj[kj["aar"].astype(int).isin(AAR)]
    gammel = pd.read_csv(TIDLIGERE, dtype={"orgnr": str}, keep_default_na=False)
    gaar = {(r.orgnr, a): r for r in gammel.itertuples() for a in range(int(r.fra_aar), int(r.til_aar) + 1)}
    rader = []
    for r in kj.itertuples(index=False):
        s = pd.Series(r._asdict())
        a = int(s["aar"])
        g_old = gaar.get((s["orgnr"], a))
        ingen_eier = s["i_registeret"] != "True" or (s["toppselskap"] == s["orgnr"] and not s["storste_selskapseier"])
        if ingen_eier:
            if g_old is not None:
                rader.append((s["orgnr"], a, g_old.konsern, g_old.kilde_url, "", g_old.merknad))
            continue
        g = gruppe(s)
        enig = g_old is not None and ALIAS.get(g_old.konsern, g_old.konsern) == g
        toppnavn = s["toppselskap_navn"] or s["toppselskap"]
        if s["toppselskap"] == NPEL_ASA and a <= 2013:
            toppnavn = "NORWAY PELAGIC ASA (orgnr 989094823, i dag Pelagia AS)"
        merk = f"topp: {toppnavn}"
        if g_old is not None and not enig:
            merk += f"; avviker fra tidligere kilde ({g_old.konsern})"
        merk += f"; kjede {s['kontrollkjede']}"
        rader.append((s["orgnr"], a, g, REG_URL, g_old.kilde_url if enig else "", merk))
    # gamle rader for orgnr/år som ikke er i registeret i det hele tatt
    har = {(o, a) for o, a, *_ in rader}
    for (o, a), r in gaar.items():
        if (o, a) not in har and o not in set(kj["orgnr"]):
            rader.append((o, a, r.konsern, r.kilde_url, "", r.merknad))
    d = pd.DataFrame(rader, columns=["orgnr", "aar", "konsern", "kilde_url", "annen_kilde_url", "merknad"])
    d = d.sort_values(["orgnr", "aar"])
    # slå sammen sammenhengende år med samme konsern og kilde
    d["kjede_kort"] = d["merknad"].str.replace(r"; kjede .*", "", regex=True)
    nokkel = ["orgnr", "konsern", "kilde_url", "annen_kilde_url", "kjede_kort"]
    brudd = (d[nokkel].ne(d[nokkel].shift()).any(axis=1)) | (d["aar"].diff() != 1)
    d["blokk"] = brudd.cumsum()
    ut = d.groupby("blokk").agg(orgnr=("orgnr", "first"), konsern=("konsern", "first"), fra_aar=("aar", "min"),
                                til_aar=("aar", "max"), kilde_url=("kilde_url", "first"),
                                annen_kilde_url=("annen_kilde_url", "first"), merknad=("kjede_kort", "first"))
    reg = ut["kilde_url"] == REG_URL
    ut["kilde"] = ""
    ut.loc[reg, "kilde"] = ut[reg].apply(lambda r: REG_KILDE.format(
        aar=f"{r.fra_aar}" if r.fra_aar == r.til_aar else f"{r.fra_aar}–{r.til_aar}"), axis=1)
    ut.loc[~reg, "kilde"] = "Årsrapport, vedtak eller selskapsside (se lenken)"
    ut = ut[["orgnr", "konsern", "fra_aar", "til_aar", "kilde_url", "kilde", "annen_kilde_url", "merknad"]]
    ut.to_csv(KONSERN, index=False)
    print(f"{len(ut)} rader, {ut.orgnr.nunique()} kjøpere; fra registeret: {int(reg.sum())}")
    flere = ut[~ut.konsern.isin(["frittstaende"]) & ~ut.konsern.str.startswith("topp_")]
    print(flere.drop(columns=["kilde_url", "kilde", "annen_kilde_url"]).to_string(index=False))


if __name__ == "__main__":
    main()
