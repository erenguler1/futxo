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

const clubs = [
  { id: 'galatasaray', name: 'Galatasaray', image: '/assets/galatasaray.png', short: 'GS', type: 'TAKIM' },
  { id: 'besiktas', name: 'Beşiktaş', image: '/assets/besiktas.png', short: 'BJK', type: 'TAKIM' },
  { id: 'fenerbahce', name: 'Fenerbahçe', image: '/assets/fenerbahce.png', short: 'FB', type: 'TAKIM' },
  { id: 'real_madrid', name: 'Real Madrid', image: '/assets/real_madrid.png', short: 'RMA', type: 'TAKIM' },
  { id: 'barcelona', name: 'Barcelona', image: '/assets/barcelona.png', short: 'BAR', type: 'TAKIM' },
  { id: 'bayern_munich', name: 'Bayern Münih', image: '/assets/bayern_munich.png', short: 'FCB', type: 'TAKIM' },
  { id: 'ac_milan', name: 'AC Milan', image: '/assets/ac_milan.png', short: 'MIL', type: 'TAKIM' },
  { id: 'inter', name: 'Inter', image: '/assets/inter.png', short: 'INT', type: 'TAKIM' },
  { id: 'juventus', name: 'Juventus', image: '/assets/juventus.png', short: 'JUV', type: 'TAKIM' },
  { id: 'chelsea', name: 'Chelsea', image: '/assets/chelsea.png', short: 'CHE', type: 'TAKIM' },
  { id: 'psg', name: 'PSG', image: '/assets/psg.png', short: 'PSG', type: 'TAKIM' },
  { id: 'manchester_united', name: 'Manchester United', image: '/assets/man-united.png', short: 'MUN', type: 'TAKIM' },
  { id: 'manchester_city', name: 'Manchester City', image: '/assets/man-city.png', short: 'MCI', type: 'TAKIM' },
  { id: 'tottenham', name: 'Tottenham Hotspur', image: '/assets/tottenham.png', short: 'TOT', type: 'TAKIM' },
  { id: 'liverpool', name: 'Liverpool', image: '/assets/liverpool.png', short: 'LIV', type: 'TAKIM' },
  { id: 'arsenal', name: 'Arsenal', image: '/assets/arsenal.png', short: 'ARS', type: 'TAKIM' },
  { id: 'napoli', name: 'Napoli', image: '/assets/napoli.png', short: 'NAP', type: 'TAKIM' },
  { id: 'roma', name: 'Roma', image: '/assets/roma.png', short: 'ROM', type: 'TAKIM' },
  { id: 'trabzonspor', name: 'Trabzonspor', image: '/assets/trabzonspor.png', short: 'TS', type: 'TAKIM' },
  { id: 'borussia_dortmund', name: 'Borussia Dortmund', image: '/assets/dortmund.png', short: 'BVB', type: 'TAKIM' },
  { id: 'lyon', name: 'Olympique Lyonnais', image: '/assets/lyon.png', short: 'OL', type: 'TAKIM' },
  { id: 'marseille', name: 'Olympique de Marseille', image: '/assets/marseille.png', short: 'OM', type: 'TAKIM' },
  { id: 'lille', name: 'Lille', image: '/assets/lille.png', short: 'LOSC', type: 'TAKIM' },
  { id: 'atletico_madrid', name: 'Atlético Madrid', image: '/assets/atletico-madrid.png', short: 'ATM', type: 'TAKIM' },
  { id: 'aston_villa', name: 'Aston Villa', image: '/assets/aston-villa.png', short: 'AVL', type: 'TAKIM' },
  { id: 'porto', name: 'Porto', image: '/assets/porto.png', short: 'FCP', type: 'TAKIM' },
  { id: 'benfica', name: 'Benfica', image: '/assets/benfica.png', short: 'SLB', type: 'TAKIM' },
  { id: 'sporting_cp', name: 'Sporting CP', image: '/assets/sporting-lisbon.png', short: 'SCP', type: 'TAKIM' },
]

const nations = [
  { id: 'turkiye', name: 'Türkiye', image: '/assets/turkiye.png', short: '🇹🇷', type: 'ULUS' },
  { id: 'brazil', name: 'Brezilya', image: '/assets/brazil.png', short: '🇧🇷', type: 'ULUS' },
  { id: 'france', name: 'Fransa', image: '/assets/france.png', short: '🇫🇷', type: 'ULUS' },
  { id: 'argentina', name: 'Arjantin', image: '/assets/argentina.png', short: '🇦🇷', type: 'ULUS' },
]

export const criteriaPool = [...managers, ...clubs, ...nations]
export const managerPool = managers
export const clubPool = clubs
export const nationPool = nations
export const columnPool = [...clubs, ...nations]
export const CRITERIA_POOL = criteriaPool

// Kept as legacy exports for consumers that need a default axis; runtime boards
// use generateValidBoard so defaults follow the same composition rules.
export const columns = clubs.slice(0, 3)
export const rows = [managers[0], clubs[3], nations[0]]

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

const partitions = Array.from({ length: 64 }, (_, mask) => [0, 1, 2, 3, 4, 5].filter((index) => mask & (1 << index))).filter((indexes) => indexes.length === 3)
const compositions = [
  { clubs: 6, managers: 0, nations: 0 },
  { clubs: 5, managers: 1, nations: 0 },
  { clubs: 5, managers: 0, nations: 1 },
  { clubs: 4, managers: 1, nations: 1 },
]

const combinations = (items, count) => {
  const results = []
  const visit = (start, chosen) => {
    if (chosen.length === count) {
      results.push(chosen)
      return
    }
    for (let index = start; index <= items.length - (count - chosen.length); index += 1) {
      visit(index + 1, [...chosen, items[index]])
    }
  }
  visit(0, [])
  return results
}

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

  const enough = (a, b) => pairCounts[poolIndex.get(a)][poolIndex.get(b)] >= 1
  const splitSix = (six) => {
    for (const indexes of shuffle(partitions)) {
      const rowSet = new Set(indexes)
      const rows = indexes.map((index) => six[index])
      const columns = six.filter((_, index) => !rowSet.has(index))
      if (rows.filter(({ type }) => type === 'MENAJER').length > 1 || columns.filter(({ type }) => type === 'MENAJER').length > 1) continue
      const rowHasNation = rows.some(({ type }) => type === 'ULUS')
      const columnHasNation = columns.some(({ type }) => type === 'ULUS')
      if (rowHasNation && columnHasNation) continue
      if (rows.every((row) => columns.every((column) => enough(row.id, column.id)))) {
        return Math.random() < 0.5
          ? { rows: shuffle(rows), columns: shuffle(columns) }
          : { rows: shuffle(columns), columns: shuffle(rows) }
      }
    }
    return null
  }

  const pick = (pool, count) => shuffle(pool).slice(0, count)
  for (let attempt = 0; attempt < 3000; attempt += 1) {
    const composition = compositions[Math.floor(Math.random() * compositions.length)]
    const six = shuffle([
      ...pick(clubs, composition.clubs),
      ...pick(managers, composition.managers),
      ...pick(nations, composition.nations),
    ])
    const result = splitSix(six)
    if (result) return result
  }

  // Exhaust the legal compositions before failing so unusual player-data
  // changes cannot make board generation depend on chance.
  for (const composition of shuffle(compositions)) {
    const clubSets = shuffle(combinations(clubs, composition.clubs))
    const managerSets = shuffle(combinations(managers, composition.managers))
    const nationSets = shuffle(combinations(nations, composition.nations))
    for (const clubSet of clubSets) {
      for (const managerSet of managerSets) {
        for (const nationSet of nationSets) {
          const result = splitSix(shuffle([...clubSet, ...managerSet, ...nationSet]))
          if (result) return result
        }
      }
    }
  }

  throw new Error('Could not generate a solvable board with the required club, manager, and nation composition.')
}

export const generateRandomBoard = generateValidBoard
