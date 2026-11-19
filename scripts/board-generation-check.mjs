import { generateValidBoard } from '../src/data/boardConfig.js'
import { PLAYERS } from '../src/data/players.js'

for (let boardIndex = 0; boardIndex < 50; boardIndex += 1) {
  const { rows, columns } = generateValidBoard(PLAYERS)
  const allCriteria = [...rows, ...columns]
  const count = (type) => allCriteria.filter((item) => item.type === type).length

  if (allCriteria.some((item) => item.type === 'LİG')) throw new Error(`League on board ${boardIndex}`)
  if (count('TAKIM') < 3 || count('TAKIM') > 4) throw new Error(`Club count ${count('TAKIM')} on board ${boardIndex}`)
  if (count('MENAJER') < 1 || count('MENAJER') > 2) throw new Error(`Manager count ${count('MENAJER')} on board ${boardIndex}`)
  if (count('ULUS') > 2) throw new Error(`Too many nations on board ${boardIndex}`)
  if (rows.filter((item) => item.type === 'MENAJER').length > 1 || columns.filter((item) => item.type === 'MENAJER').length > 1) throw new Error(`Manager axis cap on board ${boardIndex}`)
  if (rows.some((item) => item.type === 'ULUS') && columns.some((item) => item.type === 'ULUS')) throw new Error(`Nation on both axes on board ${boardIndex}`)

  for (const row of rows) {
    for (const column of columns) {
      if (!PLAYERS.some((player) => player.criteria.includes(row.id) && player.criteria.includes(column.id))) {
        throw new Error(`Unsolvable ${row.id} × ${column.id} on board ${boardIndex}`)
      }
    }
  }
}

console.log('50 boards passed: no leagues; clubs >= 3; managers 1–2 and <= 1 per axis; nations <= 2 on one axis; all 9 cells solvable.')
