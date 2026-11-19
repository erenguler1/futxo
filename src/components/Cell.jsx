export default function Cell({ value, onClick, onMouseEnter, onMouseLeave, possibleAnswers, answerCount = null, stealable = false, isWinning = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={disabled}
      aria-label={stealable ? `Çalınabilir rakip karesi: ${value.name}` : value ? `${value.mark}, ${value.name}` : 'Boş kare'}
      className={`group relative flex h-full min-h-[72px] w-full flex-col items-center justify-center overflow-hidden border border-white/[.055] bg-[#111c1a] px-1.5 py-1 text-center transition duration-200 hover:bg-[#192925] sm:min-h-[130px] sm:gap-1.5 sm:p-2 touch-manipulation select-none ${isWinning ? 'winning-cell z-10 bg-[#b7f36a]/10' : ''} ${disabled ? 'cursor-default' : 'cursor-pointer'} ${value?.mark === 'X' ? 'cell-x' : value ? 'cell-o' : ''}`}
    >
      {possibleAnswers ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-y-auto bg-[#0b1413]/[.98] p-2 text-center sm:p-3">
          <span className="mb-1 text-[8px] font-bold uppercase tracking-[.12em] text-[#b7f36a] sm:text-[9px]">Olası futbolcular</span>
          {possibleAnswers.length ? <ul className="w-full space-y-0.5 text-[8px] font-semibold leading-tight text-white/90 sm:text-[9px]">{possibleAnswers.map((player) => <li key={player.id}>{player.name}</li>)}</ul> : <span className="text-[9px] font-semibold leading-snug text-white/60">Eşleşen futbolcu yok</span>}
        </div>
      ) : value ? (
        <>
          <span className={`scoreboard-type absolute left-1.5 top-1 text-lg font-black leading-none opacity-90 sm:left-2 sm:top-2 sm:text-3xl ${value.mark === 'X' ? 'text-[#55d8ff]' : 'text-[#ffc15b]'}`}>{value.mark}</span>
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-1 pt-4 sm:pt-6">
            <span className="line-clamp-2 max-w-full text-[10px] font-bold leading-tight text-white sm:text-sm">{value.name}</span>
            {answerCount !== null && !possibleAnswers && <span className="text-[8px] font-medium leading-none text-white/45 sm:text-[9px]">{answerCount} olası cevap</span>}
          </div>
          {stealable && <span className="absolute bottom-1 right-1 rounded-sm border border-[#ffc15b]/30 bg-[#1d2019] px-1 py-0.5 text-[8px] font-bold text-[#ffd48b] sm:bottom-2 sm:right-2 sm:px-1.5 sm:text-[10px]">Çal</span>}
        </>
      ) : (
        <>
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center border border-dashed border-white/15 text-lg font-light text-white/20 transition group-hover:border-[#b7f36a]/50 group-hover:text-[#b7f36a]">+</span>
          {answerCount !== null && <span className="absolute bottom-1 right-1 rounded-sm bg-black/30 px-1 py-0.5 text-[7px] font-medium text-white/55 sm:bottom-1.5 sm:right-1.5 sm:text-[8px]">{answerCount} olası cevap</span>}
        </>
      )}
    </button>
  )
}
