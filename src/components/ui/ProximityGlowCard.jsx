const glowColors = {
  X: '56, 189, 248',
  O: '245, 158, 11',
}

export default function ProximityGlowCard({ children, mark = 'X', className = '' }) {
  const updatePointer = (event) => {
    if (event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`)
  }

  return (
    <div
      className={`proximity-glow-card ${className}`}
      style={{ '--player-glow': glowColors[mark] ?? glowColors.X }}
      onPointerMove={updatePointer}
    >
      {children}
    </div>
  )
}
