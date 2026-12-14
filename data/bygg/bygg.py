"""Bygger katalogen med ferdig modellerte pilotkjeder (issue #21).

Kjør fra repo-roten:
    uv run --with pandas --with numpy --with openpyxl python -I data/bygg/bygg.py [kjede ...]

Leser kildedata i data/ (andelsanslag.csv, sjømatdata), laster ned store råfiler til data/raw/
(git-ignorert), og skriver web/public/katalog/index.json (Katalog) og én fil per kjede og år
(<kjede>/<år>.json, formatet Kjede i motor/src/modell.ts). Resultatet valideres før det skrives;
ved valideringsfeil skrives ingenting og skriptet avslutter med kode 1.
"""

from __future__ import annotations

import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

# Med python -I er skriptmappa ikke på sys.path; legg den til eksplisitt (bare denne mappa).
sys.path.insert(0, str(Path(__file__).resolve().parent))

import apotek  # noqa: E402
import bank  # noqa: E402
import bok  # noqa: E402
import dagligvare
import kjott
import mobil
import sjomat
import torsk
from felles import UT, skriv_json, valider

MODULER = {"torsk": torsk, **sjomat.MODULER, "dagligvare": dagligvare, "kjott": kjott, "mobil": mobil, "apotek": apotek,
           "bank": bank, "bok": bok}


# Engelske navn og beskrivelser for katalogoppføringene. De andre datatekstene (antakelser, ledd, kilder,
# hendelser) har engelsk utgave i byggerne, som (norsk, engelsk)-par; se «to språk» i felles.py.
ENGELSK = {
    "torsk": ("Cod: vessel → buyer → exporter",
              "Norwegian first-hand cod sales 2002–2025 from the Directorate of Fisheries' sales notes, "
              "with observed flows per link, and an estimated export stage. From 2022 the open extract lacks the "
              "buyer ID; the buyer is then derived from the receiving station for about half the volume and "
              "estimated for the rest (cold stores). The export stage is estimated from integrated buyers, industry "
              "codes and company accounts. Test case: Lerøy's acquisition of Havfisk (2016)."),
    "dagligvare": ("Groceries: supplier → wholesaler → retail chain",
                   "Norwegian grocery retail 2004–2025 at chain-group level, with silos where each chain "
                   "owns its wholesaler, and an estimated supplier stage from the suppliers' accounts. The "
                   "wholesaler stage is derived from the chain shares (an assumption). Test cases: "
                   "ICA/NorgesGruppen (2013) and Coop/ICA (2015)."),
    "kjott": ("Meat: farmer → slaughterhouse → processing → retail chain",
              "Red meat and pork in Norway 2015–2025: the Nortura, Fatland, Furuseth and Nordfjord Kjøtt pillars, "
              "the smaller private slaughterhouses and imports, and their ties to the grocery chains. Private "
              "shares and the processing stage are partly estimated."),
    "mobil": ("Mobile: network → service provider → customer",
              "Norwegian mobile market 2015–2025 by subscriptions: network operators, service providers with their "
              "host network per year, and private and business customers."),
    "apotek": ("Pharmacy: wholesaler → pharmacy chain",
               "Pharmaceutical wholesalers and pharmacy chains in Norway 2020–2024 and 2026 from the Norwegian "
               "Medical Products Agency (DMP). Each wholesaler supplies mainly its own chain (hampered links). "
               "Test case: NorgesGruppen/McKesson (2025)."),
    "bank": ("Banking: alliance/mortgage company → bank group → retail and corporate market",
             "Lending by banks and mortgage companies in Norway 2022–2025 from Norges Bank's banking statistics: "
             "DNB, Nordea, the SpareBank 1 and Eika alliances with their own covered-bond companies, and the "
             "retail and corporate markets."),
    "bok": ("Books: publisher → distributor → bookshop chain",
            "The Norwegian book market 2023–2025: publishing groups from the publishers' association statistics, "
            "the two distribution centres and the bookshop chains Norli, Ark and Akademika (by number of shops)."),
}

ENGELSK.update(sjomat.ENGELSK)


def main(valgte: list[str]) -> int:
    valgte = valgte or list(MODULER)
    katalogkjeder, filer, feil = [], {}, []
    for navn in valgte:
        print(f"Bygger {navn}", flush=True)
        kat, kjeder = MODULER[navn].bygg()
        aarliste = []
        for kj in kjeder:
            feil += valider(kj)
            fil = f"{kat['id']}/{kj['aar']}.json"
            filer[fil] = kj
            aarliste.append({"aar": kj["aar"], "fil": fil})
        kat["aar"] = sorted(aarliste, key=lambda x: x["aar"])
        katalogkjeder.append(kat)
    ids = [k["id"] for k in katalogkjeder]
    if len(set(ids)) != len(ids):
        feil.append("katalog: kjede-id-er er ikke unike")
    if feil:
        print(f"\n{len(feil)} valideringsfeil:", file=sys.stderr)
        for f in feil[:50]:
            print("  " + f, file=sys.stderr)
        return 1

    # Ved delvis bygging beholdes de andre kjedene i katalogen.
    eksisterende = []
    if set(valgte) != set(MODULER) and (UT / "index.json").exists():
        import json
        gammel = json.loads((UT / "index.json").read_text(encoding="utf-8"))
        eksisterende = [k for k in gammel["kjeder"] if k["id"] not in ids]
    for navn in valgte:
        mappe = UT / MODULER[navn].ID
        if mappe.exists():
            shutil.rmtree(mappe)
    for fil, kj in filer.items():
        skriv_json(UT / fil, kj)
    rekkefolge = {k: i for i, k in enumerate(MODULER)}
    alle = sorted(eksisterende + katalogkjeder, key=lambda k: rekkefolge.get(k["id"], 99))
    for k in alle:
        if k["id"] in ENGELSK:
            k["navnEn"], k["beskrivelseEn"] = ENGELSK[k["id"]]
    katalog = {"versjon": 1, "generert": datetime.now(timezone.utc).isoformat(timespec="seconds"), "kjeder": alle}
    skriv_json(UT / "index.json", katalog)
    print(f"\nSkrev {len(filer)} kjedefiler og index.json til {UT}")
    for k in katalogkjeder:
        print(f"  {k['id']}: {', '.join(str(a['aar']) for a in k['aar'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
