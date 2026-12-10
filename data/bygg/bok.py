"""Bokkjeden 2023–2025: forlag → distributør → bokhandelkjede.

Forlagsleddet er Forleggerforeningens «Bokmarkedet 2025» (bransjestatistikken): forlagsomsetning per
medlemsforlag 2023–2025 (s. 63), slått sammen til konsern etter eiertabellen per 31.12.2025 (s. 64),
og skalert med medlemsforlagenes andel av totalmarkedet (s. 7). Distribusjonsleddet bygger på
Konkurransetilsynets sak 2021/0103 (Forlagssentralen og Sentraldistribusjon «omtrent like store»).
Bokhandelleddet er antall butikker per kjede fra Bokhandlerforeningens årsmelding 2025; ingen åpen
kilde gir kjedenes markedsandeler (de er sladdet i meldingen Norli/Platekompaniet, KT 2024/0375).
Tallene er skrevet av fra PDF-ene (lastet ned til data/raw/bok/ ved kontroll).
"""

from __future__ import annotations

from felles import dekning, kilde, rund

ID = "bok"
NAVN = "Bok: forlag → distributør → bokhandelkjede"
AAR = [2023, 2024, 2025]

BRANSJE = "https://forleggerforeningen.no/wp-content/uploads/2026/06/Bransjestatistikk_2025_web_v3.pdf"
KT_FS = ("https://konkurransetilsynet.no/wp-content/uploads/2021/02/"
         "2021_0103-1-OFF-Gyldendal-Norsk-Forlag-AS-Forlagssentralen-ANS.pdf")
KT_NORLI = ("https://konkurransetilsynet.no/wp-content/uploads/2024/07/"
            "2024_0375-1-OFF-Norli-AS-Platekompaniet-Holding-AS.pdf")
BHF_2025 = "https://bokhandlerforeningen.no/wp-content/uploads/Bokhandlerforeningens-arsmelding-2025.pdf"
AMEDIA = "https://kommunikasjon.ntb.no/pressemelding/19049712/amediastiftelsen-kjoper-aschehoug?lang=no"

# «Total markedsandel per forlag», Bokmarkedet 2025 s. 63. Forlagsomsetning i 1000 kr; None = ikke oppført.
FORLAG = {
    "Cappelen Damm AS": (1075836, 1074074, 1094761),
    "Gyldendal Norsk Forlag AS": (866283, 842358, 853211),
    "Aschehoug AS": (517408, 508889, 517372),
    "Bonnier Norsk Forlag AS": (150073, 162435, 199910),
    "Kagge Forlag AS": (125003, 149497, 169044),
    "Forente Forlag AS": (46862, 55626, 67857),
    "Forlaget Oktober": (44914, 43545, 45339),
    "Det Norske Samlaget": (44188, 40636, 42841),
    "Story House Egmont AS": (44360, 43996, 29348),
    "TV2 Skole AS": (24700, 27158, 29034),
    "Zebra AS": (19242, 18871, 27149),
    "Bibelselskapet | Verbum": (20280, 26632, 25136),
    "Hermon Forlag AS": (17168, 19018, 19761),
    "Solum Bokvennen AS": (18267, 17053, 15741),
    "FORFA AS": (11179, 12724, 13906),
    "Orfeus Publishing": (None, 9347, 9868),
    "Gursli Berg Forlag": (6933, 7602, 8676),
    "Figenschou forlag": (6024, 7030, 7479),
    "Forlagshuset Lunde AS": (None, 8098, 6471),
    "Megafon Forlag AS": (None, None, 5958),
    "Humanist Forlag AS": (None, None, 5733),
    "Agenda Res Publica Media": (None, 5326, 5500),
    "Moment Forlag": (None, None, 5189),
    "Orkana Forlag AS": (None, 6172, None),
}
ANDRE_FORLAG = (67863, 64915, 61195)
TOTAL_MEDLEM = (3106584, 3151002, 3266479)
# Medlemsforlagenes andel av totalmarkedet (beregnet utsalgsverdi), s. 7.
MEDLEMSANDEL = (0.8402, 0.8434, 0.8562)
# Eierskap per 31.12.2025 (s. 64): morselskap → forlag med kontroll (over 50 %).
KONSERN_FORLAG = {
    "egmont": ("Egmont (Cappelen Damm, Story House Egmont, TV2 Skole)", "Egmont",
               ["Cappelen Damm AS", "Story House Egmont AS", "TV2 Skole AS"]),
    "gyldendal": ("Gyldendal (Gyldendal Norsk Forlag, Forente Forlag, Megafon)", "Gyldendal",
                  ["Gyldendal Norsk Forlag AS", "Forente Forlag AS", "Megafon Forlag AS"]),
    "aschehoug": ("Aschehoug (Aschehoug, Forlaget Oktober)", "Aschehoug", ["Aschehoug AS", "Forlaget Oktober"]),
    "bonnier": ("Bonnier Norsk Forlag", "Bonnier", ["Bonnier Norsk Forlag AS"]),
    "kagge": ("Kagge Forlag (inkl. J.M. Stenersens Forlag)", None, ["Kagge Forlag AS"]),
}

# Bokhandlerforeningens årsmelding 2025, s. 8–9: antall butikker per kjede/sammenslutning.
BUTIKKER = {
    2021: {"norli": 200, "ark": 155, "akademika": 44, "fri": 53, "kjedefri": 28},
    2022: {"norli": 202, "ark": 157, "akademika": 44, "fri": 49, "kjedefri": 31},
    2023: {"norli": 200, "ark": 157, "akademika": 42, "fri": 46, "kjedefri": 28},
    2024: {"norli": 207, "ark": 157, "akademika": 24, "fri": 42, "kjedefri": 32},
    2025: {"norli": 205, "ark": 158, "akademika": 21, "fri": 34, "kjedefri": 29},
}
BOKHANDEL = {"norli": ("Norli", "Aschehoug"), "ark": ("Ark", "Gyldendal"), "akademika": ("Akademika", None)}

# Distribusjon: «omtrent like store» (KT 2021/0103, s. 2). Anslag med intervall i merknaden.
DISTRIBUSJON = {"fs": ("Forlagssentralen", "Gyldendal", 0.40), "sd": ("Sentraldistribusjon", "Egmont", 0.40)}
DIST_SPENN = (0.30, 0.45)


def slug_forlag(navn: str) -> str:
    t = navn.lower().replace(" | ", "-").replace("ø", "o").replace("å", "a").replace("æ", "ae")
    for s in (" as", " forlag", " publishing", " media"):
        t = t.replace(s, "")
    return "-".join(t.split())


def bygg() -> tuple[dict, list[dict]]:
    kjeder = []
    for i, aar in enumerate(AAR):
        skala = MEDLEMSANDEL[i] / TOTAL_MEDLEM[i]
        fk = kilde("Den norske Forleggerforening, Bokmarkedet 2025 (bransjestatistikk), s. 63–64 og s. 7", BRANSJE,
                   "2026-06",
                   f"Forlagsomsetning {aar} per medlemsforlag (over 5 mill. kr) i andel av medlemmenes sum, ganget med "
                   f"medlemsforlagenes andel av totalmarkedet ({MEDLEMSANDEL[i]:.2%}, beregnet utsalgsverdi). Konsern "
                   "etter eiertabellen per 31.12.2025.")
        brukt = set()
        forlag = []
        for fid, (navn, kons, medl) in KONSERN_FORLAG.items():
            v = sum(FORLAG[m][i] or 0 for m in medl)
            brukt.update(medl)
            deler = ", ".join(f"{m} {FORLAG[m][i] / 1000:.1f}" for m in medl if FORLAG[m][i])
            a = {"id": fid, "navn": navn, "andel": rund(v * skala), "anslatt": True,
                 "kilde": {**fk, "merknad": f"{deler} mill. kr. " + fk["merknad"]}}
            if kons:
                a["konsern"] = kons
            forlag.append(a)
        for navn, verdier in FORLAG.items():
            if navn in brukt or not verdier[i]:
                continue
            forlag.append({"id": slug_forlag(navn), "navn": navn, "andel": rund(verdier[i] * skala), "anslatt": True,
                           "kilde": {**fk, "merknad": f"{verdier[i] / 1000:.1f} mill. kr. " + fk["merknad"]}})
        forlag.sort(key=lambda a: -a["andel"])

        dk = kilde("Konkurransetilsynet, sak 2021/0103 Gyldendal/Forlagssentralen, melding avsnitt 2", KT_FS, "2021-02",
                   f"Anslag: «FS og SD antas å være omtrent like store i markedet» (lager og distribusjon av fysiske "
                   f"bøker). Andelene er sladdet; 40 % hver er et sentralt anslag i intervallet "
                   f"{DIST_SPENN[0]:.0%}–{DIST_SPENN[1]:.0%}. Resten er Vigmostad & Bjørkes egen distribusjon "
                   "(Fagbokforlaget) og forlag med egen eller annen distribusjon.")
        dist = [{"id": did, "navn": navn, "andel": a, "konsern": kons, "anslatt": True, "kilde": dk}
                for did, (navn, kons, a) in DISTRIBUSJON.items()]

        b = BUTIKKER[aar]
        n_tot = sum(b.values())
        bk = kilde("Bokhandlerforeningen, Årsmelding 2025, s. 8–9 (antall butikker per kjede)", BHF_2025, "2026-05",
                   f"Antall butikker {aar}; totalt {n_tot}. Norli: 151 heleide og 54 lokalt eide butikker (2025). "
                   "Kjedenes markedsandeler er ikke offentlige (sladdet i KT 2024/0375).")
        butikk = []
        for bid, (navn, kons) in BOKHANDEL.items():
            a = {"id": bid, "navn": navn, "andel": rund(b[bid] / n_tot),
                 "kilde": {**bk, "merknad": f"{b[bid]} av {n_tot} butikker. " + bk["merknad"]}}
            if kons:
                a["konsern"] = kons
            butikk.append(a)
        butikk.sort(key=lambda a: -a["andel"])
        n_rest = b["fri"] + b["kjedefri"]

        fs_k = kilde("Konkurransetilsynet, sak 2021/0103, melding avsnitt 2 og 4", KT_FS, "2021-02",
                     "Sentraldistribusjon eies av Cappelen Damm; Gyldendal fikk enekontroll i Forlagssentralen, og "
                     "Aschehoug kunne etter transaksjonen bruke SD i tillegg til eller i stedet for FS.")
        tilgang0 = [
            {"fra": "egmont", "til": "sd", "verdi": 1, "type": "eierbinding", "kilde": fs_k},
            {"fra": "egmont", "til": "fs", "verdi": 0, "type": "eierbinding", "kilde": fs_k},
            {"fra": "gyldendal", "til": "fs", "verdi": 1, "type": "eierbinding", "kilde": fs_k},
            {"fra": "gyldendal", "til": "sd", "verdi": 0, "type": "eierbinding", "kilde": fs_k},
        ]
        kjede = {
            "id": ID,
            "navn": NAVN,
            "beskrivelse": "Det norske bokmarkedet: forlagskonsern, distribusjonssentralene og bokhandelkjedene, "
                           "med Gyldendal og Egmont integrert gjennom egen distribusjon.",
            "aar": aar,
            "ledd": [
                {"id": "forlag", "navn": "Forlag (konsern)", "marked": "Forlagsomsetning av bøker i Norge, alle "
                 "bokgrupper (totalmarkedet)",
                 "aktorer": forlag, "malegrunnlag": "omsetning", "dekningsgrad": dekning(forlag),
                 "restantakelse": "som_observert", "konkurranseform": "ukjent",
                 "kilde": {**fk, "merknad": "Uobservert rest: medlemsforlag under 5 mill. kr («Andre forlag», "
                                            f"{ANDRE_FORLAG[i] / 1000:.1f} mill. kr) og forlag utenfor foreningen "
                                            f"({1 - MEDLEMSANDEL[i]:.1%} av totalmarkedet), bl.a. Vigmostad & "
                                            "Bjørke. " + fk["merknad"]}},
                {"id": "distribusjon", "navn": "Distribusjonssentral",
                 "marked": "Lagerføring og distribusjon av fysiske bøker fra forlag til forhandler, Norge",
                 "aktorer": dist, "malegrunnlag": "omsetning", "dekningsgrad": dekning(dist),
                 "restantakelse": "en_aktor", "konkurranseform": "ukjent", "kilde": dk},
                {"id": "bokhandel", "navn": "Bokhandelkjede",
                 "marked": "Bokhandel i Norge (fysiske butikker og nettbokhandler som er medlem i "
                           "Bokhandlerforeningen)",
                 "aktorer": butikk, "malegrunnlag": "annet", "dekningsgrad": dekning(butikk),
                 "restantakelse": "atomistisk", "antallTak": len(butikk) + n_rest, "storsteObservert": True,
                 "konkurranseform": "ukjent",
                 "kilde": {**bk, "merknad": f"Antall butikker. Uobservert rest: Fri Bokhandel ({b['fri']}) og "
                                            f"kjedefrie ({b['kjedefri']}), selvstendig eide. " + bk["merknad"]}},
            ],
            "leddpar": [{"t": 0, "tilgang": tilgang0}, {"t": 1, "tilgang": []}],
            "kilder": [
                kilde("Den norske Forleggerforening, Bokmarkedet 2025 (Bransjestatistikk 2025)", BRANSJE, "2026-06"),
                kilde("Konkurransetilsynet, melding Gyldendal Norsk Forlag AS/Forlagssentralen ANS (sak 2021/0103)",
                      KT_FS, "2021-02"),
                kilde("Konkurransetilsynet, melding Norli AS/Platekompaniet Holding AS (sak 2024/0375)", KT_NORLI,
                      "2024-07"),
                kilde("Bokhandlerforeningen, Årsmelding 2025", BHF_2025, "2026-05"),
                kilde("NTB Kommunikasjon, pressemelding «Amediastiftelsen kjøper Aschehoug» (3. september 2026)",
                      AMEDIA, "2026-09-03"),
            ],
            "antakelser": [
                "Forlagsleddet: totalmarkedet (alle bokgrupper), målt i forlagsomsetning. Medlemmenes andeler er "
                "skalert med medlemsforlagenes andel av totalmarkedet i beregnet utsalgsverdi, som forutsetter samme "
                "rabattfaktor for medlemmer og andre. Alle forlagsandeler er derfor merket som anslått. Resten "
                "(små medlemmer og forlag utenfor foreningen) antas fordelt som de observerte.",
                "Konsern etter eiertabellen per 31.12.2025, brukt for alle årene: Gyldendal ASA kontrollerer Forente "
                "Forlag (50,1 %) og Megafon (60 %), Aschehoug kontrollerer Forlaget Oktober (91 %), Egmont eier "
                "Cappelen Damm, Story House Egmont og TV2 Skole. Fabel Lyd (50/50) er ikke i tabellen.",
                f"Distribusjonsleddet: Forlagssentralen (Gyldendal) og Sentraldistribusjon (Cappelen Damm/Egmont) er "
                f"«omtrent like store» (KT 2021/0103). Andelene er sladdet; 40 % hver er satt som sentralt anslag i "
                f"intervallet {DIST_SPENN[0]:.0%}–{DIST_SPENN[1]:.0%}, og resten (20 %) er én uobservert aktør, i "
                "hovedsak Vigmostad & Bjørkes egen distribusjon. Forleggerforeningens månedsstatistikk viser "
                "omsetningen gjennom Sentraldistribusjon, Forlagssentralen og Fagbokforlagets distribusjonssentral, "
                "men tallene per sentral er ikke publisert.",
                "Tilgang forlag → distribusjon: Egmont (Cappelen Damm) bruker egen sentral (Sentraldistribusjon) og "
                "Gyldendal egen (Forlagssentralen); kryssende lenker er stengt (eierbinding, antakelse). Aschehoug og "
                "de andre forlagene er åpne mot begge (KT 2021/0103: Aschehoug kan bruke SD).",
                "Tilgang distribusjon → bokhandel: åpen. Sentralene selger tjenestene fritt, og bokloven pålegger "
                "bokhandelen å skaffe bøker som lagerføres av forlagene.",
                "Bokhandelleddet: målt i antall butikker (målegrunnlag annet), fordi kjedenes omsetning ikke er "
                "offentlig. Norli telles med lokalt eide medlemsbutikker (54 i 2025) som har innkjøpssamarbeid med "
                "kjeden. Nettbokhandler (Adlibris, Bokkilden) er medlemmer, men vektes som én butikk hver; "
                "dagligvare, bokklubber, direktesalg og privat import er ikke med.",
                "Konsern på bokhandelleddet: Norli eies 51 % av Aschehoug og 49 % av NorgesGruppen med felles kontroll "
                "(KT 2024/0375); konsern er satt til Aschehoug. Ark eies av Gyldendal ASA (KT 2021/0103, status 2021, "
                "antatt uendret).",
                "Konkurranseform ukjent på alle ledd: fastpris på nye bøker (bokloven) gjør pris til en svak "
                "konkurranseparameter.",
                "Målegrunnlagene er ulike på leddene (forlagsomsetning, anslått distribusjonsandel, antall butikker), "
                "så koblingene er en tilnærming.",
            ],
        }
        kjeder.append(kjede)
        print(f"  bok {aar}: forlag {len(forlag)} (dekning {kjede['ledd'][0]['dekningsgrad']:.3f}), "
              f"distribusjon {len(dist)}, bokhandel {len(butikk)}", flush=True)

    katalog = {
        "id": ID,
        "navn": NAVN,
        "beskrivelse": "Det norske bokmarkedet 2023–2025: forlagskonsern fra Forleggerforeningens statistikk, "
                       "distribusjonssentralene og bokhandelkjedene Norli, Ark og Akademika.",
        "hendelser": [
            {"aar": 2021, "tekst": "Gyldendal kjøper Aschehougs halvdel av Forlagssentralen og får enekontroll.",
             "kilde": kilde("Konkurransetilsynet, sak 2021/0103", KT_FS, "2021-02")},
            {"aar": 2024, "tekst": "Norli kjøper Platekompaniet.",
             "kilde": kilde("Konkurransetilsynet, sak 2024/0375", KT_NORLI, "2024-07")},
            {"aar": 2026, "tekst": "Amediastiftelsen kjøper Aschehoug med eierandelene i Forlaget Oktober og Norli "
                                   "(kunngjort 3. september 2026; overtakelse ventet rundt årsskiftet 2026/2027).",
             "kilde": kilde("NTB Kommunikasjon, «Amediastiftelsen kjøper Aschehoug»", AMEDIA, "2026-09-03")},
        ],
    }
    return katalog, kjeder
