import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ENDPOINT = "https://query.wikidata.org/sparql"
HEADERS = {
    "User-Agent": "FutXO-ETL/1.0 (https://github.com/erenguler1)",
    "Accept": "application/sparql-results+json",
}

CLUBS = {
    "galatasaray": "Q495299",
    "fenerbahce": "Q6601875",
    "besiktas": "Q172567",
    "trabzonspor": "Q192641",
    "real_madrid": "Q8682",
    "barcelona": "Q7156",
    "atletico_madrid": "Q8701",
    "manchester_city": "Q50602",
    "manchester_united": "Q18656",
    "liverpool": "Q1130849",
    "arsenal": "Q9617",
    "chelsea": "Q9616",
    "tottenham_hotspur": "Q18741",
    "aston_villa": "Q18711",
    "bayern_munich": "Q15789",
    "borussia_dortmund": "Q41420",
    "juventus": "Q1422",
    "ac_milan": "Q1543",
    "inter": "Q631",
    "roma": "Q2739",
    "napoli": "Q2641",
    "psg": "Q483020",
    "olympique_de_marseille": "Q132885",
    "olympique_lyonnais": "Q704",
    "lille": "Q19516",
    "benfica": "Q131499",
    "porto": "Q128446",
    "sporting_cp": "Q75729",
}

NATION_MAP = {
    "Q414": "argentina",
    "Q155": "brazil",
    "Q142": "france",
    "Q43": "turkiye",
}

CACHE_DIR = Path("data_raw/wikidata_cache")
CACHE_DIR.mkdir(parents=True, exist_ok=True)


def query_club(club_id, qid, retries=4):
    cache_file = CACHE_DIR / f"{club_id}.json"
    if cache_file.exists():
        return json.loads(cache_file.read_text(encoding="utf-8")), True

    sparql = f"""
    SELECT ?player ?playerLabel ?start ?end ?nation WHERE {{
      ?player p:P54 ?stmt .
      ?stmt ps:P54 wd:{qid} .
      OPTIONAL {{ ?stmt pq:P580 ?start . }}
      OPTIONAL {{ ?stmt pq:P582 ?end . }}
      OPTIONAL {{ ?player wdt:P27 ?nation . }}
      FILTER(
        (BOUND(?end) && YEAR(?end) >= 1990) ||
        (!BOUND(?end) && BOUND(?start) && YEAR(?start) >= 1985)
      )
      SERVICE wikibase:label {{ bd:serviceParam wikibase:language "tr,en". }}
    }}
    """
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": sparql})

    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=90) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            rows = data["results"]["bindings"]
            cache_file.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
            return rows, False
        except Exception as e:
            wait = attempt * 4
            print(f"[deneme {attempt}/{retries} hata: {e}] {wait}sn bekleniyor...", end=" ", flush=True)
            time.sleep(wait)

    return None, False


def main():
    players = {}
    failed = []

    for club_id, qid in CLUBS.items():
        print(f"Çekiliyor: {club_id}...", end=" ", flush=True)
        rows, from_cache = query_club(club_id, qid)
        if rows is None:
            print("BAŞARISIZ")
            failed.append(club_id)
            continue

        for r in rows:
            p_qid = r["player"]["value"].rsplit("/", 1)[-1]
            name = r["playerLabel"]["value"]
            if name.startswith("Q") and name[1:].isdigit():
                continue

            start = r.get("start", {}).get("value", "")[:4]
            end = r.get("end", {}).get("value", "")[:4]
            nation_uri = r.get("nation", {}).get("value", "")
            nation_qid = nation_uri.rsplit("/", 1)[-1] if nation_uri else ""

            rec = players.setdefault(p_qid, {
                "qid": p_qid,
                "name": name,
                "nations": set(),
                "stints": [],
            })
            if nation_qid in NATION_MAP:
                rec["nations"].add(NATION_MAP[nation_qid])

            stint = {
                "club": club_id,
                "start": int(start) if start.isdigit() else None,
                "end": int(end) if end.isdigit() else None,
            }
            if stint not in rec["stints"]:
                rec["stints"].append(stint)

        tag = "(önbellekten)" if from_cache else ""
        print(f"{len(rows)} satır {tag}")
        if not from_cache:
            time.sleep(2.5)

    out_list = []
    for rec in players.values():
        rec["nations"] = sorted(rec["nations"])
        out_list.append(rec)

    out_path = Path("data_raw/wikidata_players.json")
    out_path.write_text(json.dumps(out_list, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nTamamlandı! Toplam {len(out_list)} benzersiz oyuncu -> {out_path}")
    if failed:
        print(f"Eksik kalan kulüpler ({len(failed)}): {failed}")
        print("Script'i tekrar çalıştırırsan sadece eksikleri çeker.")


if __name__ == "__main__":
    main()
