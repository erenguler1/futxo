const managers = [
  { id: 'arsene_wenger', name: 'Arsène Wenger', image: '/assets/arsene_wenger.png', short: 'AW', type: 'MENAJER' },
  { id: 'pep_guardiola', name: 'Pep Guardiola', image: '/assets/pep_guardiola.png', short: 'PG', type: 'MENAJER' },
  { id: 'fatih_terim', name: 'Fatih Terim', image: '/assets/fatih_terim.png', short: 'FT', type: 'MENAJER' },
  { id: 'jose_mourinho', name: 'José Mourinho', image: '/assets/jose_mourinho.png', short: 'JM', type: 'MENAJER' },
  { id: 'senol_gunes', name: 'Şenol Güneş', image: '/assets/senol_gunes.png', short: 'ŞG', type: 'MENAJER' },
  { id: 'carlo_ancelotti', name: 'Carlo Ancelotti', image: '/assets/carlo_ancelotti.png', short: 'CA', type: 'MENAJER' },
  { id: 'jurgen_klopp', name: 'Jürgen Klopp', image: '/assets/jurgen_klopp.png', short: 'JK', type: 'MENAJER' },
  { id: 'okan_buruk', name: 'Okan Buruk', image: '/assets/okan_buruk.png', short: 'OB', type: 'MENAJER' },
  { id: 'sergen_yalcin', name: 'Sergen Yalçın', image: '/assets/sergen_yalcin.png', short: 'SY', type: 'MENAJER' },
  { id: 'zinedine_zidane', name: 'Zinedine Zidane', image: '/assets/zinedine_zidane.png', short: 'ZZ', type: 'MENAJER' },
  { id: 'diego_simeone', name: 'Diego Simeone', image: '/assets/diego_simeone.png', short: 'DS', type: 'MENAJER' },
]

const clubsAndLeagues = [
  { id: 'galatasaray', name: 'Galatasaray', image: '/assets/galatasaray.png', short: 'GS', type: 'TAKIM' },
  { id: 'besiktas', name: 'Beşiktaş', image: '/assets/besiktas.png', short: 'BJK', type: 'TAKIM' },
  { id: 'fenerbahce', name: 'Fenerbahçe', image: '/assets/fenerbahce.png', short: 'FB', type: 'TAKIM' },
  { id: 'premier_league', name: 'Premier League', image: '/assets/premier_league.png', short: 'PL', type: 'LİG' },
  { id: 'super_lig', name: 'Süper Lig', image: '/assets/super_lig.png', short: 'SL', type: 'LİG' },
  { id: 'la_liga', name: 'La Liga', image: '/assets/la_liga.png', short: 'LL', type: 'LİG' },
  { id: 'champions_league', name: 'Champions League', image: '/assets/champions_league.png', short: 'UCL', type: 'LİG' },
  { id: 'real_madrid', name: 'Real Madrid', image: '/assets/real_madrid.png', short: 'RMA', type: 'TAKIM' },
  { id: 'barcelona', name: 'Barcelona', image: '/assets/barcelona.png', short: 'BAR', type: 'TAKIM' },
  { id: 'bayern_munich', name: 'Bayern Münih', image: '/assets/bayern_munich.png', short: 'FCB', type: 'TAKIM' },
  { id: 'ac_milan', name: 'AC Milan', image: '/assets/ac_milan.png', short: 'MIL', type: 'TAKIM' },
  { id: 'inter', name: 'Inter', image: '/assets/inter.png', short: 'INT', type: 'TAKIM' },
  { id: 'juventus', name: 'Juventus', image: '/assets/juventus.png', short: 'JUV', type: 'TAKIM' },
  { id: 'chelsea', name: 'Chelsea', image: '/assets/chelsea.png', short: 'CHE', type: 'TAKIM' },
  { id: 'psg', name: 'PSG', image: '/assets/psg.png', short: 'PSG', type: 'TAKIM' },
  { id: 'serie_a', name: 'Serie A', image: '/assets/serie_a.png', short: 'SA', type: 'LİG' },
  { id: 'bundesliga', name: 'Bundesliga', image: '/assets/bundesliga.png', short: 'BL', type: 'LİG' },
  { id: 'turkiye', name: 'Türkiye', image: '/assets/turkiye.png', short: '🇹🇷', type: 'Ulus' },
  { id: 'brazil', name: 'Brezilya', image: '/assets/brazil.png', short: '🇧🇷', type: 'Ulus' },
  { id: 'france', name: 'Fransa', image: '/assets/france.png', short: '🇫🇷', type: 'Ulus' },
  { id: 'argentina', name: 'Arjantin', image: '/assets/argentina.png', short: '🇦🇷', type: 'Ulus' },
]

export const criteriaPool = [...managers, ...clubsAndLeagues]
export const managerPool = managers
export const columnPool = clubsAndLeagues
export const CRITERIA_POOL = criteriaPool

export const columns = [clubsAndLeagues[0], clubsAndLeagues[3], clubsAndLeagues[1]]
export const rows = [managers[0], managers[1], managers[2]]

export const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

const shuffle = (items) => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

const partitions = [
  [0, 1, 2], [0, 1, 3], [0, 1, 4], [0, 1, 5], [0, 2, 3],
  [0, 2, 4], [0, 2, 5], [0, 3, 4], [0, 3, 5], [0, 4, 5],
  [1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5],
  [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 4, 5], [3, 4, 5],
]

export function generateValidBoard(players) {
  const poolIndex = new Map(criteriaPool.map((item, index) => [item.id, index]))
  const pairCounts = Array.from({ length: criteriaPool.length }, () => new Uint16Array(criteriaPool.length))
  for (const player of players) {
    const tags = player.criteria.map((id) => poolIndex.get(id)).filter((index) => index !== undefined)
    for (let first = 0; first < tags.length; first += 1) {
      for (let second = first + 1; second < tags.length; second += 1) {
        pairCounts[tags[first]][tags[second]] += 1
        pairCounts[tags[second]][tags[first]] += 1
      }
    }
  }

  const enough = (a, b) => pairCounts[poolIndex.get(a)][poolIndex.get(b)] >= 2
  const splitSix = (six) => {
    for (const indexes of shuffle(partitions)) {
      const rowSet = new Set(indexes)
      const rows = indexes.map((index) => six[index])
      const columns = six.filter((_, index) => !rowSet.has(index))
      if (rows.every((row) => columns.every((column) => enough(row.id, column.id)))) {
        return Math.random() < 0.5
          ? { rows: shuffle(rows), columns: shuffle(columns) }
          : { rows: shuffle(columns), columns: shuffle(rows) }
      }
    }
    return null
  }

  // Every board starts from a uniformly selected manager, so all manager
  // headers get the same guaranteed appearance rate. A second uniformly
  // selected criterion is used as a diversity target for the remaining slots.
  const managerAnchor = managers[Math.floor(Math.random() * managers.length)]
  const diversityTargets = shuffle(criteriaPool.filter(({ id }) => id !== managerAnchor.id))
  const tryAnchoredBoard = (target, attempts) => {
    const remaining = criteriaPool.filter(({ id }) => id !== managerAnchor.id && id !== target.id)
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const six = shuffle([managerAnchor, target, ...shuffle(remaining).slice(0, 4)])
      const result = splitSix(six)
      if (result) return result
    }
    return null
  }

  for (const target of diversityTargets) {
    const result = tryAnchoredBoard(target, 80)
    if (result) return result
  }

  // Guaranteed fallback: exhaustively search all 5-item additions for the
  // selected manager anchor, then all anchor choices only if its component is
  // disconnected from every valid 3x3 layout.
  const findWithAnchor = (anchor) => {
    let found = null
    const available = criteriaPool.filter(({ id }) => id !== anchor.id)
    const visit = (start, chosen) => {
      if (found) return
      if (chosen.length === 5) {
        found = splitSix(shuffle([anchor, ...chosen]))
        return
      }
      for (let index = start; index <= available.length - (5 - chosen.length); index += 1) {
        visit(index + 1, [...chosen, available[index]])
        if (found) return
      }
    }
    visit(0, [])
    return found
  }

  const anchored = findWithAnchor(managerAnchor)
  if (anchored) return anchored
  for (const anchor of shuffle(managers.filter(({ id }) => id !== managerAnchor.id))) {
    const result = findWithAnchor(anchor)
    if (result) return result
  }
  throw new Error('No criteria board has at least two valid players for each intersection.')
}

export const generateRandomBoard = generateValidBoard
