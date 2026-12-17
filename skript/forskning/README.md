# Regneskript for litteraturnotatene

Skriptene regner tallene i `docs/forskning/`. De er uavhengige av regnemotoren i appen.

| Skript | Notat |
| --- | --- |
| `gans_k.py`, `em.py` | `overlapp_gans2007.md` (eksemplene og Exxon–Mobil-tabellen) |
| `ms.py` | `overlapp_moresi_salop.md` |
| `dkm.py` | `overlapp_dhyne_kikkawa_magerman.md` |
| `beregn.py`, `ff.py`, `hirata.py` | `overlapp_ulanowicz_jost.md` |
| `grossisttilgang.ts` | `grossisttilgang_uavhengige.md` (bruker regnemotoren; kjøring står øverst i skriptet) |
| `sluttsedler_*.py` | `sluttsedler_datagrunnlag.md` (leser `data/raw/fiskeridir/`; kjør `sluttsedler_uttrekk.py` først, med `--with pandas --with numpy --with statsmodels --with pyarrow`) |

Kjør med `uv run --with numpy python -I skript/forskning/<skript>.py`.
