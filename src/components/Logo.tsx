/**
 * Privilège symbol: white oval with the calligraphic "P" (tall, thin stem, small open bowl).
 * PLACEHOLDER: redesenhado a partir do perfil do Instagram. Trocar pelo SVG oficial do cliente (PLACEHOLDERS.md).
 */
const P_PATH =
  'M44.7 8.4 L47.6 8.4 C58 7.2 65.6 11.2 64.9 18.4 C64.3 24.9 57.2 29.3 47.5 28.5 L47.3 49.6 L44.9 49.6 Z M47.5 11.3 L47.5 26.3 C55.2 26.9 60.8 23.6 61.2 18.6 C61.6 13.9 56.2 10.9 47.5 11.3 Z'

export function Emblem({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 56" fill="none" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <ellipse className="lg-oval" cx="50" cy="28" rx="48" ry="26" fill="#fff" stroke="#fff" strokeWidth="0" />
      <path className="lg-p" d={P_PATH} fill="#e5017e" fillRule="evenodd" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`wordmark ${className}`}>PRIVILÈGE</span>
}
