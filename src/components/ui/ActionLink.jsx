import { ArrowUpRight } from 'lucide-react'

const variants = {
  dark: 'action-link--dark',
  light: 'action-link--light',
  outline: 'action-link--outline',
  text: 'action-link--text',
}

function ActionLink({
  href,
  children,
  variant = 'dark',
  className = '',
  onClick,
}) {
  return (
    <a
      className={`action-link ${variants[variant]} ${className}`}
      href={href}
      onClick={onClick}
    >
      <span>{children}</span>
      <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.7} />
    </a>
  )
}

export default ActionLink
