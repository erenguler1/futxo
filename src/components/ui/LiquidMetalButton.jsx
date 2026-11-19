export default function LiquidMetalButton({ children, className = '', ...props }) {
  return <button className={`liquid-metal-button ${className}`} {...props}><span>{children}</span></button>
}
