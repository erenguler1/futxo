export default function BorderBeam({ children, className = '' }) {
  return <div className={`border-beam ${className}`}><div className="border-beam-content">{children}</div></div>
}
