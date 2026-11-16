import { useEffect, useMemo, useRef, useState } from 'react'
import { normalizeSearch } from '../data/players.js'

function CriterionVisual({ item }) {
  const [failed, setFailed] = useState(!item.image)
  const size = 'h-14 w-14 sm:h-16 sm:w-16'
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
  const [inputReadOnly, setInputReadOnly] = useState(true)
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
      setInputReadOnly(false)
      if (inputRef.current) inputRef.current.readOnly = false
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

  const choosePlayer = (player) => {
    setQuery(player.name)
    setSelectedPlayer(player)
    setError('')
    setShowSuggestions(false)
  }

  const submit = (event) => {
    event.preventDefault()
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
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 pt-[calc(env(safe-area-inset-top,0px)+3.75rem)] backdrop-blur-sm sm:items-center sm:pt-4 sm:px-4 sm:pb-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="guess-title" className="my-0 w-full max-w-md rounded-2xl border border-white/10 bg-[#121722] p-4 shadow-2xl sm:my-4 sm:p-8">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.25em] text-sky-400">{isSteal ? 'Kutu çalma' : `Sıra: Oyuncu ${mark}`}</p>
            <h2 id="guess-title" className="font-display text-3xl font-semibold leading-none text-white">Futbolcunu seç</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Pencereyi kapat" className="rounded-full p-2 text-white/40 transition hover:bg-white/5 hover:text-white">✕</button>
        </div>
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-[#181F2E] p-2 sm:mb-5 sm:gap-3 sm:p-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <CriterionVisual item={row} />
            <span className="min-w-0 text-xs font-semibold leading-tight text-white sm:text-sm">{row.name}</span>
          </div>
          <span className="shrink-0 text-xs font-bold text-white/25">×</span>
          <div className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <CriterionVisual item={column} />
            <span className="min-w-0 text-xs font-semibold leading-tight text-white sm:text-sm">{column.name}</span>
          </div>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="player-name" className="mb-2 block text-xs font-medium text-white/55">Bu iki kritere uyan futbolcu?</label>
          <div className="relative">
            <input
              ref={inputRef}
              id="player-name"
              type="text"
              inputMode="search"
              name="xox_player_query"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSuggestions && suggestions.length > 0}
              aria-controls="player-suggestions"
              value={query}
              readOnly={inputReadOnly}
              onChange={(event) => {
                setQuery(event.target.value)
                setSelectedPlayer(null)
                setError('')
                setShowSuggestions(true)
              }}
              onTouchStart={() => setInputReadOnly(false)}
              onFocus={() => {
                setInputReadOnly(false)
                window.scrollTo(0, 0)
                window.setTimeout(() => window.scrollTo(0, 0), 50)
                setShowSuggestions(true)
              }}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 120)}
              placeholder="Futbolcu Ara..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              className="w-full rounded-xl border border-white/10 bg-[#0B0E14] px-4 py-3 text-base text-white outline-none transition placeholder:text-white/25 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/10 sm:py-3.5 sm:text-sm"
            />
            {showSuggestions && normalizedQuery && (
              <ul id="player-suggestions" role="listbox" className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 max-h-40 overflow-y-auto rounded-xl border border-white/10 bg-[#181F2E] p-1.5 shadow-xl sm:max-h-60">
                {suggestions.length ? suggestions.map((player) => (
                  <li key={player.id} role="option" aria-selected={selectedPlayer?.id === player.id}>
                    <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => choosePlayer(player)} className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-sky-400/10 hover:text-sky-300">{player.name}</button>
                  </li>
                )) : <li className="px-3 py-2.5 text-xs text-white/40">Eşleşen futbolcu bulunamadı.</li>}
              </ul>
            )}
          </div>
          {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-300">{error}</p>}
          <div className="mt-3 flex gap-2 sm:mt-5 sm:gap-3">
            <button type="submit" disabled={!query.trim()} className="flex-1 rounded-xl bg-sky-400 px-4 py-3 text-sm font-bold text-pitch-950 transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-35">Onayla <span aria-hidden="true">↗</span></button>
            <button type="button" onClick={onPass} className="rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white/65 transition hover:border-white/25 hover:text-white">Pas Geç</button>
          </div>
        </form>
        <p className="mt-5 text-center text-[10px] text-white/30">{isSteal ? 'Çalmak için farklı ve kullanılmamış bir futbolcu seç.' : 'Futbolcu veritabanından ara · Her futbolcu bir kez kullanılabilir'}</p>
      </section>
    </div>
  )
}
