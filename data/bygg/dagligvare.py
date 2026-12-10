"""Dagligvarekjeden 2004–2025: grossist → kjede (issue #23, #8).

Kjedeandelene leses fra data/andelsanslag.csv. Én serie per år etter fast prioritet (se KILDEVALG).
Grossistleddet utledes fra silostrukturen: hver kjedegruppe eier sin grossist, og Bunnpris kjøper
gjennom ASKO. Leverandørleddet mangler åpne andeler for leverandørene samlet og er ikke med
(NOU 2011:4 har bare omtrentlige andeler per varegruppe; se antakelsene).
"""

from __future__ import annotations

from felles import dekning, kilde, les_andelsanslag, rad_kilde, rund, tall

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
            gross.append({"id": gid, "navn": gnavn, "andel": rund(andel), "konsern": KONSERN[k["id"]],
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
        kjede = {
            "id": ID,
            "navn": "Dagligvare: grossist → kjede",
            "beskrivelse": "Norsk dagligvarehandel på kjedegruppenivå med grossistleddet bundet i siloer.",
            "aar": aar,
            "ledd": [
                {"id": "grossist", "navn": "Grossist", "marked": "Grossistleddet for dagligvarer til butikk, Norge",
                 "aktorer": gross, "malegrunnlag": "omsetning", "dekningsgrad": dekning(gross),
                 "restantakelse": "atomistisk", "konkurranseform": "ukjent",
                 "kilde": kilde("Avledet fra kjedeandelene (silostrukturen)", MENON, aar)},
                ledd_kjede,
            ],
            "leddpar": [{"t": 0, "tilgang": tilgang}],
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
                "Grossistleddet er avledet, ikke målt: hver kjedegruppe eier sin grossist (ASKO, Coop Norge Handel, "
                "Rema Distribusjon, ICA Norge), og grossistens andel settes lik egen kjedes andel. Bunnpris har "
                "innkjøpsavtale med ASKO (Dagligvarerapport 2025, s. 15) og legges til ASKO alle år, som i "
                "Coop/ICA-casen.",
                "Tilgang: grossist → annen kjedegruppe er stengt (eierbinding). Bunnpris kan kjøpe fra ASKO og "
                "Rema Distribusjon (åpne lenker, fordi Bunnpris har vekslet mellom dem), ikke fra Coop (leverer "
                "bare til egne butikker) eller ICA (antakelse).",
                "Leverandørleddet er ikke med: det finnes ingen åpne andeler for leverandørene samlet. NOU 2011:4, "
                "særskilt vedlegg 12, gir omtrentlige andeler og CR3/HHI per varegruppe for 2008–2010 (f.eks. melk: "
                "Tine ca. 85 %; pølser: Nortura over 70 %; sjokolade: Freia drøyt 50 %), og SØA for Virke (2026) viser "
                "leverandørandeler per kategori uten navn og tall. Det holder ikke til et samlet leverandørledd.",
                "Konkurranseform: kjedeleddet logit med kjedevalgselastisitet ε 2–4 (sentralt 2,5) og "
                "utenforandel S₀ 2–30 % (sentralt 10 %) som i Coop/ICA-casen (docs/caser/Coop-ICA_K-analyse.md, "
                "tabell kap. 3 og kap. 11). Feltet parameter inneholder ε, ikke α. Grossistleddet ukjent.",
            ] + (["ICA Norge er med på kjedeleddet i 2015 med restandelen før overtakelsen."] if aar == 2015 else [])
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
        "navn": "Dagligvare: grossist → kjede",
        "beskrivelse": "Norsk dagligvare 2004–2025 på kjedegruppenivå, med siloer der hver kjede eier sin "
                       "grossist. Tester strukturnivået mot ICA/NorgesGruppen 2013 og Coop/ICA 2015.",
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
