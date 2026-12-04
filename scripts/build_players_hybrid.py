import csv
import json
import re
import unicodedata
from pathlib import Path

WIKIDATA_PATH = Path("data_raw/wikidata_players.json")
CLUBS_CSV = Path("data_raw/clubs.csv")
PLAYERS_CSV = Path("data_raw/players.csv")
APPEARANCES_CSV = Path("data_raw/appearances.csv")
OLD_PLAYERS_JS = Path("src/data/players.js")
PREVIEW_OUT = Path("src/data/players_preview.js")

WIKIDATA_CLUB_ALIAS = {
    "tottenham_hotspur": "tottenham",
    "olympique_de_marseille": "marseille",
    "olympique_lyonnais": "lyon",
}

# Kaggle clubs.csv -> bizim 28 kulüp ID'miz (club_code / isim eşleşmesi)
KAGGLE_CLUB_PATTERNS = {
    "galatasaray": ["galatasaray"],
    "fenerbahce": ["fenerbahce"],
    "besiktas": ["besiktas"],
    "trabzonspor": ["trabzonspor"],
    "real_madrid": ["real-madrid"],
    "barcelona": ["fc-barcelona"],
    "atletico_madrid": ["atletico-madrid"],
    "manchester_city": ["manchester-city"],
    "manchester_united": ["manchester-united"],
    "liverpool": ["fc-liverpool", "liverpool-fc"],
    "arsenal": ["fc-arsenal", "arsenal-fc"],
    "chelsea": ["fc-chelsea", "chelsea-fc"],
    "tottenham": ["tottenham-hotspur"],
    "aston_villa": ["aston-villa"],
    "bayern_munich": ["fc-bayern-munchen", "bayern-munich"],
    "borussia_dortmund": ["borussia-dortmund"],
    "juventus": ["juventus-turin", "juventus-fc"],
    "ac_milan": ["ac-mailand", "ac-milan"],
    "inter": ["inter-mailand", "inter-milan", "fc-internazionale"],
    "roma": ["as-rom", "as-roma"],
    "napoli": ["ssc-neapel", "ssc-napoli"],
    "psg": ["fc-paris-saint-germain", "paris-saint-germain"],
    "marseille": ["olympique-marseille"],
    "lyon": ["olympique-lyon"],
    "lille": ["losc-lille"],
    "benfica": ["benfica-lissabon", "sl-benfica"],
    "porto": ["fc-porto"],
    "sporting_cp": ["sporting-lissabon", "sporting-cp"],
}

KAGGLE_NATION_MAP = {
    "argentina": "argentina",
    "brazil": "brazil",
    "france": "france",
    "turkey": "turkiye",
    "türkiye": "turkiye",
}

# 11 Menajerin kulüp dönemleri: (kulüp_id, başlangıç_yılı, bitiş_yılı)
MANAGER_CLUB_TENURES = {
    "arsene_wenger": [("arsenal", 1996, 2018)],
    "carlo_ancelotti": [
        ("juventus", 1999, 2001),
        ("ac_milan", 2001, 2009),
        ("chelsea", 2009, 2011),
        ("psg", 2011, 2013),
        ("real_madrid", 2013, 2015),
        ("bayern_munich", 2016, 2017),
        ("napoli", 2018, 2019),
        ("real_madrid", 2021, 2025),
    ],
    "diego_simeone": [("atletico_madrid", 2011, 2026)],
    "fatih_terim": [
        ("galatasaray", 1996, 2000),
        ("ac_milan", 2001, 2001),
        ("galatasaray", 2002, 2004),
        ("galatasaray", 2011, 2013),
        ("galatasaray", 2017, 2022),
    ],
    "jose_mourinho": [
        ("benfica", 2000, 2000),
        ("porto", 2002, 2004),
        ("chelsea", 2004, 2007),
        ("inter", 2008, 2010),
        ("real_madrid", 2010, 2013),
        ("chelsea", 2013, 2015),
        ("manchester_united", 2016, 2018),
        ("tottenham", 2019, 2021),
        ("roma", 2021, 2024),
        ("fenerbahce", 2024, 2025),
    ],
    "jurgen_klopp": [
        ("borussia_dortmund", 2008, 2015),
        ("liverpool", 2015, 2024),
    ],
    "okan_buruk": [("galatasaray", 2022, 2026)],
    "pep_guardiola": [
        ("barcelona", 2008, 2012),
        ("bayern_munich", 2013, 2016),
        ("manchester_city", 2016, 2026),
    ],
    "senol_gunes": [
        ("trabzonspor", 1993, 1997),
        ("trabzonspor", 2004, 2005),
        ("trabzonspor", 2009, 2013),
        ("besiktas", 2015, 2019),
        ("besiktas", 2022, 2023),
        ("trabzonspor", 2024, 2025),
    ],
    "sergen_yalcin": [("besiktas", 2020, 2021)],
    "zinedine_zidane": [
        ("real_madrid", 2016, 2018),
        ("real_madrid", 2019, 2021),
    ],
}

# Milli takım dönemleri (güncel + geçmiş)
MANAGER_NATION_TENURES = {
    "fatih_terim": [("turkiye", 1993, 1996), ("turkiye", 2005, 2009), ("turkiye", 2013, 2017)],
    "senol_gunes": [("turkiye", 2000, 2004), ("turkiye", 2019, 2020)],
    "sergen_yalcin": [("turkiye", 2025, 2026)],
    "carlo_ancelotti": [("brazil", 2025, 2026)],
    "zinedine_zidane": [("france", 2026, 2026)],
}


def norm_key(name: str) -> str:
    name = name.replace("ı", "i").replace("İ", "i")
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    s = re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
    return s



def slugify(name: str) -> str:
    return norm_key(name).replace(" ", "_")


def overlaps(s1, e1, s2, e2):
    if s1 is None and e1 is None:
        return False
    a1 = s1 if s1 is not None else e1
    b1 = e1 if e1 is not None else 2026
    return max(a1, s2) <= min(b1, e2)


def load_kaggle_club_map():
    club_id_map = {}
    with CLUBS_CSV.open("r", encoding="utf-8", errors="replace") as f:
        for row in csv.DictReader(f):
            cid = row.get("club_id", "")
            code = (row.get("club_code") or "").lower()
            name = norm_key(row.get("name") or "").replace(" ", "-")
            for target_id, patterns in KAGGLE_CLUB_PATTERNS.items():
                if any(p == code or p in code or p == name for p in patterns):
                    club_id_map[cid] = target_id
                    break
    return club_id_map


def main():
    players = {}

    # 1. Wikidata'yı yükle
    print("1/4 Wikidata yükleniyor...")
    wd_data = json.loads(WIKIDATA_PATH.read_text(encoding="utf-8"))
    for p in wd_data:
        name = p["name"].strip()
        key = norm_key(name)
        if not key:
            continue
        rec = players.setdefault(key, {"name": name, "nations": set(), "stints": []})
        for n in p.get("nations", []):
            rec["nations"].add(n)
        for st in p.get("stints", []):
            club = WIKIDATA_CLUB_ALIAS.get(st["club"], st["club"])
            rec["stints"].append((club, st.get("start"), st.get("end")))

    # 2. Kaggle kulüp haritası ve oyuncu meta verileri
    print("2/4 Kaggle kulüp ve oyuncu verileri okunuyor...")
    k_clubs = load_kaggle_club_map()
    print(f"    Eşleşen Kaggle kulüp sayısı: {len(set(k_clubs.values()))}/28")

    k_players = {}
    with PLAYERS_CSV.open("r", encoding="utf-8", errors="replace") as f:
        for row in csv.DictReader(f):
            pid = row.get("player_id")
            name = (row.get("name") or "").strip()
            cit = (row.get("country_of_citizenship") or "").strip().lower()
            if pid and name:
                k_players[pid] = (name, KAGGLE_NATION_MAP.get(cit), bool(cit))


    # 3. Kaggle appearances.csv (2012-2026 gerçek maç yılları)
    print("3/4 Kaggle appearances.csv taranıyor (5-10 sn sürebilir)...")
    k_stints = {}  # (pid, club_id) -> [min_year, max_year]
    with APPEARANCES_CSV.open("r", encoding="utf-8", errors="replace") as f:
        for row in csv.DictReader(f):
            cid = row.get("player_club_id")
            if cid not in k_clubs:
                continue
            pid = row.get("player_id")
            date_str = row.get("date") or ""
            if len(date_str) < 4 or not date_str[:4].isdigit():
                continue
            yr = int(date_str[:4])
            pair = (pid, k_clubs[cid])
            if pair not in k_stints:
                k_stints[pair] = [yr, yr]
            else:
                if yr < k_stints[pair][0]:
                    k_stints[pair][0] = yr
                if yr > k_stints[pair][1]:
                    k_stints[pair][1] = yr

    # Kaggle verisini birleştir (uyrukta Kaggle öncelikli — Clichy gibi hataları önler)
        DISPLAY_ALIAS = {
        "alexsandro de souza": "Alex de Souza",
    }

    # Kaggle verisini birleştir
    for (pid, club_id), (y_min, y_max) in k_stints.items():
        if pid not in k_players:
            continue
        name, nation, has_cit = k_players[pid]
        key = norm_key(name)
        if not key:
            continue

        # Tek kelimelik isimlerde (Alex, Fred vb.) farklı kişileri karıştırmamak için
        # sadece ortak kulüp varsa birleştir, yoksa Kaggle ID'siyle ayır
        if " " not in key:
            matched_key = None
            for existing_k, existing_rec in players.items():
                if existing_k == key or existing_k.startswith(key + "_k_"):
                    if any(c == club_id for c, _, _ in existing_rec["stints"]):
                        matched_key = existing_k
                        break
            target_key = matched_key if matched_key else f"{key}_k_{pid}"
        else:
            if key in players:
                target_key = key
            else:
                k_tokens = set(key.split())
                matched_key = None
                for existing_k, existing_rec in players.items():
                    if any(c == club_id for c, _, _ in existing_rec["stints"]):
                        e_tokens = set(existing_k.split())
                        if k_tokens == e_tokens or (len(k_tokens) >= 2 and (k_tokens < e_tokens or e_tokens < k_tokens)):
                            matched_key = existing_k
                            break
                target_key = matched_key if matched_key else key


        rec = players.setdefault(target_key, {"name": name, "nations": set(), "stints": []})
        rec["name"] = DISPLAY_ALIAS.get(key, name)
        if has_cit:
            rec["nations"] = {nation} if nation else set()
        rec["stints"].append((club_id, y_min, y_max))

    # Wikidata'dan gelen uzun isimleri de düzelt (Alexsandro de Souza -> Alex de Souza)
    for k, rec in players.items():
        nk = norm_key(rec["name"])
        if nk in DISPLAY_ALIAS:
            rec["name"] = DISPLAY_ALIAS[nk]


    # 4. Kriterleri ve Menajer Matrisini üret
    print("4/4 Menajer matrisi uygulanıyor...")
    final_list = []
    seen_ids = set()

    for key, rec in players.items():
        clubs = {c for c, _, _ in rec["stints"]}
        if not clubs:
            continue

        criteria = set(clubs) | set(rec["nations"])

        # Kulüp bazlı menajer kesişimi
        for mgr, tenures in MANAGER_CLUB_TENURES.items():
            for m_club, m_start, m_end in tenures:
                if any(c == m_club and overlaps(s, e, m_start, m_end) for c, s, e in rec["stints"]):
                    criteria.add(mgr)
                    break

        # Milli takım bazlı menajer kesişimi (oyuncu o yıllarda aktifse)
        for mgr, n_tenures in MANAGER_NATION_TENURES.items():
            for m_nation, m_start, m_end in n_tenures:
                if m_nation in rec["nations"]:
                    if any(overlaps(s, e, m_start, m_end) for _, s, e in rec["stints"]):
                        criteria.add(mgr)
                        break

        pid_slug = slugify(rec["name"])
        if pid_slug in seen_ids:
            continue
        seen_ids.add(pid_slug)

        final_list.append({
            "id": pid_slug,
            "name": rec["name"],
            "criteria": sorted(criteria),
        })

    final_list.sort(key=lambda x: x["name"])
    js_content = "const PLAYERS = " + json.dumps(final_list, ensure_ascii=False, indent=2) + ";\n\nexport { PLAYERS };\n"
    PREVIEW_OUT.write_text(js_content, encoding="utf-8")

    # Özet ve kritik isim kontrolü
    print(f"\nÖnizleme üretildi: {PREVIEW_OUT} | Toplam oyuncu: {len(final_list)}")
    by_key = {norm_key(p["name"]): p["criteria"] for p in final_list}
    spot_checks = [
        "Arda Güler", "Mesut Özil", "İlkay Gündoğan", "Gaël Clichy",
        "Sol Campbell", "Dennis Bergkamp", "Gheorghe Hagi", "Samuel Eto'o",
        "Kylian Mbappé", "Vinícius Júnior"
    ]
    print("\n--- Kritik Oyuncu Kontrolü ---")
    for name in spot_checks:
        tags = by_key.get(norm_key(name))
        print(f"{name}: {tags if tags else 'BULUNAMADI'}")


if __name__ == "__main__":
    main()
