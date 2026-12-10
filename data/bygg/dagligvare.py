"""Dagligvarekjeden 2004–2025: grossist → kjede (issue #23, #8).

Kjedeandelene leses fra data/andelsanslag.csv. Én serie per år etter fast prioritet (se KILDEVALG).
Grossistleddet utledes fra silostrukturen: hver kjedegruppe eier sin grossist, og Bunnpris kjøper
gjennom ASKO (antakelse, ikke målt). Leverandørleddet er anslått fra leverandørenes regnskap
(data/dagligvare_leverandorer.csv) delt på markedet i innkjøpspris (issue #8, se leverandorledd()).
"""

from __future__ import annotations

import csv

from felles import DATA, dekning, kilde, les_andelsanslag, nb, rad_kilde, rund, tall

ID = "dagligvare"
MARKED = "dagligvare detalj, kjedegruppe"

MELDING = "https://konkurransetilsynet.no/wp-content/uploads/2014/11/Offentlig-versjon-Coop-Ica.pdf"
V2015_24 = ("https://konkurransetilsynet.no/wp-content/uploads/2018/08/v2015-24-coop-norge-handel-as-ica-norge-as-"
            "offentlig-versjon-av-vedtak.pdf")
MENON = "https://www.regjeringen.no/contentassets/4c26f095eaaa4f9c9d001762f78bcc72/virke-dagligvare---vedlegg.pdf"
KT2025 = "https://konkurransetilsynet.no/wp-content/uploads/2026/04/Dagligvarerapport-2025.pdf"
NIELSEN2009 = "https://www.norgesgruppen.no/globalassets/nyhetsarkiv/dagligvarerapporten_132520a.pdf"
NOU2011_4 = "https://www.regjeringen.no/contentassets/a46b6fc6d9e44882a47be0621ed899a4/serskilt-vedl-nou-4.pdf"

KJEDE = {"ng": "NorgesGruppen", "coop": "Coop", "rema": "Rema 1000 (Reitan)", "ica": "ICA Norge", "bunnpris": "Bunnpris"}
GROSSIST = {"ng": ("asko", "ASKO"), "coop": ("coop-grossist", "Coop Norge Handel"),
            "rema": ("rema-distribusjon", "Rema Distribusjon"), "ica": ("ica-grossist", "ICA Norge (grossist)")}
KONSERN = {"ng": "NorgesGruppen", "coop": "Coop", "rema": "Reitan", "ica": "ICA"}


def aktor_id(navn: str) -> str | None:
    n = navn.lower()
    for nøkkel, aid in (("norgesgruppen", "ng"), ("coop", "coop"), ("rema", "rema"), ("ica", "ica"),
                        ("bunnpris", "bunnpris")):
        if n.startswith(nøkkel):
            return aid
    return None


def kildevalg(aar: int, r: dict) -> int:
    """Lavere tall = foretrukket kilde for året. Gir én sammenhengende serie per periode."""
    d, u = r["dokument"], r["url"]
    if 2005 <= aar <= 2008:
        return 0 if "Dagligvarerapporten 2009" in d else 9
    if aar <= 2013:
        return 0 if "Melding Coop/ICA" in d else 9
    if aar <= 2021:
        return 0 if "Dagligvarefasiten" in d else 9
    if "innhentede omsetningstall" in r["opprinnelig_kilde"] or "Dagligvarerapport-2024-25" in u:
        return 0
    return 9


def markedsrad(aar: int, rader: list[dict]) -> dict | None:
    for navn in ("Totalt marked", "Totalmarked (tradisjonell dagligvare)"):
        for r in rader:
            if r["aar"] == str(aar) and r["aktoer"] == navn and r["enhet"].startswith("mill. kr"):
                return r
    return None



# ---------------------------------------------------------------- leverandørleddet (anslag, issue #8)

NAVN = "Dagligvare: leverandør → grossist → kjede"
LEV_CSV = DATA / "dagligvare_leverandorer.csv"
KT2023 = "https://konkurransetilsynet.no/wp-content/uploads/2024/01/Konkurransetilsynets-dagligvarerapport-2023.pdf"
SOA2023 = ("https://www.regjeringen.no/contentassets/41847427caa14feb8b8578af3d6d45bc/"
           "r15-2023-kartlegging-av-egne-merkevarer-og-vertikal-integrasjon-i-dagligvaremarkedet.pdf")
SPEKELOFTET = "forenklet melding Stanges Gårdsprodukter/Spekeloftet til Konkurransetilsynet 14.6.2026, avsn. 21–33"
MENON2022 = "Menon Economics, rapport 67/2022 «EMV og aktørene i dagligvareverdikjeden»"

# Valg for anslaget. Følsomhetsskriptet overstyrer disse.
LEV_VALG = {
    "margin": 0.30,          # kjedenes bruttomargin (KT 2023, fotnote 31); spenn 0,23–0,30
    "dagligvareandel": 0.8,  # andel av leverandørens omsetning i Norge som går til dagligvarekjedene; spenn 0,65–0,95
    "lukking": False,        # kjedeeide leverandører stengt mot andre kjeders grossist
    "rest": "som_observert",  # atomistisk med tak N gir øvre grense som punkt (N like store leverandører)
    "N_faktor": 1.0,
}
# Konsernomsetning som må skaleres til Norge: Norges andel i nærmeste år med begge tall.
NORGESANDEL = {"tine": (0.785, "Tine 2016: salg ferdigvarer Norge 17 727,8 / driftsinntekter konsern 22 569 mill. kr"),
               "nortura": (0.69, "Nortura 2019–2022: linjen «dagligvare, storhusholdning, KBS og industrisalg» / "
                                 "driftsinntekter konsern, snitt 0,69 (0,68–0,70)"),
               "fatland": (1.0, "Fatland Gruppen konsern, antatt i hovedsak Norge")}
# Leverandører med regnskap bare i noen år holdes ikke konstant utenfor disse årene (de er i resten da),
# unntatt Lerøy i 2025 (regnskapet for 2025 var ikke ute med Norges-tall).
KUN_DATAAAR = {"fatland", "findus", "nordfjord", "leroy"}
# Eierbindinger leverandør → kjedegruppe: (konsern, grossist-id, fra år, stengt mot andre, kilde, url)
EIER = {
    "norsk-kylling": ("Reitan", "rema-distribusjon", 2011, True,
                      "Rema 1000 kjøpte 84 % av Norsk Kylling i 2011 (senere heleid av Rema Industrier; SØA R15-2023); "
                      "produktene «hovedsakelig selges hos REMA 1000 gjennom merkevarene Solvinge og Stange» ("
                      + SPEKELOFTET + ")", SOA2023),
    "bakehuset": ("NorgesGruppen", "asko", 2011, False,
                  "NorgesGruppen eier Bakehuset (Bakers kjøpt fra Orkla 2011); SØA R15-2023, kap. 7", SOA2023),
    "joh-johannson": ("NorgesGruppen", "asko", 2004, False,
                      "Joh. Johannson Kaffe er heleid av NorgesGruppen (SØA R15-2023, kap. 7); eid hele perioden "
                      "(antakelse for årene før 2022)", SOA2023),
    "coop-industri": ("Coop", "coop-grossist", 2004, False,
                      "Coop eier Coop Norge Industri, Goman og Røra Fabrikker (SØA R15-2023, figur 8.2; NOU 2011:4 "
                      "særskilt vedlegg 11, s. 67 for Goman i 2010); eid hele perioden (antakelse)", SOA2023),
}
EKSKLUSIV = {"nordfjord": ("rema-distribusjon", MENON2022 + ": Nordfjord Kjøtt leverer bare til Rema 1000 "
                           "(eksklusiv avtale; Rema har en eierandel, NOU 2011:4 særskilt vedlegg 11, s. 67)")}


def antall_leverandorer(aar: int) -> tuple[int, str]:
    if aar >= 2016:
        return 2191, ("2 191 bedrifter i matindustrien i 2016 (NIBIO, Mat og industri 2018, sitert i " + MENON2022 +
                      ", s. 5–6)")
    return 1414, "1 414 registrerte bedrifter i matindustrien i 2008 (NOU 2011:4, kap. 3.5, s. 43)"


def markedsserie(rader: list[dict]) -> dict[int, tuple[float, str]]:
    """Dagligvaremarkedet eks. mva. per år (mill. kr), med geometrisk interpolasjon der kilden mangler."""
    ut: dict[int, tuple[float, str]] = {}
    for aar in range(2004, 2026):
        r = markedsrad(aar, rader)
        if r and "ekskl" in r["enhet"]:
            ut[aar] = (tall(r["verdi"]), f"{r['dokument']} (mill. kr ekskl. mva.)")
    kjente = sorted(ut)
    for aar in range(kjente[0], kjente[-1] + 1):
        if aar not in ut:
            a = max(k for k in kjente if k < aar)
            b = min(k for k in kjente if k > aar)
            v = ut[a][0] * (ut[b][0] / ut[a][0]) ** ((aar - a) / (b - a))
            ut[aar] = (v, f"interpolert geometrisk mellom {a} og {b} (anslag)")
    return ut


def les_leverandorer() -> dict[str, dict]:
    with open(LEV_CSV, encoding="utf-8") as f:
        rader = list(csv.DictReader(f, delimiter=";"))
    lev: dict[str, dict] = {}
    for r in rader:
        x = lev.setdefault(r["id"], {"navn": r["leverandor"], "foretak": set(), "aar": {}})
        if r["serie"] == "selskap":
            x["foretak"].add(r["foretak"])
        x["aar"].setdefault(int(r["aar"]), []).append(r)
    return lev


def leverandorandeler(marked: dict[int, tuple[float, str]], fra: int, til: int) -> dict[int, list[dict]]:
    """Anslåtte andeler per år og leverandør. Holdes konstant fra nærmeste år med regnskap der det mangler."""
    v = LEV_VALG
    lev = les_leverandorer()
    beregnet: dict[str, dict[int, dict]] = {}
    for lid, x in lev.items():
        for aar, rr in x["aar"].items():
            if aar not in marked:
                continue
            serier = {r["serie"] for r in rr}
            # alle foretak som inngår i leverandøren, må ha tall dette året (ellers er summen delvis)
            if serier == {"selskap"} and len({r["foretak"] for r in rr}) < len(x["foretak"]):
                continue
            oms = sum(float(r["mnok"]) for r in rr)
            norge, nmerk = 1.0, ""
            if "konsern_totalt" in serier:
                norge, nmerk = NORGESANDEL[lid]
            g = 1.0 if lid == "bama" else v["dagligvareandel"]
            m = marked[aar][0] * (1 - v["margin"])
            beregnet.setdefault(lid, {})[aar] = {
                "andel": oms * norge * g / m, "oms": oms, "norge": norge, "nmerk": nmerk, "g": g, "m": m,
                "rader": rr, "marked": marked[aar]}
    ut: dict[int, list[dict]] = {}
    for aar in range(fra, til + 1):
        liste = []
        for lid, b in beregnet.items():
            if aar in b:
                liste.append({"id": lid, "navn": lev[lid]["navn"], **b[aar], "holdt": None})
            elif lid not in KUN_DATAAAR or (lid == "leroy" and aar == 2025):
                naer = min(b, key=lambda k: (abs(k - aar), -k))
                liste.append({"id": lid, "navn": lev[lid]["navn"], **b[naer], "holdt": naer})
        ut[aar] = liste
    return ut


def _lev_kilde(x: dict, aar: int) -> dict:
    r0 = x["rader"][0]
    foretak = ", ".join(sorted({r["foretak"] for r in x["rader"]}))
    tekst = f"{r0['kilde']}: {foretak}" if len(x["rader"]) == 1 else f"Regnskap for {foretak}"
    deler = [f"ANSLAG. Andel = omsetning {nb(x['oms'], 1)} mill. kr"]
    if x["norge"] != 1.0:
        deler.append(f"× Norgesandel {nb(x['norge'], 3)} ({x['nmerk']})")
    deler.append(f"× dagligvareandel {nb(x['g'], 2)} / marked i innkjøpspris {nb(x['m'], 0)} mill. kr "
                 f"({x['marked'][1]} × (1 − bruttomargin {nb(LEV_VALG['margin'], 2)}))")
    if x["holdt"]:
        deler.append(f"HOLDT KONSTANT: andelen er fra {x['holdt']}, fordi regnskap for {aar} mangler")
    merk = sorted({r["merknad"] for r in x["rader"] if r["merknad"]})
    if merk:
        deler.append("Merknad til kildetallet: " + "; ".join(merk)[:300])
    return kilde(tekst, r0["url"], x["holdt"] or aar, ". ".join(deler) + ".")


def leverandorledd(aar: int, alle: dict[int, list[dict]], marked: dict, grossister: list[str]):
    v = LEV_VALG
    aktorer, tilgang = [], []
    for x in alle.get(aar, []):
        a = {"id": x["id"], "navn": x["navn"], "andel": x["andel"], "anslatt": True, "kilde": _lev_kilde(x, aar)}
        if x["id"] in EIER and aar >= EIER[x["id"]][2]:
            kons, gid, _, stengt, ktekst, url = EIER[x["id"]]
            a["konsern"] = kons
            k = kilde(ktekst, url, aar)
            if gid in grossister:
                tilgang.append({"fra": x["id"], "til": gid, "verdi": 1, "type": "eierbinding", "kilde": k})
            if stengt or v["lukking"]:
                for g in grossister:
                    if g != gid:
                        tilgang.append({"fra": x["id"], "til": g, "verdi": 0, "type": "eierbinding", "kilde": k})
        if x["id"] in EKSKLUSIV:
            gid, ktekst = EKSKLUSIV[x["id"]]
            for g in grossister:
                if g != gid:
                    tilgang.append({"fra": x["id"], "til": g, "verdi": 0, "type": "annet",
                                    "kilde": kilde(ktekst, None, aar, "Eksklusiv avtale, ikke kontroll.")})
        aktorer.append(a)
    s = sum(a["andel"] for a in aktorer)
    if s > 1:
        for a in aktorer:
            a["andel"] /= s
    for a in aktorer:
        a["andel"] = rund(a["andel"])
    aktorer.sort(key=lambda a: -a["andel"])
    n, ntekst = antall_leverandorer(aar)
    m = marked.get(aar)
    ledd = {
        "id": "leverandor", "navn": "Leverandør",
        "marked": ("Salg fra leverandører (produsenter og importører) til dagligvarekjedene i Norge, i innkjøpspris. "
                   "Andelene er anslått fra regnskapene"),
        "aktorer": aktorer, "malegrunnlag": "omsetning", "dekningsgrad": dekning(aktorer),
        "restantakelse": v["rest"], "antallTak": max(len(aktorer) + 1, int(round(n * v["N_faktor"]))),
        "konkurranseform": "ukjent",
        "kilde": kilde("ANSLAG fra leverandørenes regnskap (data/dagligvare_leverandorer.csv); nevner: markedet "
                       "eks. mva. × (1 − kjedenes bruttomargin)", KT2023, aar,
                       f"Bruttomargin {nb(v['margin'], 2)} som i Konkurransetilsynets dagligvarerapport 2023, "
                       f"fotnote 31. Tak på antall aktører: {ntekst}."),
    }
    if m:
        ledd["markedsstorrelseMnok"] = rund(m[0] * (1 - v["margin"]), 0)
    info = {"aar": aar, "n": len(aktorer), "dekning": ledd["dekningsgrad"], "tak": ledd["antallTak"],
            "ntekst": ntekst, "holdt": [(x["navn"], x["holdt"]) for x in alle.get(aar, []) if x["holdt"]],
            "marked": m}
    return ledd, {"t": 0, "tilgang": tilgang}, info


def leverandor_antakelser(info: dict) -> list[str]:
    v = LEV_VALG
    a = [
        "ANSLAG: leverandørleddet er ikke observert (NielsenIQs leverandørandeler er ikke åpne). Andelen til hver "
        "av de største leverandørene er omsetningen fra regnskapet (Regnskapsregisteret, årsrapporter) × en "
        f"dagligvareandel {nb(v['dagligvareandel'], 2)} (spenn 0,65–0,95; resten antas å gå til storhusholdning, "
        "industri og eksport; Bama Dagligvare 1,0), delt på markedet i innkjøpspris: dagligvaremarkedet eks. mva. × "
        f"(1 − bruttomargin {nb(v['margin'], 2)}). Bruttomarginen 30 % er Konkurransetilsynets egen antakelse "
        "(dagligvarerapport 2023, fotnote 31); SSB 12938 gir 23–27 % for butikk og grossist samlet (spenn 0,23–0,30). "
        "Konsernomsetning for Tine (2013–2015) og Nortura (2018, 2023–2025) er skalert til Norge med andelen i år der "
        "begge tall finnes. Omsetningen 2010–2022 er i hovedsak lest med OCR fra skannede årsregnskap "
        "(Regnskapsregisteret); kontrollstatus per tall står i data/dagligvare_leverandorer.csv.",
        f"Resten (dekningsgrad {nb(info['dekning'], 3)}) er uobservert: mindre leverandører, importører og "
        f"kjedenes egne importer. Restantakelse {v['rest']} med tak N = {info['tak']} ({info['ntekst']}). "
        "Som_observert fordeler resten som de største og gir trolig for lav entropi; atomistisk med tak N gir "
        "øvre grense (N like store leverandører). Den sanne verdien ligger trolig mellom; intervallet vises.",
        "Tilgang leverandør → grossist: åpen, unntatt eierbindinger og eksklusive avtaler. Norsk Kylling (Reitan "
        "fra 2011) er stengt mot andre enn Rema Distribusjon. Bakehuset (NorgesGruppen fra 2011), Joh. Johannson "
        "Kaffe (NorgesGruppen) og Coops industri (Goman, Røra, Coop Norge Industri) har markert eierbinding til egen "
        "grossist, men lenkene til andre er åpne. Nordfjord Kjøtt (2023–2025) leverer bare til Rema (eksklusiv "
        "avtale). Egne merkevarer (EMV, 24,5 % av omsetningen i 2023–2025 etter Konkurransetilsynet) lages i hovedsak "
        "av uavhengige leverandører og er ikke regnet som integrasjon; Unil (NorgesGruppens EMV-selskap) er utelatt "
        "for ikke å telle samme vare to ganger. Bama (NorgesGruppen 46 %, Reitan 20 %) er ikke kontrollert av noen "
        "kjede og har ingen binding.",
        "Kontroll av nivået: Konkurransetilsynet anslår at varene fra 16 store merkevareleverandører utgjør om lag "
        "30 % av kjedenes innkjøp i 2022 (dagligvarerapport 2023, s. 19–20). NOU 2011:4, særskilt vedlegg 12, viser "
        "at konsentrasjonen innen varegruppene er mye høyere (CR3 over 80 % i de fleste, HHI 1 800–7 700 i "
        "2008–2010); leverandørleddet her er alle varegrupper samlet og ikke et relevant marked i "
        "konkurranserettslig forstand. Følsomheten står i docs/05_datakilder.md.",
    ]
    if info["holdt"]:
        a.append("HOLDT KONSTANT i år (regnskap mangler; andelen er fra nærmeste år med regnskap): " + "; ".join(
            f"{n} ({aa})" for n, aa in info["holdt"]) + ".")
    if info["marked"] and "interpolert" in info["marked"][1]:
        a.append(f"Markedet eks. mva. i {info['aar']} er {info['marked'][1]}.")
    return a

def bygg() -> tuple[dict, list[dict]]:
    alle = [r for r in les_andelsanslag() if r["kjede"] == "dagligvare" and r["marked"] == MARKED]
    andeler: dict[int, dict[str, dict]] = {}
    for r in alle:
        if r["enhet"] != "% omsetning" or not r["aar"].isdigit():
            continue
        aid = aktor_id(r["aktoer"])
        if not aid:
            continue  # «Øvrige» tas ikke inn som aktør; resten uttrykkes med dekningsgrad
        aar = int(r["aar"])
        best = andeler.setdefault(aar, {}).get(aid)
        if best is None or kildevalg(aar, r) < kildevalg(aar, best):
            andeler[aar][aid] = r

    marked_mnok = markedsserie(alle)
    lev_andeler = leverandorandeler(marked_mnok, min(andeler), max(andeler))
    kjeder = []
    for aar in sorted(andeler):
        rader = andeler[aar]
        kjeder_akt = []
        for aid, r in sorted(rader.items(), key=lambda x: -tall(x[1]["verdi"])):
            a = {"id": aid, "navn": KJEDE[aid], "andel": rund(tall(r["verdi"]) / 100), "kilde": rad_kilde(r)}
            if aid in KONSERN:
                a["konsern"] = KONSERN[aid]
            kjeder_akt.append(a)
        # Grossistleddet: hver grossist har sin kjedes andel; Bunnpris rutes gjennom ASKO.
        gross = []
        for k in kjeder_akt:
            if k["id"] == "bunnpris":
                continue
            gid, gnavn = GROSSIST[k["id"]]
            andel = k["andel"]
            if k["id"] == "ng" and "bunnpris" in rader:
                andel += rund(tall(rader["bunnpris"]["verdi"]) / 100)
            gross.append({"id": gid, "navn": gnavn, "andel": rund(andel), "konsern": KONSERN[k["id"]], "anslatt": True,
                          "kilde": kilde("Avledet fra kjedeandelene og silostrukturen", MENON, aar,
                                         "Anslag: grossistens andel = egen kjedes andel"
                                         + (" + Bunnpris" if k["id"] == "ng" and "bunnpris" in rader else "")
                                         + ". Ingen kilde oppgir grossistandeler i dagligvare.")})
        gross.sort(key=lambda a: -a["andel"])

        tilgang = []
        silo_kilde = kilde("Menon for Virke (2018), vedlegg, avsnitt 2.1.2 Grossistleddet, s. 10–11", MENON, 2018,
                           "«grossistleddet i Norge [er] en integrert del av paraplyorganisasjonene … Coop Norge "
                           "kun leverer varer til egne butikker»")
        for g in gross:
            eier = next(k for k, v in GROSSIST.items() if v[0] == g["id"])
            for k in kjeder_akt:
                if k["id"] == eier:
                    tilgang.append({"fra": g["id"], "til": k["id"], "verdi": 1, "type": "eierbinding",
                                    "kilde": silo_kilde})
                elif k["id"] == "bunnpris" and g["id"] in ("asko", "rema-distribusjon"):
                    continue  # åpen: Bunnpris har vekslet mellom ASKO og Rema (Menon 2018)
                else:
                    tilgang.append({"fra": g["id"], "til": k["id"], "verdi": 0, "type": "eierbinding",
                                    "kilde": silo_kilde})

        mrad = markedsrad(aar, alle)
        ledd_kjede = {
            "id": "kjede", "navn": "Kjedegruppe (detalj)",
            "marked": "Dagligvarehandel i butikk, Norge, kjedegruppenivå",
            "aktorer": kjeder_akt, "malegrunnlag": "omsetning", "dekningsgrad": dekning(kjeder_akt),
            "restantakelse": "atomistisk", "konkurranseform": "logit",
            "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
            "utenforandel": {"min": 0.02, "max": 0.30, "sentral": 0.10},
            "kilde": kilde("Se kilde per aktør", None, aar),
        }
        if mrad:
            ledd_kjede["markedsstorrelseMnok"] = tall(mrad["verdi"])
            ledd_kjede["kilde"] = rad_kilde(mrad, "markedsstørrelse; andelene har egen kilde per aktør")
        lev_ledd, lev_par, lev_info = leverandorledd(aar, lev_andeler, marked_mnok, [g["id"] for g in gross])
        kjede = {
            "id": ID,
            "navn": NAVN,
            "beskrivelse": ("Norsk dagligvarehandel på kjedegruppenivå med grossistleddet bundet i siloer. "
                            "Leverandørleddet er anslått fra regnskapene; grossistleddet er avledet."),
            "aar": aar,
            "ledd": [lev_ledd,
                {"id": "grossist", "navn": "Grossist", "marked": "Grossistleddet for dagligvarer til butikk, Norge",
                 "aktorer": gross, "malegrunnlag": "omsetning", "dekningsgrad": dekning(gross),
                 "restantakelse": "atomistisk", "konkurranseform": "ukjent",
                 "kilde": kilde("ANTAKELSE: avledet fra kjedeandelene (silostrukturen), ikke målt", MENON, aar,
                                "Grossistens andel = egen kjedegruppes andel (+ Bunnpris for ASKO).")},
                ledd_kjede,
            ],
            "leddpar": [lev_par, {"t": 1, "tilgang": tilgang}],
            "kilder": [
                kilde("Melding Coop/ICA 2014, tabell 4 (Nielsen)", MELDING, 2014),
                kilde("Nielsen, pressenotat «Kjedenes markedsandeler, Dagligvarerapporten 2009» (19.3.2009), s. 2–3",
                      NIELSEN2009, "2009-03-19",
                      "Andeler 2005–2008 og totalomsetning. Ingen lisens oppgitt; Nielsen ber om kildeangivelse."),
                kilde("NIQ/Nielsen, Dagligvarefasiten 2015–2022",
                      "https://www.dagligvarehandelen.no/files/2024/12/17/Dagligvarefasiten%202022.pdf"),
                kilde("Konkurransetilsynet, Dagligvarerapport 2025", KT2025, "2026-04"),
                kilde("Menon for Virke (2018), vedlegg om dagligvaremarkedet", MENON, 2018),
            ],
            "antakelser": [
                "Andelene er omsetningsandeler på kjedegruppenivå, ikke volum.",
                "Serievalg: 2004 og 2009–2013 fra Nielsen-tabellen i Coop/ICA-meldingen; 2005–2008 fra Nielsens "
                "pressenotat om Dagligvarerapporten 2009 (samme kilde, Nielsen Dagligvareregister; kontrollert mot "
                "figur 3.6 i NOU 2011:4, avvik høyst 0,2 prosentpoeng); 2014–2021 fra NIQ/Nielsen "
                "Dagligvarefasiten (tradisjonell dagligvare); 2022–2025 fra Konkurransetilsynets egne tall (fysisk "
                "butikksalg i de fire kjedene). For 2022–2023 avviker NIQ og tilsynet med høyst 0,2 prosentpoeng. "
                "Seriene har ulik definisjon, så små sprang ved 2014 og 2022 kan være definisjonsbrudd.",
                "«Øvrige» er ikke tatt inn som aktør; resten er dekningsgrad under 1 med atomistisk rest. Fra 2020 "
                "dekker kildene bare de fire kjedegruppene.",
                "ANTAKELSE: grossistleddet er avledet, ikke målt: hver kjedegruppe eier sin grossist (ASKO, "
                "Coop Norge Handel, "
                "Rema Distribusjon, ICA Norge), og grossistens andel settes lik egen kjedes andel. Bunnpris har "
                "innkjøpsavtale med ASKO (Dagligvarerapport 2025, s. 15) og legges til ASKO alle år, som i "
                "Coop/ICA-casen.",
                "Tilgang: grossist → annen kjedegruppe er stengt (eierbinding). Bunnpris kan kjøpe fra ASKO og "
                "Rema Distribusjon (åpne lenker, fordi Bunnpris har vekslet mellom dem), ikke fra Coop (leverer "
                "bare til egne butikker) eller ICA (antakelse).",
                "Konkurranseform: kjedeleddet logit med kjedevalgselastisitet ε 2–4 (sentralt 2,5) og "
                "utenforandel S₀ 2–30 % (sentralt 10 %) som i Coop/ICA-casen (docs/caser/Coop-ICA_K-analyse.md, "
                "tabell kap. 3 og kap. 11). Feltet parameter inneholder ε, ikke α. Grossistleddet ukjent.",
            ]
              + leverandor_antakelser(lev_info)
              + (["ICA Norge er med på kjedeleddet i 2015 med restandelen før overtakelsen."] if aar == 2015 else [])
              + (["Bunnpris er regnet inn i NorgesGruppen dette året: Nielsen oppga Bunnpris særskilt først fra "
                  "2007 (konseptkjedene), og paraplytallene hadde Bunnpris i NorgesGruppen til og med 2009. "
                  "Grossistleddet påvirkes ikke, fordi Bunnpris uansett kjøper gjennom ASKO."] if aar <= 2006 else [])
              + (["Bunnpris er trukket ut av NorgesGruppens paraplyandel med Nielsens tall for konseptkjeden "
                  "(3,3 % i 2007, 3,6 % i 2008)."] if aar in (2007, 2008) else []),
        }
        kjeder.append(kjede)
        print(f"  dagligvare {aar}: {len(gross)} grossister, {len(kjeder_akt)} kjeder, "
              f"dekning {ledd_kjede['dekningsgrad']:.3f}", flush=True)

    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": "Norsk dagligvare 2004–2025 på kjedegruppenivå, med siloer der hver kjede eier sin "
                       "grossist, og et anslått leverandørledd fra leverandørenes regnskap. Tester strukturnivået "
                       "mot ICA/NorgesGruppen 2013 og Coop/ICA 2015.",
        "hendelser": [
            {"aar": 2013, "tekst": "Konkurransetilsynet stanser ICA/NorgesGruppens samarbeid om innkjøp og "
                                   "distribusjon (V2013-6, 19. april 2013).",
             "kilde": kilde("Coop/ICA-casen, kap. 2, med kilder K7–K9", None, "2013-04-19",
                            "docs/caser/Coop-ICA_K-analyse.md")},
            {"aar": 2015, "tekst": "Coop kjøper ICA Norge; godkjent med salg av 93 butikker (V2015-24).",
             "kilde": kilde("Konkurransetilsynet, vedtak V2015-24", V2015_24, 2015)},
        ],
    }
    return katalog, kjeder
