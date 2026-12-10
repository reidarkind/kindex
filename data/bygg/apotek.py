"""Apotekkjeden 2020–2024 og 2026: grossist → apotekkjede.

Grossistleddet er fullsortimentsgrossistenes andeler av AIP-salget til apotek, lest av figur 1 i DMPs
«Evaluering av apotekavansen 2024» (2020–2023). For 2024 er andelene framskrevet med veksten i
grossistenes omsetning i «Apotekstatistikk 2024» tabell 9. Apotekleddet er antall apotek per
kjedekonsern: DMP-rapportens tabell 1 for 2020–2024, og DMPs liste «Landets apotek» (oppdatert
9. desember 2026) for 2026, gruppert etter apotekeier. Lista lastes ned til data/raw/apotek/.
Kolonnen med apotekerens navn leses aldri inn i noe som skrives: den fjernes straks fila er lest.

Ingen DMP-kilde gir omsetning per apotekkjede, så apotekleddet er målt i antall apotek (målegrunnlag
«annet»).
"""

from __future__ import annotations

import urllib.request
from collections import Counter

from felles import RAW, antakelser, dekning, kilde, merknad, rund, to

ID = "apotek"
NAVN = "Apotek: grossist → apotekkjede"
NAVN_EN = "Pharmacy: wholesaler → pharmacy chain"

DMP_LISTE = ("https://www.dmp.no/globalassets/documents/tilvirkning-import-og-salg/apotekdrift/apotektillatelser/"
             "landets-apotek-1.xlsx")
EVAL_2024 = ("https://www.dmp.no/contentassets/1258bc813b784fd3b952c74964e33754/"
             "evaluering-av-apotekavansen-2024.pdf")
STAT_2024 = "https://www.dmp.no/contentassets/d2d3c9392a5e469db5386b01ac666640/apotekstatistikk-2024.pdf"
A2025_2 = ("https://konkurransetilsynet.no/wp-content/uploads/2025/12/"
           "2025_0484_87_A2025-2-Norgesgruppen-McKesson.pdf")

LISTE_DATO = "2026-12-09"
LISTE_AAR = 2026

# DMP, Evaluering av apotekavansen 2024, figur 1 (s. 11): andel av AIP-salg fra grossist, prosent.
# Tallene står som dataetiketter i figuren og er avrundet til hele prosent.
AIP_FIGUR1 = {
    2020: {"apokjeden": 36, "nmd": 27, "alliance": 36},
    2021: {"apokjeden": 37, "nmd": 27, "alliance": 35},
    2022: {"apokjeden": 38, "nmd": 25, "alliance": 37},
    2023: {"apokjeden": 40, "nmd": 24, "alliance": 36},
}
# DMP, Apotekstatistikk 2024, tabell 9 (s. 7): omsetning i mill. kr per grossistselskap, avvikende regnskapsår.
OMS_TABELL9 = {
    2022: {"alliance": 10130, "apokjeden": 14525, "nmd": 11772},
    2023: {"alliance": 11808, "apokjeden": 15406, "nmd": 9919},
    2024: {"alliance": 11864, "apokjeden": 17735, "nmd": 10921},
}
# DMP, Evaluering av apotekavansen 2024, tabell 1 (s. 10): antall apotek. 2024 er per juli 2024.
TABELL1 = {
    2020: {"apotek1": 381, "vitus": 264, "boots": 151, "samarbeid": 137, "sykehus": 32, "frittstaende": 30},
    2021: {"apotek1": 393, "vitus": 268, "boots": 150, "samarbeid": 158, "sykehus": 33, "frittstaende": 31},
    2022: {"apotek1": 390, "vitus": 271, "boots": 151, "samarbeid": 169, "sykehus": 33, "frittstaende": 31},
    2023: {"apotek1": 397, "vitus": 277, "boots": 150, "samarbeid": 163, "sykehus": 34, "frittstaende": 33},
    2024: {"apotek1": 389, "vitus": 284, "boots": 147, "samarbeid": 165, "sykehus": 34, "frittstaende": 32},
}
# Apotekeier i «Landets apotek» (org.nr.) → kjede. Heleide kjedeapotek, som i tabell 1.
EIER_ORGNR = {"983044778": "apotek1", "965336796": "vitus", "982547822": "boots"}

GROSSIST = {
    "apokjeden": "Apokjeden Distribusjon",
    "nmd": "Norsk Medisinaldepot (NMD)",
    "alliance": "Alliance Healthcare Norge",
}
KJEDE = {
    "apotek1": "Apotek 1 (heleide)",
    "vitus": "Vitusapotek (heleide)",
    "boots": "Boots apotek (heleide)",
    "sykehus": "Sykehusapotekene (helseforetakene)",
}
KJEDE_EN = {
    "apotek1": "Apotek 1 (wholly owned)",
    "vitus": "Vitusapotek (wholly owned)",
    "boots": "Boots apotek (wholly owned)",
    "sykehus": "Sykehusapotekene (hospital pharmacies, health trusts)",
}
# Vertikal integrasjon etter DMP (Evaluering av apotekavansen 2024, avsnitt 2.1 og 2.1.1).
EGEN_KJEDE = {"apokjeden": "apotek1", "nmd": "vitus", "alliance": "boots"}
# Grossistleddet er hemmet, ikke stengt, mot andre kjeder: «i all hovedsak» egen kjede. Verdien er en konvensjon.
HEMMET = 0.1


def konsern(aid: str, aar: int) -> str:
    if aid in ("apokjeden", "apotek1"):
        return "Apotek 1 Gruppen"
    if aid in ("nmd", "vitus"):
        return "NorgesGruppen" if aar >= 2026 else "McKesson"
    if aid in ("alliance", "boots"):
        return "Alliance Healthcare (Boots)"
    return "Helseforetakene (staten)"


def les_liste() -> Counter:
    """Antall apotek per kjede i DMPs liste. Apotekerkolonnen fjernes straks og brukes ikke."""
    import openpyxl

    mal = RAW / "apotek" / "landets-apotek-1.xlsx"
    if not mal.exists():
        mal.parent.mkdir(parents=True, exist_ok=True)
        print(f"  laster ned {DMP_LISTE}", flush=True)
        urllib.request.urlretrieve(DMP_LISTE, mal)
    ark = openpyxl.load_workbook(mal, read_only=True).worksheets[0]
    rader = list(ark.iter_rows(values_only=True))
    hode = list(rader[2])
    bort = hode.index("Apoteker/driftsansvarlig")
    hode.pop(bort)
    teller: Counter = Counter()
    for r in rader[3:]:
        if not r[0]:
            continue
        rad = dict(zip(hode, r[:bort] + r[bort + 1:]))
        eier, orgnr = str(rad["Apotekeier"] or ""), str(rad["Org.nr"] or "")
        if orgnr in EIER_ORGNR:
            teller[EIER_ORGNR[orgnr]] += 1
        elif eier.endswith(" HF"):
            teller["sykehus"] += 1
        else:
            teller["ovrige"] += 1
    return teller


def grossistandeler(aar: int) -> tuple[dict[str, float], dict]:
    """Andeler (sum 1) og kilde for grossistleddet."""
    if aar in AIP_FIGUR1:
        v = AIP_FIGUR1[aar]
        s = sum(v.values())
        k = kilde(("DMP, Evaluering av apotekavansen 2024, figur 1 (Oslo Economics, FHIs grossiststatistikk)",
                   "DMP (Norwegian Medical Products Agency), Evaluering av apotekavansen 2024, figure 1 (Oslo "
                   "Economics, wholesaler statistics from FHI, the Norwegian Institute of Public Health)"),
                  EVAL_2024, aar,
                  (f"Anslag: dataetiketter i figuren, hele prosent (Apokjeden/Apotek 1 Gruppen {v['apokjeden']} %, "
                   f"NMD {v['nmd']} %, Alliance {v['alliance']} %), avlesingsusikkerhet ±0,5 prosentpoeng per "
                   f"grossist. Etikettene summerer til {s} %; andelene er normert til sum 1.",
                   f"Estimate: data labels in the figure, whole percent (Apokjeden/Apotek 1 Gruppen "
                   f"{v['apokjeden']}%, NMD {v['nmd']}%, Alliance {v['alliance']}%), reading uncertainty ±0.5 "
                   f"percentage points per wholesaler. The labels sum to {s}%; the shares are normalised to sum to "
                   "1."))
        return {g: x / s for g, x in v.items()}, k
    # 2024 og senere: 2023-andelene framskrevet med omsetningsveksten 2023→2024 i tabell 9.
    b, o23, o24 = AIP_FIGUR1[2023], OMS_TABELL9[2023], OMS_TABELL9[2024]
    rå = {g: b[g] * o24[g] / o23[g] for g in b}
    s = sum(rå.values())
    direkte = {g: o24[g] / sum(o24.values()) for g in o24}
    tekst = ", ".join(f"{GROSSIST[g].split(' (')[0]} {rå[g] / s:.1%} (tabell 9 direkte {direkte[g]:.1%})" for g in b)
    tekst_en = ", ".join(f"{GROSSIST[g].split(' (')[0]} {rå[g] / s:.1%} (table 9 directly {direkte[g]:.1%})"
                         for g in b)
    merk = ("Anslag: AIP-andelene for 2023 (figur 1) ganget med veksten i selskapenes omsetning 2023→2024 "
            f"(Apotekstatistikk 2024, tabell 9), normert til sum 1: {tekst}. Spennet mellom framskrivingen og "
            "andelene av omsetningen i tabell 9 direkte er avlesingsusikkerheten. Tabell 9 gjelder hele "
            "selskapene med avvikende regnskapsår, og Apotek 1 Gruppen AS omfatter mer enn grossistleddet.")
    merk_en = ("Estimate: the 2023 AIP shares (figure 1) multiplied by the growth in the companies’ revenue "
               f"2023→2024 (Apotekstatistikk 2024, table 9), normalised to sum to 1: {tekst_en}. The range between "
               "the projection and the revenue shares in table 9 directly is the reading uncertainty. Table 9 covers "
               "the whole companies with non-calendar financial years, and Apotek 1 Gruppen AS covers more than the "
               "wholesale stage.")
    if aar > 2024:
        merk += (f" {aar}: ingen nyere grossisttall; 2024-anslaget er ført videre uendret.")
        merk_en += f" {aar}: no newer wholesaler figures; the 2024 estimate is carried forward unchanged."
    k = kilde(("DMP, Apotekstatistikk 2024, tabell 9, og Evaluering av apotekavansen 2024, figur 1",
               "DMP (Norwegian Medical Products Agency), Apotekstatistikk 2024, table 9, and Evaluering av "
               "apotekavansen 2024, figure 1"), STAT_2024, aar, (merk, merk_en))
    return {g: x / s for g, x in rå.items()}, k


def bygg() -> tuple[dict, list[dict]]:
    liste = les_liste()
    kjeder = []
    for aar in [*sorted(TABELL1), LISTE_AAR]:
        # --- ledd 1: grossist
        andeler, gk = grossistandeler(aar)
        gross = [{"id": g, "navn": GROSSIST[g], "andel": rund(a), "konsern": konsern(g, aar), "anslatt": True,
                  "kilde": gk} for g, a in sorted(andeler.items(), key=lambda x: -x[1])]
        # Avrunding: juster største slik at summen er eksakt 1.
        gross[0]["andel"] = rund(gross[0]["andel"] + 1 - sum(a["andel"] for a in gross))

        # --- ledd 2: apotek
        if aar in TABELL1:
            t = TABELL1[aar]
            rest_navn = "samarbeids-/medlemsapotek og frittstående"
            rest_navn_en = "partner/member pharmacies and independent pharmacies"
            n_rest = t["samarbeid"] + t["frittstaende"]
            ak = kilde(("DMP, Evaluering av apotekavansen 2024, tabell 1 (DMPs apotekoversikt)",
                        "DMP (Norwegian Medical Products Agency), Evaluering av apotekavansen 2024, table 1 (DMP’s "
                        "list of pharmacies)"), EVAL_2024, aar,
                       ("Antall apotek eid av kjedene, sykehusapotek, samarbeids-/medlemsapotek og frittstående."
                        + (" 2024: fordeling per juli 2024." if aar == 2024 else ""),
                        "Number of pharmacies owned by the chains, hospital pharmacies, partner/member pharmacies and "
                        "independent pharmacies." + (" 2024: distribution as of July 2024." if aar == 2024 else "")))
        else:
            t = dict(liste)
            rest_navn = "apotek med annen eier (medlems-, deleide og frittstående apotek)"
            rest_navn_en = "pharmacies with other owners (member, part-owned and independent pharmacies)"
            n_rest = t.get("ovrige", 0)
            ak = kilde(("DMP, Landets apotek (oversikt oppdatert 9. desember 2026)",
                        "DMP (Norwegian Medical Products Agency), Landets apotek (list updated 9 December 2026)"),
                       DMP_LISTE, LISTE_DATO,
                       ("Gruppert etter apotekeier og org.nr.: Apotek 1 Gruppen AS (983044778), Norsk Medisinaldepot "
                        "AS (965336796), Alliance Healthcare Norge Apotekdrift AS (982547822), eiere som er "
                        "helseforetak (HF). Hoved- og filialapotek telles likt. Kolonnen med apotekerens navn er "
                        "fjernet ved innlesing og brukes ikke.",
                        "Grouped by pharmacy owner and organisation number: Apotek 1 Gruppen AS (983044778), Norsk "
                        "Medisinaldepot AS (965336796), Alliance Healthcare Norge Apotekdrift AS (982547822), owners "
                        "that are health trusts (HF). Main and branch pharmacies count the same. The column with the "
                        "pharmacist’s name is removed when the file is read and is not used."))
        n_tot = sum(t[k] for k in KJEDE) + n_rest
        apotek = []
        for aid, navn in KJEDE.items():
            apotek.append({"id": aid, **to(navn=(navn, KJEDE_EN[aid])), "andel": rund(t[aid] / n_tot),
                           "konsern": konsern(aid, aar),
                           "kilde": merknad(ak, (f"{t[aid]} av {n_tot} apotek.",
                                                 f"{t[aid]} of {n_tot:,} pharmacies."))})
        apotek.sort(key=lambda a: -a["andel"])

        # --- tilgang: hemmet mot andre kjeder enn egen; sykehusapotekene forsynes av Alliance.
        dmp_k = kilde(("DMP, Evaluering av apotekavansen 2024, avsnitt 2.1 og 2.1.1, s. 10–11",
                       "DMP (Norwegian Medical Products Agency), Evaluering av apotekavansen 2024, sections 2.1 and "
                       "2.1.1, pp. 10–11"), EVAL_2024, 2024,
                      ("«Grossistene leverer legemidler i all hovedsak til apotekene innenfor sin egen vertikalt "
                       "integrerte kjede». NMD er integrert med Vitusapotek og Ditt Apotek, Apokjeden Distribusjon "
                       "med Apotek 1, Alliance Healthcare med Boots Apotek. Alliance har hele perioden 2020–2024 "
                       "vært grossist for sykehusene og publikumsavdelingene i sykehusapotekene.",
                       "“The wholesalers supply medicines mainly to the pharmacies within their own vertically "
                       "integrated chain.” NMD is integrated with Vitusapotek and Ditt Apotek, Apokjeden Distribusjon "
                       "with Apotek 1, Alliance Healthcare with Boots Apotek. Throughout 2020–2024 Alliance has been "
                       "the wholesaler for the hospitals and the public departments of the hospital pharmacies."))
        tilgang = []
        for g in GROSSIST:
            for a in KJEDE:
                eget = EGEN_KJEDE[g] == a or (a == "sykehus" and g == "alliance")
                tilgang.append({"fra": g, "til": a, "verdi": 1 if eget else HEMMET,
                                "type": "eierbinding" if a != "sykehus" else "annet", "kilde": dmp_k})

        kjede = {
            "id": ID,
            **to(navn=(NAVN, NAVN_EN),
                 beskrivelse=("Legemiddelforsyningen i Norge: fullsortimentsgrossistene og apotekene, der hver "
                              "grossist er vertikalt integrert med sin kjede.",
                              "The supply of medicines in Norway: the full-line wholesalers and the pharmacies, where "
                              "each wholesaler is vertically integrated with its chain.")),
            "aar": aar,
            "ledd": [
                {"id": "grossist", **to(navn=("Legemiddelgrossist", "Pharmaceutical wholesaler"),
                                        marked=("Fullsortimentsgrossister til apotek (AIP-salg av reseptpliktige og "
                                                "reseptfrie legemidler), Norge",
                                                "Full-line wholesalers to pharmacies (AIP sales of prescription and "
                                                "non-prescription medicines), Norway")),
                 "aktorer": gross, "malegrunnlag": "omsetning", "dekningsgrad": dekning(gross),
                 "konkurranseform": "ukjent", "kilde": gk},
                {"id": "apotek", **to(navn=("Apotekkjede", "Pharmacy chain"),
                                      marked=("Apotek i Norge (primær- og sykehusapotek), konsernnivå",
                                              "Pharmacies in Norway (community and hospital pharmacies), group "
                                              "level")),
                 "aktorer": apotek, "malegrunnlag": "annet", "dekningsgrad": dekning(apotek),
                 "restantakelse": "atomistisk", "antallTak": len(apotek) + n_rest, "storsteObservert": True,
                 "konkurranseform": "ukjent",
                 "kilde": merknad(ak, (f"Antall apotek. Uobservert rest: {n_rest} {rest_navn}, hver for seg "
                                       "en egen eier (atomistisk rest med tak lik antallet).",
                                       f"Number of pharmacies. Unobserved residual: {n_rest} {rest_navn_en}, each "
                                       "with its own owner (atomistic residual capped at that number)."),
                                  foran=False)},
            ],
            "leddpar": [{"t": 0, "tilgang": tilgang}],
            "kilder": [
                kilde(("DMP, Evaluering av apotekavansen 2024 (rapport 01.12.2024)",
                       "DMP (Norwegian Medical Products Agency), Evaluering av apotekavansen 2024 (report, 1 December "
                       "2024)"), EVAL_2024, "2024-12-01"),
                kilde(("DMP, Apotekstatistikk 2024 (08.04.2026)", "DMP, Apotekstatistikk 2024 (8 April 2026)"),
                      STAT_2024, "2026-04-08"),
                kilde(("DMP, Landets apotek (xlsx, oppdatert 09.12.2026)",
                       "DMP, Landets apotek (xlsx, updated 9 December 2026)"), DMP_LISTE, LISTE_DATO),
                kilde(("Konkurransetilsynet, A2025-2 Norgesgruppen/McKesson Norway (17.12.2025)",
                       "Konkurransetilsynet (Norwegian Competition Authority), A2025-2 Norgesgruppen/McKesson Norway "
                       "(17 December 2025)"), A2025_2, "2025-12-17"),
            ],
            **antakelser([
                ("Målegrunnlag: grossistleddet i omsetning (AIP-salg), apotekleddet i antall apotek. DMP oppgir ikke "
                 "omsetning per apotekkjede (Apotekstatistikk 2024 har bare totaler og grossistenes regnskap), så "
                 "antall apotek er brukt. Et sykehusapotek omsetter i snitt for om lag sju ganger så mye som et "
                 "primærapotek (Apotekstatistikk 2024, avsnitt 4.3), så sykehusapotekenes vekt er undervurdert, og "
                 "koblingen mellom ledd med ulikt målegrunnlag er en tilnærming.",
                 "Measurement basis: the wholesale stage in revenue (AIP sales), the pharmacy stage in number of "
                 "pharmacies. DMP (Norwegian Medical Products Agency) does not give revenue per pharmacy chain "
                 "(Apotekstatistikk 2024 has only totals and the wholesalers’ accounts), so the number of pharmacies "
                 "is used. A hospital pharmacy has on average about seven times the turnover of a community pharmacy "
                 "(Apotekstatistikk 2024, section 4.3), so the weight of the hospital pharmacies is understated, and "
                 "the coupling between stages with different measurement bases is an approximation."),
                ("Grossistandelene 2020–2023 er dataetikettene i DMP-rapportens figur 1 (hele prosent, ±0,5 "
                 "prosentpoeng), normert til sum 1. 2024 er framskrevet med selskapenes omsetningsvekst i tabell 9; "
                 "2026 fører 2024-anslaget videre. Alle grossistandeler er merket som anslått.",
                 "The wholesaler shares 2020–2023 are the data labels in figure 1 of the DMP report (whole percent, "
                 "±0.5 percentage points), normalised to sum to 1. 2024 is projected with the companies’ revenue "
                 "growth in table 9; 2026 carries the 2024 estimate forward. All wholesaler shares are marked as "
                 "estimated."),
                ("Grossistleddet dekker de tre fullsortimentsgrossistene. Mindre grossister og direkte leveranser "
                 "er ikke med.",
                 "The wholesale stage covers the three full-line wholesalers. Smaller wholesalers and direct "
                 "deliveries are not included."),
                ("Apotekleddet: heleide kjedeapotek per konsern (Apotek 1, Vitusapotek, Boots) og sykehusapotekene "
                 "(fire helseforetak, eid av staten, samlet som én aktør). Samarbeids-/medlemsapotek (blant annet Ditt "
                 "Apotek, Apotek 1-medlemmer og Apotekergruppen) og frittstående apotek har egne eiere og er "
                 "uobservert rest. 2026 er gruppert etter apotekeier i DMPs liste, slik tabell 1 skiller heleide "
                 "kjedeapotek fra resten.",
                 "Pharmacy stage: wholly owned chain pharmacies per group (Apotek 1, Vitusapotek, Boots) and the "
                 "hospital pharmacies (four state-owned health trusts, combined as one firm). Partner/member "
                 "pharmacies (including Ditt Apotek, Apotek 1 members and Apotekergruppen) and independent pharmacies "
                 "have their own owners and are the unobserved residual. 2026 is grouped by pharmacy owner in DMP’s "
                 "list, in the same way as table 1 separates wholly owned chain pharmacies from the rest."),
                (f"Tilgang: hver grossist er åpen (1) mot egen kjede og hemmet ({HEMMET}) mot de andre kjedene, fordi "
                 "DMP skriver at grossistene leverer «i all hovedsak» innenfor egen kjede. Alliance er åpen mot "
                 "sykehusapotekene, de andre hemmet. Verdien 0,1 er en konvensjon, ikke estimert; med stengte lenker "
                 "(0) er koblingen umulig i alle år (motoren: ingen_tillatt_kobling, underskudd 2–2,5 prosentpoeng), "
                 "fordi andelene er målt i ulike enheter. Motoren regner K på friksjonsnivå (hemmede lenker) og på "
                 "strukturelt nivå (alle lenker med verdi over 0 åpne). Følsomhet 2020: K er 2,82 med verdi 0,05, "
                 "2,97 med 0,1 og 3,13 med 0,2 (strukturelt nivå 3,37).",
                 f"Access: each wholesaler is open (1) to its own chain and impeded ({HEMMET}) to the other chains, "
                 "because DMP writes that the wholesalers supply “mainly” within their own chain. Alliance is open to "
                 "the hospital pharmacies, the others impeded. The value 0.1 is a convention, not estimated; with "
                 "closed links (0) the coupling is impossible in every year (engine: ingen_tillatt_kobling, a "
                 "shortfall of 2–2.5 percentage points), because the shares are measured in different units. The "
                 "engine computes K at the friction level (impeded links) and at the structural level (all links "
                 "with a value above 0 open). Sensitivity 2020: K is 2.82 with value 0.05, 2.97 with 0.1 and 3.13 "
                 "with 0.2 (structural level 3.37)."),
                ("Restens lenker er åpne: medlemsapotekene handler med sin kjedes grossist, frittstående velger fritt, "
                 "men motoren skiller ikke mellom dem.",
                 "The residual’s links are open: the member pharmacies buy from their chain’s wholesaler and "
                 "independent pharmacies choose freely, but the engine does not distinguish between them."),
                ("Konsern: NMD og Vitusapotek eies av McKesson til og med 2025 og av NorgesGruppen i 2026 "
                 "(Konkurransetilsynet henla saken 15. desember 2025, A2025-2; tidspunktet for gjennomføringen er "
                 "ikke kontrollert).",
                 "Groups: NMD and Vitusapotek are owned by McKesson up to and including 2025 and by NorgesGruppen in "
                 "2026 (Konkurransetilsynet, the Norwegian Competition Authority, closed the case on 15 December 2025, "
                 "A2025-2; the date of completion has not been checked)."),
                ("Konkurranseform ukjent på begge ledd: priser og avanser på reseptpliktige legemidler er regulert "
                 "av DMP.",
                 "Form of competition unknown at both stages: prices and margins on prescription medicines are "
                 "regulated by DMP (Norwegian Medical Products Agency)."),
            ]),
        }
        kjeder.append(kjede)
        print(f"  apotek {aar}: grossister {len(gross)}, apotekkjeder {len(apotek)}, "
              f"dekning apotek {kjede['ledd'][1]['dekningsgrad']:.3f}", flush=True)

    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": "Legemiddelgrossister og apotekkjeder i Norge 2020–2024 og 2026 fra DMPs statistikk og "
                       "apotekliste. Hver grossist leverer i all hovedsak til egen kjede (hemmede lenker).",
        "hendelser": [
            {"aar": 2025, **to(tekst=("NorgesGruppen kjøper McKesson Norway (NMD med Vitusapotek og Ditt Apotek). "
                                      "Konkurransetilsynet varslet inngrep, men henla saken 15. desember 2025 "
                                      "(A2025-2).",
                                      "NorgesGruppen buys McKesson Norway (NMD with Vitusapotek and Ditt Apotek). "
                                      "Konkurransetilsynet (Norwegian Competition Authority) gave notice of "
                                      "intervention, but closed the case on 15 December 2025 (A2025-2).")),
             "kilde": kilde(("Konkurransetilsynet, A2025-2 Norgesgruppen ASA/McKesson Norway AS",
                             "Konkurransetilsynet (Norwegian Competition Authority), A2025-2 Norgesgruppen "
                             "ASA/McKesson Norway AS"), A2025_2, "2025-12-17")},
        ],
    }
    return katalog, kjeder
