export default function ShineBorder({ children, className = '' }) {
  return <div className={`shine-border ${className}`}><div className="shine-border-content">{children}</div></div>
}
