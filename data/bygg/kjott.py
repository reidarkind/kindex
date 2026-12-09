"""Kjøttkjeden 2025: bonde → slakteri → foredling → dagligvarekjede (issue #24).

Rødt kjøtt og gris (storfe, småfe, gris). Tallene leses fra data/andelsanslag.csv. Bondeleddet har
ingen andeler (atomistisk); slakteri og foredling har delvis dekning. Bindingene mellom søylene og
kjedene er tatt fra Ruralis (2025), Menon (2022) og Konkurransetilsynet (V2014-13).
"""

from __future__ import annotations

from felles import dekning, kilde, les_andelsanslag, rad_kilde, rund, tall

ID = "kjott"
AAR = 2025

RURALIS = "https://ruralis.no/wp-content/uploads/2025/07/arbeidsnotat-1-kjottsektor-i-endring-1.pdf"
MENON = "https://menon.no/uploads/images/2022-67-EMV-og-aktorene-i-dagligvareverdikjeden-2.pdf"
V2014_13 = "https://konkurransetilsynet.no/wp-content/uploads/2018/08/2014-0073-204-offentlig-versjon-av-v2014-13.pdf"
ANIMALIA = ("https://animalia.no/assets/craft-cloud-uploads/documents/Kjottets-tilstand/"
            "kjottets-tilstand-26-v2.pdf")

ARTER = {"storfe": ("slakting storfe (antall dyr)", "slakt totalt storfe"),
         "gris": ("slakting gris (antall dyr)", "slakt totalt gris"),
         "sau": ("slakting sau/lam (antall dyr)", "slakt totalt sau og lam")}


def finn(rader: list[dict], marked: str, aktoer: str, aar: str | None = None) -> dict:
    for r in rader:
        if r["marked"] == marked and r["aktoer"] == aktoer and (aar is None or r["aar"] == aar):
            return r
    raise KeyError(f"{marked} / {aktoer} mangler i andelsanslag.csv")


def vektet_slakteandel(rader: list[dict], aktoer: str) -> tuple[float, str]:
    """Anslår volumandel fra andel av antall dyr per dyreslag × slaktevolum per dyreslag."""
    total = tall(finn(rader, "slakt totalt storfe+småfe+gris", "alle")["verdi"])
    tonn, deler = 0.0, []
    for art, (m_andel, m_volum) in ARTER.items():
        s = tall(finn(rader, m_andel, aktoer)["verdi"]) / 100
        v = tall(finn(rader, m_volum, "alle")["verdi"])
        tonn += s * v
        deler.append(f"{art} {s:.1%} × {v:,.0f} t".replace(",", " "))
    return tonn / total, "; ".join(deler)


def bygg() -> tuple[dict, list[dict]]:
    rader = [r for r in les_andelsanslag() if r["kjede"] == "kjott"]
    dv = [r for r in les_andelsanslag() if r["kjede"] == "dagligvare" and r["aar"] == str(AAR)
          and r["enhet"] == "% omsetning" and "innhentede omsetningstall" in r["opprinnelig_kilde"]]

    # ---------------- slakteri
    nortura_sl = finn(rader, "slakting storfe+småfe+gris+hest", "Nortura", "2025")
    fat, fat_txt = vektet_slakteandel(rader, "Fatland")
    fur, fur_txt = vektet_slakteandel(rader, "Furuseth")
    animalia_k = lambda txt: kilde("Kjøttets tilstand 2026, tabell 5.4.1 og 5.1.1 (Animalia)", ANIMALIA, AAR,
                                   "Anslag: andel av antall dyr per dyreslag vektet med nasjonalt slaktevolum "
                                   f"(antar lik slaktevekt per dyr på tvers av slakterier): {txt}.")
    slakteri = [
        {"id": "nortura", "navn": "Nortura", "andel": rund(tall(nortura_sl["verdi"]) / 100), "konsern": "Nortura",
         "kilde": rad_kilde(nortura_sl)},
        {"id": "fatland", "navn": "Fatland", "andel": rund(fat), "konsern": "Fatland", "kilde": animalia_k(fat_txt)},
        {"id": "furuseth", "navn": "Furuseth", "andel": rund(fur), "konsern": "Furuseth",
         "kilde": animalia_k(fur_txt)},
    ]
    n_nortura = finn(rader, "antall slakterier (storfe/småfe/gris)", "Nortura")
    n_klf = finn(rader, "antall slakterier (storfe/småfe/gris)", "KLF-slakterier")
    tak_sl = 1 + int(tall(n_klf["verdi"]))

    # ---------------- foredling
    nortura_fo = finn(rader, "foredling", "Nortura")
    nf_oms = finn(rader, "omsetning foredling", "Nordfjord Kjøtt")
    ind_oms = finn(rader, "omsetning kjøttindustri (SN 10.1)", "alle")
    n_foretak = finn(rader, "antall foretak kjøttindustri (SN 10.1)", "alle")
    integrert_k = lambda navn, andel_txt: kilde(
        f"Anslag fra slakteandelen ({andel_txt})", V2014_13, AAR,
        f"Anslag: {navn} antas å foredle sitt eget slakt og ikke mer, slik at foredlingsandelen settes lik "
        "slakteandelen. Begrunnelse: Furuseth beskrives som vertikalt integrert i slakting, nedskjæring og "
        "konsumentpakking (V2014-13, avsn. 170); Fatland driver tilsvarende. Ingen kilde oppgir andeler.")
    foredling = [
        {"id": "nortura", "navn": "Nortura (Gilde, Prior, Norfersk)", "andel": rund(tall(nortura_fo["verdi"]) / 100),
         "konsern": "Nortura", "kilde": rad_kilde(nortura_fo)},
        {"id": "fatland", "navn": "Fatland", "andel": rund(fat), "konsern": "Fatland",
         "kilde": integrert_k("Fatland", f"{fat:.1%}")},
        {"id": "furuseth", "navn": "Furuseth", "andel": rund(fur), "konsern": "Furuseth",
         "kilde": integrert_k("Furuseth", f"{fur:.1%}")},
        {"id": "nordfjord", "navn": "Nordfjord Kjøtt",
         "andel": rund(tall(nf_oms["verdi"]) / tall(ind_oms["verdi"])),
         "kilde": kilde("Nordfjord Kjøtts omsetning delt på omsetningen i kjøttindustrien (SN 10.1), 2024",
                        nf_oms["url"], 2024,
                        f"Anslag: {tall(nf_oms['verdi']):.0f} mill. kr / {tall(ind_oms['verdi']):.0f} mill. kr "
                        "(SSB tabell 12910). Omsetningsandel, ikke volum, og nevneren inkluderer slakting og fjørfe.")},
    ]
    foredling.sort(key=lambda a: -a["andel"])

    # ---------------- dagligvarekjede
    kjede_id = {"NorgesGruppen": "ng", "Coop Norge": "coop", "Rema 1000 (Reitan)": "rema", "Bunnpris": "bunnpris"}
    kjeder = sorted(({"id": kjede_id[r["aktoer"]], "navn": r["aktoer"], "andel": rund(tall(r["verdi"]) / 100),
                      "kilde": rad_kilde(r, "kjedeandel av all dagligvare, brukt som andel av kjøttsalget")}
                     for r in dv if r["aktoer"] in kjede_id), key=lambda a: -a["andel"])

    # ---------------- tilgang
    def eierbinding(a: str) -> dict:
        return {"fra": a, "til": a, "verdi": 1, "type": "eierbinding",
                "kilde": kilde("Samme konsern slakter og foredler (søylestruktur)", RURALIS, 2025,
                               "Nortura skar selv om lag 70 % av eget slakt i 2019 (Ruralis, figur 5); lenken er "
                               "markert, ikke stengt mot andre.")}

    tilgang_sl_fo = [eierbinding(a) for a in ("nortura", "fatland", "furuseth")]
    nordfjord_k = kilde("Menon 67/2022, s. 13", MENON, 2022,
                        "«Nordfjord produserer kjøttprodukter eksklusivt for Rema 1000» og «leverer i dag sine "
                        "produkter kun til REMA 1000». Eksklusiv leveringsavtale; Rema eier ikke Nordfjord.")
    tilgang_fo_kj = [{"fra": "nordfjord", "til": k["id"], "verdi": 0, "type": "eksklusiv_kjoperkrav",
                      "kilde": nordfjord_k} for k in kjeder if k["id"] != "rema"]
    tilgang_fo_kj += [
        {"fra": "nordfjord", "til": "rema", "verdi": 1, "type": "eksklusiv_kjoperkrav", "kilde": nordfjord_k},
        {"fra": "fatland", "til": "coop", "verdi": 1, "type": "annet", "kilde": kilde(
            "Ruralis arbeidsnotat 1 (2025), s. 6; Menon 67/2022, s. 13", RURALIS, 2025,
            "«Nordfjordkjøtt og Fatland er i noe ulik grad knyttet til hver sin dagligvarekjede, hhv. Rema og "
            "Coop». Fatland lager også egne merkevarer for NorgesGruppen (Menon), så lenkene er ikke stengt.")},
        {"fra": "nortura", "til": "ng", "verdi": 1, "type": "annet", "kilde": kilde(
            "Menon 67/2022, s. 13–14; Ruralis arbeidsnotat 1 (2025), s. 6", MENON, 2022,
            "Nortura leverer ferskt kjøtt eksklusivt for NorgesGruppen gjennom Norfersk, men «betjener alle "
            "kjeder på like vilkår» (Ruralis). Markert, ikke stengt.")},
    ]

    hus = finn(rader, "antall husdyrbruk", "alle")
    kjede = {
        "id": ID,
        "navn": "Kjøtt: bonde → slakteri → foredling → dagligvarekjede",
        "beskrivelse": "Rødt kjøtt og gris i Norge: søylene Nortura, Fatland, Furuseth og Nordfjord Kjøtt og "
                       "bindingene deres til dagligvarekjedene.",
        "aar": AAR,
        "ledd": [
            {"id": "bonde", "navn": "Bonde", "marked": "Husdyrprodusenter (storfe, småfe, gris), Norge",
             "aktorer": [], "malegrunnlag": "volum", "dekningsgrad": 0.0, "restantakelse": "atomistisk",
             "antallTak": int(tall(hus["verdi"])), "konkurranseform": "ukjent", "kilde": rad_kilde(hus)},
            {"id": "slakteri", "navn": "Slakteri",
             "marked": "Slakting av storfe, småfe og gris, Norge (avregnet volum)",
             "aktorer": slakteri, "malegrunnlag": "volum", "dekningsgrad": dekning(slakteri),
             "restantakelse": "atomistisk", "antallTak": tak_sl, "konkurranseform": "ukjent",
             "kilde": kilde("Kjøttets tilstand 2026 (Animalia)", ANIMALIA, AAR,
                            f"Antall slakterier: Nortura {n_nortura['verdi']}, KLF {n_klf['verdi']} (lest av figur, "
                            f"ca.); antallTak = 1 + {n_klf['verdi']}.")},
            {"id": "foredling", "navn": "Foredling", "marked": "Nedskjæring og foredling av rødt kjøtt og gris, Norge",
             "aktorer": foredling, "malegrunnlag": "annet", "dekningsgrad": dekning(foredling),
             "restantakelse": "atomistisk", "antallTak": int(tall(n_foretak["verdi"])), "konkurranseform": "ukjent",
             "kilde": kilde("Ruralis 2025; anslag fra slakteandeler; SSB tabell 12910", RURALIS, AAR,
                            "Blandet målegrunnlag: Nortura volum (ca.), Fatland og Furuseth anslått fra slakt, "
                            "Nordfjord omsetning.")},
            {"id": "kjede", "navn": "Dagligvarekjede", "marked": "Dagligvarehandel i butikk, Norge",
             "aktorer": kjeder, "malegrunnlag": "omsetning", "dekningsgrad": dekning(kjeder),
             "restantakelse": "atomistisk", "konkurranseform": "logit",
             "parameter": {"type": "epsilon", "min": 2, "max": 4, "sentral": 2.5},
             "utenforandel": {"min": 0.02, "max": 0.30, "sentral": 0.10},
             "kilde": kilde("Konkurransetilsynet, Dagligvarerapport 2025, figur 10", dv[0]["url"] if dv else None,
                            AAR)},
        ],
        "leddpar": [
            {"t": 0, "tilgang": []},
            {"t": 1, "tilgang": tilgang_sl_fo},
            {"t": 2, "tilgang": tilgang_fo_kj},
        ],
        "kilder": [
            kilde("Ruralis arbeidsnotat 1: Kjøttsektor i endring (Pettersen og Mittenzwei 2025)", RURALIS, 2025),
            kilde("Animalia, Kjøttets tilstand 2026", ANIMALIA, 2026),
            kilde("Menon 67/2022: EMV og aktørene i dagligvareverdikjeden", MENON, 2022),
            kilde("Konkurransetilsynet, vedtak V2014-13 Nortura/Prima", V2014_13, 2014),
        ],
        "antakelser": [
            "Avgrensning: rødt kjøtt og gris (storfe, småfe, gris). Kylling og egg er holdt utenfor; der eier Rema "
            "Norsk Kylling (22 % av kyllingslaktet i 2025), som ville vært en eierbinding i en egen kyllingkjede.",
            "Året er 2025, men flere tall er fra andre år: Nortura i foredling (ca. 45 %, Ruralis, om lag 2024), "
            "antall husdyrbruk (2024), Nordfjord Kjøtts omsetning og kjøttindustriens omsetning (2024).",
            "Bondeleddet har ingen observerte andeler: vel 26 000 husdyrbruk (2024) som atomistisk rest. Bøndenes "
            "medlemskap i Nortura (samvirke, mottaksplikt) er ikke modellert som binding.",
            "Slakteri: Nortura 61,4 % av avregnet volum (Animalia/Ldir). Fatland og Furuseth er anslått fra andel "
            "av antall dyr per dyreslag vektet med nasjonalt slaktevolum. Resten (Prima Slakt, Midt-Norge Slakteri, "
            "Kvål, Horns m.fl.) er uobservert. Prima Slakt eies av Nortura etter V2014-13, men leieslakter og står "
            "som egen enhet hos Animalia; det er uklart om volumet er med i Norturas 61,4 %.",
            "Foredling: blandet målegrunnlag (satt til 'annet'). Fatland og Furuseth er antatt å foredle eget slakt "
            "(foredlingsandel = slakteandel); Nordfjord Kjøtt er omsetningsandel av hele kjøttindustrien. "
            "Grilstad, Grøstadgris (eid av NorgesGruppen) og andre mangler andeler og ligger i resten.",
            "Kjedeleddet bruker kjedenes andel av all dagligvare (Konkurransetilsynet 2025) som andel av kjøttsalget.",
            "Bindinger: Nordfjord Kjøtt leverer bare til Rema 1000 (eksklusiv avtale, Menon 2022) – lenkene til "
            "andre kjeder er stengt. Oppgaveteksten antok at Rema eier Nordfjordkjøtt; kildene sier eksklusiv avtale "
            "uten eierskap. Fatland–Coop og Nortura–NorgesGruppen (Norfersk) er markert, men åpne, fordi Fatland "
            "også leverer til NorgesGruppen og Nortura betjener alle kjeder. Ruralis anslår at kanskje bare 10 % av "
            "skåret vare handles på tvers av søylene; det er ikke regnet om til hemmede lenker.",
            "Slakteri → foredling: samme konsern på begge ledd er markert som eierbinding (åpen). Nortura har "
            "forsyningsplikt som markedsregulator og selger helt slakt til andre, så lenkene ut av Nortura er åpne.",
            "Konkurranseform: bonde, slakteri og foredling er satt til ukjent (målpriser i jordbruksavtalen og "
            "Norturas rolle som markedsregulator gjør standardmodellene lite treffende). Kjedeleddet logit med "
            "ε 2–4 og S₀ 2–30 % som i Coop/ICA-casen. Feltet parameter inneholder ε, ikke α.",
            "Import er ikke med som aktør: importandeler per ledd er ikke hentet (SSB utenrikshandel kan gi dem).",
        ],
    }
    print(f"  kjøtt {AAR}: slakteri {len(slakteri)} ({dekning(slakteri):.2f}), foredling {len(foredling)} "
          f"({dekning(foredling):.2f}), kjede {len(kjeder)}", flush=True)
    katalog = {
        "id": ID,
        "navn": "Kjøtt: bonde → slakteri → foredling → dagligvarekjede",
        "beskrivelse": "Søylestrukturen i norsk kjøtt (2025): Nortura, Fatland, Furuseth og Nordfjord Kjøtt med "
                       "bindinger til dagligvarekjedene. Andelene er delvis anslått; se antakelsene.",
        "hendelser": [
            {"aar": 2014, "tekst": "Nortura kjøper Prima Slakt; godkjent på vilkår (V2014-13).",
             "kilde": kilde("Konkurransetilsynet, vedtak V2014-13", V2014_13, "2014-10-22")},
        ],
    }
    return katalog, [kjede]
