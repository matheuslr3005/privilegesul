/** Oval + P emblem (SVG). */
export function Emblem({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 100 56" fill="none" aria-hidden>
      <ellipse className={draw ? 'emblem-oval' : undefined} cx="50" cy="28" rx="48" ry="26" fill={draw ? 'none' : '#fff'} stroke="#fff" strokeWidth={draw ? 1 : 0} />
      <path
        className={draw ? 'emblem-p' : undefined}
        d="M45 9v39M45 10.5c14-2 21 6 17 14-3 5.5-10 6.5-17 5"
        stroke={draw ? '#fff' : '#0a1226'}
        strokeWidth={draw ? 1.8 : 2.6}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`wordmark ${className}`}>PRIVILÈGE</span>
}
