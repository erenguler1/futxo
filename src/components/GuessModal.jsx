import { useEffect, useMemo, useRef, useState } from 'react'
import { normalizeSearch } from '../data/players.js'

function CriterionVisual({ item }) {
  const [failed, setFailed] = useState(!item.image)
  const size = 'h-10 w-10 sm:h-16 sm:w-16'
  const manager = item.type === 'MENAJER'
  const shape = manager ? 'rounded-full' : 'rounded-xl'
  const shadow = item.type === 'LİG'
    ? 'drop-shadow(0 2px 10px rgba(255,255,255,0.12))'
    : 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))'
  if (failed) {
    return <span className={`flex ${size} shrink-0 items-center justify-center ${shape} border border-white/20 bg-[#181F2E] font-display text-xs font-bold text-white shadow-lg`}>{item.short}</span>
  }
  if (manager) {
    return <img src={item.image} alt={item.name} onError={() => setFailed(true)} style={{ filter: shadow }} className={`${size} shrink-0 rounded-full object-cover`} />
  }
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-xl bg-transparent p-1.5`}>
      <img src={item.image} alt={item.name} onError={() => setFailed(true)} style={{ filter: shadow }} className="h-full w-full object-contain" />
    </span>
  )
}

export default function GuessModal({ row, column, mark, players, usedPlayerIds, isSteal = false, onClose, onConfirm, onWrongGuess, onPass }) {
  const [query, setQuery] = useState('')
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [error, setError] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [vpStyle, setVpStyle] = useState({ top: '0px', height: '100dvh' })
  const inputRef = useRef(null)
  const usedIds = useMemo(() => new Set(usedPlayerIds), [usedPlayerIds])
  const normalizedQuery = normalizeSearch(query.trim())
  const suggestions = normalizedQuery
    ? players.filter((player) => !usedIds.has(player.id) && normalizeSearch(player.name).includes(normalizedQuery)).slice(0, 6)
    : []

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!window.matchMedia('(pointer: coarse)').matches) {
      inputRef.current?.focus()
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => {
      setVpStyle({
        top: `${vv.offsetTop}px`,
        height: `${vv.height}px`,
      })
      window.scrollTo(0, 0)
    }
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])

  const choosePlayer = (player) => {
    setQuery(player.name)
    setSelectedPlayer(player)
    setError('')
    setShowSuggestions(false)
  }

  const submit = () => {
    const player = selectedPlayer && normalizeSearch(selectedPlayer.name) === normalizeSearch(query.trim())
      ? selectedPlayer
      : players.find((entry) => normalizeSearch(entry.name) === normalizeSearch(query.trim()))

    if (!player || usedIds.has(player.id)) {
      setError(usedIds.has(player?.id) ? 'Bu futbolcu zaten kullanıldı.' : 'Listeden geçerli bir futbolcu seçin.')
      setShowSuggestions(true)
      return
    }
    if (!player.criteria.includes(row.id) || !player.criteria.includes(column.id)) {
      onWrongGuess(player, row, column)
      return
    }
    onConfirm(player)
  }

  return (
    <div style={vpStyle} className="fixed inset-x-0 z-50 flex min-h-0 items-center justify-center overflow-y-auto bg-[#020706]/80 px-3 py-3 backdrop-blur-md sm:px-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="guess-title" className="my-auto w-full max-w-md border border-white/10 bg-[linear-gradient(145deg,#14211f,#0b1312)] p-4 shadow-[0_28px_100px_rgba(0,0,0,.65)] sm:p-7">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className={`mb-2 text-[10px] font-bold uppercase tracking-[.25em] ${mark === 'X' ? 'text-[#55d8ff]' : 'text-[#ffc15b]'}`}>{isSteal ? 'Kutu çalma' : `Sıra: Oyuncu ${mark}`}</p>
            <h2 id="guess-title" className="scoreboard-type text-3xl font-bold uppercase leading-none tracking-wide text-white">Futbolcunu seç</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Pencereyi kapat" className="rounded-full p-2 text-white/40 transition hover:bg-white/5 hover:text-white">✕</button>
        </div>
        <div className="mb-3 flex items-center justify-between gap-2 border border-white/[.08] bg-white/[.035] p-2 sm:mb-5 sm:gap-3 sm:p-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <CriterionVisual item={row} />
            <span className="min-w-0 text-xs font-semibold leading-tight text-white sm:text-sm">{row.name}</span>
          </div>
          <span className="scoreboard-type shrink-0 text-base font-bold text-[#b7f36a]/70">×</span>
          <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <CriterionVisual item={column} />
            <span className="min-w-0 text-xs font-semibold leading-tight text-white sm:text-sm">{column.name}</span>
          </div>
        </div>
        <div>
          <p className="mb-2 block text-xs font-medium text-white/55">Bu iki kritere uyan futbolcu?</p>
          <div className="relative">
            <input
              ref={inputRef}
              id="search_field_xox_99"
              type="text"
              inputMode="search"
              name="search_field_xox_99"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestions && suggestions.length > 0}
              aria-controls="player-suggestions"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setSelectedPlayer(null)
                setError('')
                setShowSuggestions(true)
              }}
              onFocus={() => {
                window.scrollTo(0, 0)
                window.setTimeout(() => window.scrollTo(0, 0), 50)
                setShowSuggestions(true)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  submit()
                }
              }}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 120)}
              placeholder="Futbolcu Ara..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              className="w-full border border-white/15 bg-[#080f0e] px-4 py-3 text-base text-white outline-none transition placeholder:text-white/35 focus:border-[#b7f36a]/75 focus:ring-2 focus:ring-[#b7f36a]/10 sm:py-3.5 sm:text-base"
            />
            {showSuggestions && normalizedQuery && (
              <ul id="player-suggestions" role="listbox" className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 max-h-40 overflow-y-auto border border-white/10 bg-[#14211f] p-1.5 shadow-xl sm:max-h-60">
                {suggestions.length ? suggestions.map((player) => (
                  <li key={player.id} role="option" aria-selected={selectedPlayer?.id === player.id}>
                    <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => choosePlayer(player)} className="w-full px-3 py-3 text-left text-sm text-white/85 transition hover:bg-[#b7f36a]/10 hover:text-[#d3ffa0]">{player.name}</button>
                  </li>
                )) : <li className="px-3 py-2.5 text-xs text-white/40">Eşleşen futbolcu bulunamadı.</li>}
              </ul>
            )}
          </div>
          {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-300">{error}</p>}
          <div className="mt-3 flex gap-2 sm:mt-5 sm:gap-3">
            <button type="button" onClick={submit} disabled={!query.trim()} className="min-h-12 flex-1 border border-[#b7f36a]/40 bg-[#b7f36a] px-4 py-3 text-sm font-bold text-[#09110b] transition hover:bg-[#c8ff83] disabled:cursor-not-allowed disabled:opacity-35">Onayla <span aria-hidden="true">↗</span></button>
            <button type="button" onClick={onPass} className="broadcast-control min-h-12 px-4 py-3 text-sm font-semibold text-white/75">Pas Geç</button>
          </div>
        </div>
        <p className="mt-5 text-center text-[10px] text-white/30">{isSteal ? 'Çalmak için farklı ve kullanılmamış bir futbolcu seç.' : 'Futbolcu veritabanından ara · Her futbolcu bir kez kullanılabilir'}</p>
      </section>
    </div>
  )
}
