import ProximityGlowCard from './ui/ProximityGlowCard.jsx'

export default function Cell({ value, onClick, onMouseEnter, onMouseLeave, possibleAnswers, answerCount = null, stealable = false, isWinning = false, winnerMark = null, glowMark = 'X', disabled = false }) {
  const winnerColor = winnerMark === 'O' ? '#f59e0b' : '#38bdf8'

  return (
    <ProximityGlowCard mark={glowMark} className={isWinning ? 'winning-cell' : ''}>
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        disabled={disabled}
        aria-label={stealable ? `Çalınabilir rakip karesi: ${value.name}` : value ? `${value.mark}, ${value.name}` : 'Boş kare'}
        style={isWinning ? { '--winner-color': winnerColor } : undefined}
        className={`group relative flex h-full min-h-[88px] w-full flex-col items-center justify-center gap-1 overflow-hidden p-1.5 text-center transition duration-200 sm:min-h-[130px] sm:gap-1.5 sm:p-2 touch-manipulation select-none ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
      >
        {possibleAnswers ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-y-auto bg-[#0b1220]/[.97] p-2 text-center sm:p-3">
            <span className="mb-1 text-[8px] font-bold uppercase tracking-[.12em] text-sky-400 sm:text-[9px]">Olası futbolcular</span>
            {possibleAnswers.length ? (
              <ul className="w-full space-y-0.5 text-[8px] font-semibold leading-tight text-white/90 sm:text-[9px]">{possibleAnswers.map((player) => <li key={player.id}>{player.name}</li>)}</ul>
            ) : <span className="text-[9px] font-semibold leading-snug text-white/60">Eşleşen futbolcu yok</span>}
          </div>
        ) : value ? (
          <>
            <span className={`mt-2 font-display text-3xl font-bold leading-none sm:text-4xl ${value.mark === 'X' ? 'text-sky-400' : 'text-amber-400'}`}>{value.mark}</span>
            <div className="mt-auto flex max-w-full flex-col items-center gap-0.5">
              <span className="line-clamp-2 max-w-full text-[9px] font-semibold leading-tight text-white/85 sm:text-xs">{value.name}</span>
              {answerCount !== null && !possibleAnswers && <span className="text-[8px] leading-none text-white/45">{answerCount} olası cevap</span>}
            </div>
          </>
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-white/10 text-lg font-light text-white/20 transition group-hover:border-sky-400/40 group-hover:text-sky-400/70">+</span>
        )}
        {answerCount !== null && !possibleAnswers && !value && <span className="absolute bottom-1 right-1 rounded-full border border-white/[.08] bg-black/25 px-1.5 py-0.5 text-[7px] font-medium text-white/45 sm:bottom-1.5 sm:right-1.5 sm:text-[8px]">{answerCount} olası cevap</span>}
        {stealable && <span className="absolute right-1 top-1 z-10 rounded-md border border-amber-300/20 bg-[#0b1220]/90 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-200 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">Çal ⚔️</span>}
      </button>
    </ProximityGlowCard>
  )
}
