import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Cell from './components/Cell.jsx'
import GuessModal from './components/GuessModal.jsx'
import DarkGradientBackground from './components/ui/DarkGradientBackground.jsx'
import ShineBorder from './components/ui/ShineBorder.jsx'
import LiquidMetalButton from './components/ui/LiquidMetalButton.jsx'
import { generateValidBoard as generateRandomBoard, winningLines } from './data/boardConfig.js'
import { PLAYERS as playersData } from './data/players.js'

function HeaderAsset({ item, label }) {
  const [failed, setFailed] = useState(!item.image)
  const manager = item.type === 'MENAJER'
  const shadow = item.type === 'LİG'
    ? 'drop-shadow(0 2px 10px rgba(255,255,255,0.12))'
    : 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))'
  const shape = manager ? 'rounded-full' : 'rounded-xl'
  const imageSize = 'h-12 w-12 sm:h-20 sm:w-20'
  return (
    <div className="flex h-full min-h-[100px] flex-col items-center justify-center gap-1.5 p-1 text-center sm:min-h-[158px] sm:gap-2 sm:p-3">
      {failed ? (
        <div aria-label={`${item.name} görseli bulunamadı`} className={`flex ${imageSize} items-center justify-center ${shape} border border-white/20 bg-[#181F2E] font-display text-sm font-bold text-white shadow-lg`}>{item.short}</div>
      ) : manager ? (
        <img src={item.image} alt={item.name} onError={() => setFailed(true)} style={{ filter: shadow }} className={`${imageSize} rounded-full object-cover`} />
      ) : (
        <span className={`flex ${imageSize} items-center justify-center rounded-xl bg-transparent p-1.5`}>
          <img src={item.image} alt={item.name} onError={() => setFailed(true)} style={{ filter: shadow }} className="h-full w-full object-contain" />
        </span>
      )}
      <span className="max-w-full text-[9px] font-bold leading-tight text-white/75 sm:text-xs">{item.name}</span>
      <span className="text-[7px] font-semibold uppercase tracking-[.12em] text-white/25 sm:text-[8px] sm:tracking-[.18em]">{label}</span>
    </div>
  )
}

const nextPlayer = (player) => player === 'X' ? 'O' : 'X'

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [turn, setTurn] = useState('X')
  const [activeCell, setActiveCell] = useState(null)
  const [initialCriteria] = useState(() => generateRandomBoard(playersData))
  const [boardColumns, setBoardColumns] = useState(initialCriteria.columns)
  const [boardRows, setBoardRows] = useState(initialCriteria.rows)
  const [notice, setNotice] = useState('')
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 })
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(30)
  const [stealMode, setStealMode] = useState(false)
  const [givenUp, setGivenUp] = useState(false)
  const [revealAll, setRevealAll] = useState(false)
  const [hoveredCell, setHoveredCell] = useState(null)
  const [pinnedCell, setPinnedCell] = useState(null)
  const [isStandalone, setIsStandalone] = useState(() => typeof window !== 'undefined' && (
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  ))
  const [isIOSDevice] = useState(() => typeof navigator !== 'undefined' && (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  ))
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null)
  const [installHelpOpen, setInstallHelpOpen] = useState(false)
  const scoreAwarded = useRef(false)

  const result = useMemo(() => {
    for (const line of winningLines) {
      const [a, b, c] = line
      if (board[a] && board[a].mark === board[b]?.mark && board[a].mark === board[c]?.mark) {
        return { winner: board[a].mark, line }
      }
    }
    return board.every(Boolean) ? { winner: null, line: [] } : null
  }, [board])
  const gameOver = Boolean(result) || givenUp

  useEffect(() => {
    if (!result) {
      scoreAwarded.current = false
      return
    }
    if (scoreAwarded.current) return
    scoreAwarded.current = true
    setScores((current) => result.winner
      ? { ...current, [result.winner]: current[result.winner] + 1 }
      : { ...current, draws: current.draws + 1 })
  }, [result])

  useEffect(() => {
    if (!timerEnabled || gameOver) return undefined
    setSecondsLeft(30)
    const timer = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [timerEnabled, turn, gameOver])

  useEffect(() => {
    if (!timerEnabled || secondsLeft !== 0 || gameOver) return
    setActiveCell(null)
    setTurn((current) => nextPlayer(current))
    setNotice('Süre doldu! Sıra diğer oyuncuya geçti.')
  }, [secondsLeft, timerEnabled, gameOver])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 6500)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)')
    const updateInstallState = () => setIsStandalone(displayMode.matches || window.navigator.standalone === true)
    const handleBeforeInstall = (event) => {
      event.preventDefault()
      setDeferredInstallPrompt(event)
    }
    const handleInstalled = () => {
      setIsStandalone(true)
      setDeferredInstallPrompt(null)
    }
    displayMode.addEventListener?.('change', updateInstallState)
    displayMode.addListener?.(updateInstallState)
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    updateInstallState()
    return () => {
      displayMode.removeEventListener?.('change', updateInstallState)
      displayMode.removeListener?.(updateInstallState)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const reset = () => {
    setBoard(Array(9).fill(null))
    setTurn('X')
    setActiveCell(null)
    setGivenUp(false)
    setRevealAll(false)
    setNotice('')
    setSecondsLeft(30)
    setHoveredCell(null)
    setPinnedCell(null)
    scoreAwarded.current = false
  }

  const shuffleBoard = () => {
    const nextBoard = generateRandomBoard(playersData)
    setBoardRows(nextBoard.rows)
    setBoardColumns(nextBoard.columns)
    reset()
  }

  const confirmGuess = (player) => {
    if (activeCell === null || result) return
    setBoard((current) => current.map((cell, index) => index === activeCell ? { id: player.id, name: player.name, mark: turn } : cell))
    setTurn((current) => nextPlayer(current))
    setActiveCell(null)
    setNotice('')
  }

  const wrongGuess = (player, row, column) => {
    const nextTurn = nextPlayer(turn)
    setActiveCell(null)
    setTurn(nextTurn)
    setNotice(`Yanlış tahmin! ${player.name}, ${row.name} × ${column.name} kriterleriyle eşleşmiyor. Sıra rakibe geçti!`)
  }

  const passTurn = () => {
    setTurn((current) => nextPlayer(current))
    setActiveCell(null)
    setNotice('')
  }

  const closeModal = useCallback(() => setActiveCell(null), [])
  const canReveal = gameOver
  const handleCellClick = (index) => {
    if (canReveal) {
      setPinnedCell((current) => current === index ? null : index)
      return
    }
    const cell = board[index]
    if (!cell) {
      setActiveCell(index)
    } else if (stealMode && cell.mark !== turn) {
      setActiveCell(index)
    }
  }

  const matchingAnswers = (row, column) => playersData.filter((player) => player.criteria.includes(row.id) && player.criteria.includes(column.id))

  const installApp = async () => {
    if (!deferredInstallPrompt) {
      setInstallHelpOpen(true)
      return
    }
    await deferredInstallPrompt.prompt()
    const choice = await deferredInstallPrompt.userChoice
    if (choice.outcome === 'accepted') setIsStandalone(true)
    setDeferredInstallPrompt(null)
  }

  return (
    <main className="relative h-full min-h-screen min-h-[100dvh] overflow-x-hidden overflow-y-auto bg-[#060911] text-white">
      <DarkGradientBackground />
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col justify-center gap-3 px-3 pt-[calc(env(safe-area-inset-top,0px)+2rem)] pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-4 sm:px-8 sm:py-7">
        <section className="mx-auto flex w-full max-w-5xl flex-col justify-center py-0 sm:py-6">
          <header className="mb-3 flex items-center justify-between gap-2 border-b border-white/[.08] pb-2.5 sm:mb-4 sm:pb-4">
          <a href="#" className="flex shrink-0 items-center gap-2 touch-manipulation select-none" aria-label="FUTXO">
            <img src="/futxo-mark.png" alt="" className="h-7 w-12 shrink-0 object-contain sm:h-8 sm:w-14" />
            <span className="font-display text-base font-black tracking-[.08em] sm:text-xl">FUTXO</span>
          </a>
          
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { setTimerEnabled((active) => !active); setSecondsLeft(30) }} className="rounded-lg border border-white/10 px-2 py-1.5 text-[8px] font-bold text-white/65 transition hover:border-sky-400/40 hover:text-white sm:px-2.5 sm:py-2 sm:text-[10px] touch-manipulation select-none">{timerEnabled ? '⏱ 30 sn' : '∞ Süre'}</button>
            <button type="button" aria-pressed={stealMode} onClick={() => setStealMode((active) => !active)} className={`rounded-lg border px-2 py-1.5 text-[8px] font-bold transition sm:px-2.5 sm:py-2 sm:text-[10px] touch-manipulation select-none ${stealMode ? 'border-amber-300/30 bg-amber-300/10 text-amber-200' : 'border-white/10 text-white/65 hover:border-white/25 hover:text-white'}`}>Çal {stealMode ? 'Açık' : 'Kapalı'}</button>
            {!isStandalone && <button type="button" onClick={installApp} className="rounded-lg border border-sky-300/25 bg-sky-300/[.08] px-2.5 py-2 text-[9px] font-bold text-sky-200 transition hover:bg-sky-300/[.14] touch-manipulation select-none sm:px-3 sm:text-[10px]"><span className="sm:hidden">⬇ Yükle</span><span className="hidden sm:inline">Uygulamayı Yükle</span></button>}
            <span className="hidden rounded-full border border-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-white/40 md:inline-flex">Antrenman modu</span>
          </div>
          </header>

          <div className="mb-2 flex items-center justify-between rounded-xl border border-white/[.08] bg-[#0b1220]/90 px-3 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,.24)] sm:mb-3 sm:px-5 sm:py-3">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${result ? result.winner ? 'bg-sky-400' : 'bg-white/40' : 'animate-pulse bg-sky-400'}`} />
              <span className="text-[9px] font-bold uppercase tracking-wider text-white/55 sm:text-[10px]">{result?.winner ? <>Oyuncu <b className={result.winner === 'X' ? 'text-sky-400' : 'text-amber-400'}>{result.winner} kazandı</b></> : result ? 'Beraberlik' : givenUp ? 'Pes edildi' : <>Sıra: <b className={turn === 'X' ? 'text-sky-400' : 'text-amber-400'}>Oyuncu {turn}</b></>}</span>
              {timerEnabled && !gameOver && <span className={`font-display text-sm font-bold tabular-nums ${secondsLeft <= 8 ? 'text-rose-300' : 'text-sky-300'}`}>00:{String(secondsLeft).padStart(2, '0')}</span>}
            </div>
            <div className="flex items-center gap-2 font-display text-base font-black sm:gap-4 sm:text-lg">
              <span className="text-sky-400">X <i className="not-italic text-white">{scores.X}</i></span>
              <span className="text-[9px] font-bold text-white/35">BER <b className="text-white/75">{scores.draws}</b></span>
              <span className="text-amber-400">O <i className="not-italic text-white">{scores.O}</i></span>
              <button type="button" onClick={() => setScores({ X: 0, O: 0, draws: 0 })} aria-label="Skorları sıfırla" className="rounded p-1 text-xs text-white/35 transition hover:text-white/80 touch-manipulation select-none">↺</button>
            </div>
          </div>

          {notice && (
            <div role="alert" className="mb-3 flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold leading-relaxed text-rose-200 shadow-[0_0_28px_rgba(244,63,94,.08)] sm:text-sm">
              <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-400/15 text-xs text-rose-300">!</span>
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice('')} aria-label="Bildirimi kapat" className="ml-auto text-rose-200/50 transition hover:text-rose-100">×</button>
            </div>
          )}

          <ShineBorder className="rounded-xl sm:rounded-2xl">
          <div className="overflow-hidden rounded-xl border border-white/[.08] bg-[#0b1220] p-1 sm:rounded-2xl sm:p-2">
            <div className="grid grid-cols-4">
              <div className="flex min-h-[100px] flex-col items-center justify-center gap-1.5 sm:min-h-[158px]">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[.08] bg-white/[.025] font-display text-xs font-bold text-sky-400 sm:h-10 sm:w-10 sm:text-sm">{result?.winner ?? turn}</div>
                <span className="hidden text-[8px] font-semibold uppercase tracking-[.16em] text-white/25 sm:block">Oyuncu</span>
              </div>
              {boardColumns.map((column) => <div key={column.id} className="border-b border-l border-white/[.08]"><HeaderAsset item={column} label={column.type} /></div>)}

              {boardRows.map((row, rowIndex) => (
                <div key={row.id} className="contents">
                  <div className="border-t border-white/[.08]"><HeaderAsset item={row} label={row.type} /></div>
                  {boardColumns.map((column, columnIndex) => {
                    const index = rowIndex * 3 + columnIndex
                    const value = board[index]
                    const isPlayable = !gameOver && (!value || (stealMode && value.mark !== turn))
                    const isRevealed = gameOver && (revealAll || pinnedCell === index || (pinnedCell === null && hoveredCell === index))
                    const answers = matchingAnswers(row, column)
                    return (
                      <div key={`${row.id}-${column.id}`} className="h-full min-h-[88px] w-full border-l border-t border-white/[.08] sm:min-h-[130px]">
                        <Cell
                          value={value}
                          isWinning={result?.line.includes(index)}
                          winnerMark={result?.winner}
                          glowMark={turn}
                          disabled={!isPlayable && !gameOver}
                          possibleAnswers={isRevealed ? answers : null}
                          answerCount={gameOver ? answers.length : null}
                          stealable={stealMode && !gameOver && Boolean(value) && value.mark !== turn}
                          onClick={() => handleCellClick(index)}
                          onMouseEnter={() => canReveal && setHoveredCell(index)}
                          onMouseLeave={() => setHoveredCell(null)}
                        />
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          </ShineBorder>

          <div className="mt-2 flex items-center justify-between text-[9px] text-white/35 sm:mt-4 sm:px-1 sm:text-[10px]">
            <span>İki kriterin kesişimini bul</span>
            <span className="flex items-center gap-1.5"><span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400" />{board.filter(Boolean).length} / 9 oynandı</span>
          </div>

          {gameOver && <p className="mt-2 text-center font-display text-2xl font-bold uppercase text-sky-400">{givenUp ? 'Maçtan pes edildi' : result?.winner ? 'Maç bitti!' : 'Maç berabere!'}</p>}
          <div className="mx-auto mt-2 grid w-full max-w-[620px] grid-cols-[1.15fr_1.35fr_1.45fr] items-center gap-1.5 sm:mt-5 sm:gap-3">
            <button type="button" onClick={reset} className="action-secondary flex h-10 min-w-0 items-center justify-center gap-1 rounded-full border border-white/[.11] bg-[#060911]/75 px-1 text-center font-display text-[7px] font-bold uppercase leading-none tracking-[-.035em] text-white/70 transition hover:border-white/25 hover:text-white active:scale-[.98] sm:h-11 sm:gap-1.5 sm:px-3 sm:text-[10px] sm:tracking-[.06em] touch-manipulation select-none"><span className="whitespace-nowrap">Tahtayı Sıfırla</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-3 w-3 shrink-0 text-white/55 sm:h-3.5 sm:w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 5.5v4h4M4.2 9A6.3 6.3 0 1 1 5.8 14" /></svg></button>
            <LiquidMetalButton type="button" onClick={shuffleBoard} className="primary-action compact-mobile h-11 min-h-11 min-w-0 gap-1 rounded-full px-1 text-[7px] tracking-[-.025em] sm:h-12 sm:min-h-12 sm:gap-1.5 sm:px-3 sm:text-[10px] sm:tracking-[.06em]"><span className="inline-flex items-center justify-center gap-1 whitespace-nowrap"><span>Yeni Kriterler</span><svg aria-hidden="true" viewBox="0 0 20 20" className="h-3 w-3 shrink-0 text-white/80 sm:h-3.5 sm:w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15.5 6.5A6.5 6.5 0 0 0 4 5L2.8 6.2M4.5 13.5A6.5 6.5 0 0 0 16 15l1.2-1.2M2.8 3.5v2.7h2.7M17.2 16.5v-2.7h-2.7" /></svg></span></LiquidMetalButton>
            {!gameOver ? (
              <button type="button" onClick={() => { setGivenUp(true); setActiveCell(null); setRevealAll(true); setPinnedCell(null); setHoveredCell(null) }} className="action-secondary h-10 min-w-0 whitespace-nowrap rounded-full border border-rose-300/[.18] bg-rose-950/30 px-1 text-center font-display text-[7px] font-bold uppercase leading-none tracking-[-.035em] text-rose-200/85 transition hover:border-rose-200/30 hover:bg-rose-950/40 active:scale-[.98] sm:h-11 sm:px-3 sm:text-[10px] sm:tracking-[.06em] touch-manipulation select-none">Pes Et &amp; Cevapları Gör</button>
            ) : (
              <button type="button" aria-pressed={revealAll} onClick={() => { setRevealAll((show) => !show); setPinnedCell(null); setHoveredCell(null) }} className="action-secondary h-10 min-w-0 whitespace-nowrap rounded-full border border-white/10 bg-[#060911]/75 px-1 text-center font-display text-[7px] font-bold uppercase leading-none tracking-[-.035em] text-white/70 transition hover:border-white/25 hover:text-white active:scale-[.98] sm:h-11 sm:px-3 sm:text-[10px] sm:tracking-[.06em] touch-manipulation select-none">{revealAll ? 'Olası Cevapları Gizle' : 'Olası Cevapları Göster'}</button>
            )}
          </div>
          {gameOver && !revealAll && <p className="mt-2 text-center text-[10px] text-white/30">Olası futbolcuları görmek için bir kareye tıkla veya üzerine gel.</p>}
        </section>

        <footer className="hidden items-center justify-between border-t border-white/[.08] pt-4 text-[9px] font-medium text-white/25 sm:flex">
          <span>© FUTXO · FUTBOLUN BAĞLANTILARI</span>
          <span className="hidden sm:block">FUTBOL AŞKIYLA</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> {playersData.length} FUTBOLCU</span>
        </footer>
      </div>

      {activeCell !== null && <GuessModal row={boardRows[Math.floor(activeCell / 3)]} column={boardColumns[activeCell % 3]} mark={turn} players={playersData} usedPlayerIds={board.filter(Boolean).map((cell) => cell.id)} isSteal={Boolean(board[activeCell])} onClose={closeModal} onConfirm={confirmGuess} onWrongGuess={wrongGuess} onPass={passTurn} />}
      {installHelpOpen && <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 p-4 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-sm sm:items-center" onMouseDown={(event) => event.target === event.currentTarget && setInstallHelpOpen(false)}>
        <section role="dialog" aria-modal="true" aria-labelledby="install-title" className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#121722] p-5 shadow-2xl sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-3"><div><p className="mb-1 text-[9px] font-bold uppercase tracking-[.2em] text-sky-400">FUTXO</p><h2 id="install-title" className="font-display text-2xl font-bold text-white">Ana ekrana ekle</h2></div><button type="button" onClick={() => setInstallHelpOpen(false)} aria-label="Pencereyi kapat" className="rounded-full p-2 text-white/50 hover:bg-white/5 touch-manipulation select-none">&times;</button></div>
          {isIOSDevice ? <ol className="space-y-3 text-sm leading-relaxed text-white/75"><li><span className="mr-2 font-bold text-sky-300">1.</span>Alttaki Paylaş (⬆️) butonuna dokun.</li><li><span className="mr-2 font-bold text-sky-300">2.</span>“Ana Ekrana Ekle” seçeneğine bas.</li></ol> : <p className="text-sm leading-relaxed text-white/75">Tarayıcı menüsünü açıp “Uygulamayı yükle” veya “Ana ekrana ekle” seçeneğini seç.</p>}
          <button type="button" onClick={() => setInstallHelpOpen(false)} className="mt-5 w-full rounded-xl bg-sky-400 px-4 py-3 text-sm font-bold text-pitch-950 touch-manipulation select-none">Anladım</button>
        </section>
      </div>}
    </main>
  )
}

