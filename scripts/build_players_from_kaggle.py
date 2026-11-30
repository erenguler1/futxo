#!/usr/bin/env python3
"""Merge verified Transfermarkt appearances into the game's supported player data."""

from __future__ import annotations

import csv
import json
import re
import subprocess
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data_raw"
BOARD_CONFIG = ROOT / "src" / "data" / "boardConfig.js"
PLAYERS_JS = ROOT / "src" / "data" / "players.js"
START_DATE = "2012-01-01"
END_DATE = "2026-12-31"

# Transfermarkt's club table uses formal names that differ from the game's
# Turkish display labels. Aliases are only used to resolve those IDs; tags in
# the generated app data always use the canonical IDs from boardConfig.js.
CLUB_ALIASES = {
    "galatasaray": ["Galatasaray", "Galatasaray A.Ş.", "Galatasaray Spor Kulübü", "Galatasaray SK"],
    "besiktas": ["Beşiktaş", "Beşiktaş JK", "Beşiktaş Jimnastik Kulübü"],
    "fenerbahce": ["Fenerbahçe", "Fenerbahçe SK", "Fenerbahçe Spor Kulübü"],
    "real_madrid": ["Real Madrid", "Real Madrid CF"],
    "barcelona": ["Barcelona", "FC Barcelona"],
    "bayern_munich": ["Bayern München", "Bayern Munich", "FC Bayern München"],
    "ac_milan": ["AC Milan", "Milan"],
    "inter": ["Inter", "Inter Milan", "FC Internazionale Milano", "Internazionale"],
    "juventus": ["Juventus", "Juventus FC"],
    "chelsea": ["Chelsea", "Chelsea FC"],
    "psg": ["PSG", "Paris Saint-Germain", "Paris Saint Germain"],
    "manchester_united": ["Manchester United", "Manchester United FC", "Man Utd"],
    "manchester_city": ["Manchester City", "Manchester City FC", "Man City"],
    "tottenham": ["Tottenham Hotspur", "Tottenham Hotspur FC", "Tottenham"],
    "liverpool": ["Liverpool FC", "Liverpool"],
    "arsenal": ["Arsenal FC", "Arsenal"],
    "napoli": ["SSC Napoli", "Napoli"],
    "roma": ["Associazione Sportiva Roma", "AS Roma", "Roma"],
    "trabzonspor": ["Trabzonspor", "Trabzonspor A.Ş."],
    "borussia_dortmund": ["Borussia Dortmund", "Borussia Dortmund GmbH & Co. KGaA"],
    "lyon": ["Olympique Lyon", "Olympique Lyonnais"],
    "marseille": ["Olympique Marseille", "Olympique de Marseille"],
    "lille": ["LOSC Lille", "Lille OSC", "Lille"],
    "atletico_madrid": ["Atlético de Madrid", "Atlético Madrid", "Atletico Madrid"],
    "aston_villa": ["Aston Villa", "Aston Villa FC"],
    "porto": ["FC Porto", "Porto"],
    "benfica": ["SL Benfica", "Benfica"],
    "sporting_cp": ["Sporting CP", "Sporting Clube de Portugal", "Sporting Lisbon"],
}

ADDED_CLUB_IDS = [
    "manchester_united", "manchester_city", "tottenham", "liverpool", "arsenal",
    "napoli", "roma", "trabzonspor", "borussia_dortmund", "lyon", "marseille",
    "lille", "atletico_madrid", "aston_villa", "porto", "benfica", "sporting_cp",
]

NATION_ALIASES = {
    "turkiye": ["Turkey", "Türkiye"],
    "brazil": ["Brazil"],
    "france": ["France"],
    "argentina": ["Argentina"],
}

WEAK_PAIRS = [
    ("real_madrid", "barcelona"),
    ("bayern_munich", "inter"),
    ("galatasaray", "bayern_munich"),
    ("ac_milan", "inter"),
    ("galatasaray", "ac_milan"),
    ("besiktas", "psg"),
    ("fenerbahce", "ac_milan"),
]

# The Transfermarkt club-match data does not establish national-team call-ups.
# Keep these hand-maintained lists limited to currently active senior pools;
# the ETL applies each pair only to the named players below, never by nation.
NATIONAL_TEAM_OVERRIDES = {
    "sergen_yalcin": {
        "turkiye": [
            # Latest TFF senior squad plus other active players in the pool.
            "Arda Güler", "Kenan Yıldız", "Hakan Çalhanoğlu", "Ferdi Kadıoğlu",
            "Kerem Aktürkoğlu", "Barış Alper Yılmaz", "Orkun Kökçü", "İsmail Yüksek",
            "Merih Demiral", "Abdülkerim Bardakcı", "Mert Günok", "Uğurcan Çakır",
            "Altay Bayındır", "İrfan Can Kahveci", "Yunus Akgün", "Semih Kılıçsoy",
            "Kaan Ayhan", "Zeki Çelik", "Mert Müldür", "Salih Özcan",
            "Okay Yokuşlu", "Oğuz Aydın", "Can Uzun", "Berke Özer",
            "Ersin Destanoğlu", "Serhat Öztaşdelen", "Ahmetcan Kaplan", "Emirhan Topçu",
            "Eren Elmalı", "Mustafa Eskihellaç", "Ozan Kabak", "Aral Şimşir",
            "Deniz Gül", "Enes Ünal", "İlhan Fakılı",
        ],
    },
    "zinedine_zidane": {
        "france": [
            # Current active pool, including the latest FFF senior call-ups.
            "Kylian Mbappé", "Ousmane Dembélé", "Eduardo Camavinga",
            "Aurélien Tchouaméni", "William Saliba", "Ibrahima Konaté", "Jules Koundé",
            "Theo Hernández", "Mike Maignan", "Bradley Barcola", "Michael Olise",
            "Marcus Thuram", "Randal Kolo Muani", "Warren Zaïre-Emery", "Adrien Rabiot",
            "Dayot Upamecano", "Matteo Guendouzi", "Manu Koné", "Lucas Chevalier",
            "Désiré Doué", "Rayan Cherki", "Andy Diouf", "Jérémy Jacquet",
            "Malo Gusto", "Pierre Kalulu", "Adrien Truffert", "Leny Yoro",
            "Lucas Da Cunha", "Guillaume Restes", "Robin Risser", "Saël Kumbedi",
            "Elie Junior Kroupi", "Pablo Pagis",
        ],
    },
}

NATIONAL_OVERRIDE_PAIRS = [("sergen_yalcin", "turkiye"), ("zinedine_zidane", "france")]

# Verified pre-2012 senior career links that the 2012+ appearance source cannot
# fully represent. Criteria use canonical IDs from boardConfig.js.
LEGENDS_OVERRIDES = [
    {"name": "Dennis Bergkamp", "criteria": ["arsenal"]},
    {"name": "Robert Pires", "criteria": ["arsenal"]},
    {"name": "Sol Campbell", "criteria": ["arsenal", "tottenham"]},
    {"name": "Son Heung-min", "criteria": ["tottenham"]},
    {"name": "Gabriel Batistuta", "criteria": ["roma"]},
    {"name": "Gabi Fern\u00e1ndez", "criteria": ["atletico_madrid"]},
    {"name": "Jos\u00e9 Gim\u00e9nez", "criteria": ["atletico_madrid"]},
    {"name": "Rafael da Silva", "criteria": ["manchester_united"]},
    {"name": "G\u00f6kdeniz Karadeniz", "criteria": ["trabzonspor"]},
    {"name": "Mehmet Aurelio", "criteria": ["fenerbahce", "besiktas", "trabzonspor"]},
    {"name": "Colin Kaz\u0131m-Richards", "criteria": ["fenerbahce", "besiktas", "galatasaray"]},
    {"name": "Alpay \u00d6zalan", "criteria": ["besiktas", "fenerbahce", "aston_villa"]},
    {"name": "Francesco Toldo", "criteria": ["inter"]},
    {"name": "\u0130lhan Mans\u0131z", "criteria": ["besiktas"]},
    {"name": "Fatih Akyel", "criteria": ["fenerbahce", "galatasaray", "besiktas", "trabzonspor"]},
    {"name": "\u00dcmit \u00d6zat", "criteria": ["fenerbahce"]},
    {"name": "Serdar \u00d6zkan", "criteria": ["besiktas", "galatasaray"]},
    {"name": "Ali Camdali", "criteria": ["trabzonspor"]},
    {"name": "F\u00e1bio Bilica", "criteria": ["fenerbahce"]},
    {"name": "Serkan Kirintili", "criteria": ["fenerbahce"]},
    {"name": "Ibrahim Akin", "criteria": ["besiktas"]},
    {"name": "Ali Turan", "criteria": ["galatasaray"]},
    {"name": "Ugur Ucar", "criteria": ["galatasaray"]},
    {"name": "Cicinho", "criteria": ["roma"]},
    {"name": "Hasan Kabze", "criteria": ["galatasaray"]},
    {"name": "Fernando Belluschi", "criteria": ["porto", "trabzonspor"]},
    {"name": "Mehmet Nas", "criteria": ["trabzonspor"]},
    {"name": "Ilhan Parlak", "criteria": ["fenerbahce"]},
    {"name": "Bobo", "criteria": ["besiktas"]},
    {"name": "Luís Figo", "criteria": ["barcelona", "real_madrid", "inter", "jose_mourinho"]},
    {"name": "Ronaldo Nazário", "criteria": ["barcelona", "real_madrid", "inter", "ac_milan", "brazil"]},
    {"name": "Samuel Eto'o", "criteria": ["real_madrid", "barcelona", "inter", "chelsea", "pep_guardiola", "jose_mourinho"]},
    {"name": "Luis Enrique", "criteria": ["real_madrid", "barcelona"]},
    {"name": "Michael Laudrup", "criteria": ["barcelona", "real_madrid", "juventus"]},
    {"name": "Gheorghe Hagi", "criteria": ["real_madrid", "barcelona", "galatasaray", "fatih_terim"]},
    {"name": "Javier Saviola", "criteria": ["barcelona", "real_madrid", "argentina"]},
    {"name": "Robert Prosinečki", "criteria": ["real_madrid", "barcelona"]},
    {"name": "Bernd Schuster", "criteria": ["barcelona", "real_madrid"]},
    {"name": "Zlatan Ibrahimović", "criteria": ["juventus", "inter", "barcelona", "ac_milan", "psg", "pep_guardiola", "jose_mourinho", "carlo_ancelotti"]},
    {"name": "Andrea Pirlo", "criteria": ["inter", "ac_milan", "juventus", "carlo_ancelotti"]},
    {"name": "Clarence Seedorf", "criteria": ["real_madrid", "inter", "ac_milan", "carlo_ancelotti"]},
    {"name": "Roberto Baggio", "criteria": ["juventus", "ac_milan", "inter"]},
    {"name": "Edgar Davids", "criteria": ["ac_milan", "juventus", "barcelona", "inter"]},
    {"name": "Patrick Vieira", "criteria": ["ac_milan", "juventus", "inter", "arsene_wenger", "jose_mourinho", "france"]},
    {"name": "Ronaldinho", "criteria": ["psg", "barcelona", "ac_milan", "brazil"]},
    {"name": "Kaká", "criteria": ["ac_milan", "real_madrid", "carlo_ancelotti", "jose_mourinho", "brazil"]},
    {"name": "David Beckham", "criteria": ["real_madrid", "ac_milan", "psg", "carlo_ancelotti"]},
    {"name": "Thierry Henry", "criteria": ["juventus", "barcelona", "arsene_wenger", "pep_guardiola", "france"]},
    {"name": "Nicolas Anelka", "criteria": ["psg", "real_madrid", "fenerbahce", "chelsea", "juventus", "arsene_wenger", "carlo_ancelotti", "france"]},
    {"name": "Didier Drogba", "criteria": ["chelsea", "galatasaray", "jose_mourinho", "carlo_ancelotti", "fatih_terim"]},
    {"name": "Wesley Sneijder", "criteria": ["real_madrid", "inter", "galatasaray", "jose_mourinho", "fatih_terim"]},
    {"name": "Franck Ribéry", "criteria": ["galatasaray", "bayern_munich", "pep_guardiola", "carlo_ancelotti", "france"]},
    {"name": "Lúcio", "criteria": ["bayern_munich", "inter", "juventus", "jose_mourinho", "brazil"]},
    {"name": "Lothar Matthäus", "criteria": ["bayern_munich", "inter"]},
    {"name": "Hamit Altıntop", "criteria": ["bayern_munich", "real_madrid", "galatasaray", "jose_mourinho", "fatih_terim", "turkiye"]},
    {"name": "Roberto Carlos", "criteria": ["inter", "real_madrid", "fenerbahce", "brazil"]},
    {"name": "Alex de Souza", "criteria": ["fenerbahce", "brazil"]},
    {"name": "Sergen Yalçın", "criteria": ["besiktas", "fenerbahce", "galatasaray", "fatih_terim", "turkiye"]},
    {"name": "Burak Yılmaz", "criteria": ["besiktas", "fenerbahce", "galatasaray", "senol_gunes", "fatih_terim", "turkiye"]},
]


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).casefold().replace("ı", "i")
    return "".join(char for char in value if char.isalnum())


def read_criteria():
    source = BOARD_CONFIG.read_text(encoding="utf-8")
    criteria = []
    for match in re.finditer(
        r"\{\s*id:\s*'([^']+)'\s*,\s*name:\s*'([^']+)'[^}]*?type:\s*'([^']+)'\s*\}",
        source,
    ):
        criteria.append({"id": match.group(1), "name": match.group(2), "type": match.group(3)})
    expected = {"MENAJER": 11, "TAKIM": 28, "ULUS": 4}
    counts = {kind: sum(item["type"] == kind for item in criteria) for kind in expected}
    if counts != expected or len(criteria) != 43:
        raise RuntimeError(f"Expected exactly 43 supported criteria (11/28/4); parsed {counts}.")
    return criteria


def csv_rows(path: Path):
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        yield from csv.DictReader(handle)


def resolve_clubs(criteria, clubs_csv):
    rows = list(csv_rows(clubs_csv))
    resolved = {}
    for item in criteria:
        if item["type"] != "TAKIM":
            continue
        aliases = CLUB_ALIASES.get(item["id"], [item["name"]])
        keys = {normalize(alias) for alias in aliases + [item["name"]]}
        matches = [row for row in rows if normalize(row.get("name", "")) in keys]
        if len(matches) != 1:
            candidates = [f"{row.get('club_id')}:{row.get('name')}" for row in matches]
            raise RuntimeError(f"Could not uniquely map club {item['id']} ({item['name']}): {candidates}")
        resolved[item["id"]] = matches[0]["club_id"]
    return resolved


def resolve_managers(criteria, games_csv):
    wanted = {item["id"]: normalize(item["name"]) for item in criteria if item["type"] == "MENAJER"}
    found = {manager_id: set() for manager_id in wanted}
    seen = set()
    for game in csv_rows(games_csv):
        for field in ("home_club_manager_name", "away_club_manager_name"):
            name = game.get(field, "").strip()
            if name:
                seen.add(name)
    for manager_id, key in wanted.items():
        found[manager_id] = {name for name in seen if normalize(name) == key}
        if not found[manager_id]:
            raise RuntimeError(f"Manager {manager_id} has no exact normalized match in games.csv.")
    return found


def get_existing_players():
    script = (
        "import { PLAYERS } from './src/data/players.js'; "
        "process.stdout.write(JSON.stringify(PLAYERS));"
    )
    result = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return json.loads(result.stdout)


def intersection_counts(players, criteria):
    result = {}
    for first_index, first in enumerate(criteria):
        for second in criteria[first_index + 1 :]:
            key = (first["id"], second["id"])
            result[key] = sum(
                first["id"] in player["criteria"] and second["id"] in player["criteria"]
                for player in players
            )
    return result


def criterion_by_id(criteria):
    return {item["id"]: item for item in criteria}


def update_from_kaggle(criteria, club_ids, manager_names, existing_names=()):
    existing_names = set(existing_names)
    nation_country = {}
    for item in criteria:
        if item["type"] == "ULUS":
            aliases = NATION_ALIASES.get(item["id"], [item["name"]])
            nation_country[item["id"]] = {normalize(value) for value in aliases + [item["name"]]}

    game_by_id = {}
    for game in csv_rows(RAW / "games.csv"):
        if not (START_DATE <= game.get("date", "")[:10] <= END_DATE):
            continue
        game_by_id[game["game_id"]] = game

    player_tags = defaultdict(set)
    club_id_to_criterion = {club_id: criterion_id for criterion_id, club_id in club_ids.items()}
    for appearance in csv_rows(RAW / "appearances.csv"):
        game = game_by_id.get(appearance.get("game_id"))
        if game is None:
            continue
        player_id = appearance.get("player_id", "").strip()
        club_id = appearance.get("player_club_id", "").strip()
        if not player_id or not club_id:
            continue
        club_criterion = club_id_to_criterion.get(club_id)
        if club_criterion:
            player_tags[player_id].add(club_criterion)

        home_id = game.get("home_club_id", "").strip()
        away_id = game.get("away_club_id", "").strip()
        if club_id == home_id:
            manager_name = game.get("home_club_manager_name", "").strip()
        elif club_id == away_id:
            manager_name = game.get("away_club_manager_name", "").strip()
        else:
            continue
        manager_key = normalize(manager_name)
        for manager_id, names in manager_names.items():
            if any(normalize(name) == manager_key for name in names):
                player_tags[player_id].add(manager_id)

    kaggle_players = {}
    for player in csv_rows(RAW / "players.csv"):
        player_id = player.get("player_id", "").strip()
        name = player.get("name", "").strip()
        if not player_id or not name:
            continue
        tags = player_tags[player_id]
        citizenship = normalize(player.get("country_of_citizenship", ""))
        nation_tags = set()
        for nation_id, accepted in nation_country.items():
            if citizenship in accepted:
                tags.add(nation_id)
                nation_tags.add(nation_id)
        key = normalize(name)
        has_citizenship = bool(player.get("country_of_citizenship", "").strip())
        if len(tags) >= 2 or (has_citizenship and key in existing_names):
            # Duplicate Transfermarkt rows for a person contribute their tags
            # to the same normalized-name record.
            entry = kaggle_players.setdefault(key, {
                "id": slug(name), "name": name, "criteria": set(),
                "nation_source_valid": False,
            })
            entry["criteria"].update(tags)
            entry["criteria"].update(nation_tags)
            entry["nation_source_valid"] |= has_citizenship
    return kaggle_players


def slug(value: str) -> str:
    normalized = normalize(value)
    return re.sub(r"[^a-z0-9]+", "_", normalized).strip("_")


def merge_players(existing, kaggle, criteria):
    merged = {}
    for player in existing:
        key = normalize(player["name"]) or normalize(player["id"])
        if key not in merged:
            merged[key] = {"id": player["id"], "name": player["name"], "criteria": set(player["criteria"])}
        else:
            merged[key]["criteria"].update(player["criteria"])
    nation_ids = {item["id"] for item in criteria if item["type"] == "ULUS"}
    for key, player in kaggle.items():
        if key in merged:
            if player.get("nation_source_valid"):
                merged[key]["criteria"].difference_update(nation_ids)
            merged[key]["criteria"].update(player["criteria"])
        else:
            merged[key] = {"id": player["id"], "name": player["name"], "criteria": set(player["criteria"])}

    order = {item["id"]: index for index, item in enumerate(criteria)}
    return [
        {
            "id": player["id"],
            "name": player["name"],
            "criteria": sorted(player["criteria"], key=lambda value: order.get(value, 10_000)),
        }
        for player in merged.values()
    ]


def apply_national_team_overrides(kaggle_players):
    for manager_id, nations in NATIONAL_TEAM_OVERRIDES.items():
        for nation_id, names in nations.items():
            for name in names:
                key = normalize(name)
                player = kaggle_players.setdefault(
                    key,
                    {"id": slug(name), "name": name, "criteria": set()},
                )
                player["criteria"].update((manager_id, nation_id))
    return kaggle_players


def apply_legends_overrides(kaggle_players, criteria):
    supported_ids = {item["id"] for item in criteria}
    for override in LEGENDS_OVERRIDES:
        key = normalize(override["name"])
        player = kaggle_players.setdefault(
            key,
            {"id": slug(override["name"]), "name": override["name"], "criteria": set()},
        )
        player["criteria"].update(tag for tag in override["criteria"] if tag in supported_ids)
    return kaggle_players


def write_players(players):
    source = PLAYERS_JS.read_text(encoding="utf-8")
    normalize_search_start = source.index("export function normalizeSearch(")
    normalize_search_tail = source[normalize_search_start:]
    player_json = json.dumps(players, ensure_ascii=False, indent=2)
    output = (
        "// Generated by scripts/build_players_from_kaggle.py.\n"
        "// Keep this file's PLAYERS exports and normalizeSearch API stable.\n"
        f"const PLAYERS = {player_json}\n\n"
        "export { PLAYERS }\n"
        "export const playersData = PLAYERS\n\n"
        f"{normalize_search_tail}"
    )
    temporary = PLAYERS_JS.with_suffix(".js.tmp")
    temporary.write_text(output, encoding="utf-8", newline="\n")
    temporary.replace(PLAYERS_JS)


def format_pair(pair, counts, by_id):
    first, second = pair
    return f"{by_id[first]['name']} + {by_id[second]['name']}: {counts.get(pair, 0)}"


def main():
    required = [RAW / name for name in ("players.csv", "clubs.csv", "appearances.csv", "games.csv")]
    missing = [path.name for path in required if not path.is_file()]
    if missing:
        raise FileNotFoundError(f"Missing Kaggle CSV files in {RAW}: {', '.join(missing)}")

    criteria = read_criteria()
    by_id = criterion_by_id(criteria)
    existing = get_existing_players()
    before_counts = intersection_counts(existing, criteria)
    club_ids = resolve_clubs(criteria, RAW / "clubs.csv")
    manager_names = resolve_managers(criteria, RAW / "games.csv")
    kaggle = update_from_kaggle(
        criteria, club_ids, manager_names,
        existing_names=(normalize(player["name"]) for player in existing),
    )
    kaggle = apply_national_team_overrides(kaggle)
    kaggle = apply_legends_overrides(kaggle, criteria)
    merged = merge_players(existing, kaggle, criteria)
    after_counts = intersection_counts(merged, criteria)

    print("Resolved Transfermarkt club IDs:")
    for item in criteria:
        if item["id"] in club_ids:
            print(f"  {item['id']}: {club_ids[item['id']]}")
    print("\nNew club player counts:")
    for club_id in ADDED_CLUB_IDS:
        item = by_id[club_id]
        count = sum(club_id in player["criteria"] for player in merged)
        print(f"  {item['name']}: {count}")
    print("\nBefore / after:")
    print(f"  Total players: {len(existing)} -> {len(merged)}")
    print(f"  Eligible Kaggle records (2+ criteria): {len(kaggle)}")
    print("  Previously weak intersections:")
    for pair in WEAK_PAIRS:
        print(f"    {format_pair(pair, before_counts, by_id)} -> {format_pair(pair, after_counts, by_id)}")
    print("  Current national-team manager overrides:")
    for pair in NATIONAL_OVERRIDE_PAIRS:
        print(f"    {format_pair(pair, after_counts, by_id)}")
    figo = next((player for player in merged if normalize(player["name"]) == normalize("Luís Figo")), None)
    figo_matches = bool(figo and {"barcelona", "real_madrid"}.issubset(figo["criteria"]))
    print(f"  Luís Figo matches Barcelona + Real Madrid: {'yes' if figo_matches else 'NO'}")

    zero_pairs = [pair for pair, count in after_counts.items() if count == 0]
    print(f"  Zero-answer criterion pairs remaining: {len(zero_pairs)} / {len(after_counts)}")
    if zero_pairs:
        for pair in zero_pairs:
            print(f"    {format_pair(pair, after_counts, by_id)}")

    write_players(merged)
    print(f"\nWrote {len(merged)} deduplicated players to {PLAYERS_JS.relative_to(ROOT)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:  # make failed mappings actionable for local runs
        print(f"ERROR: {error}", file=sys.stderr)
        raise
