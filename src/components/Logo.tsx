'use client'

/** Oval + P emblem (SVG). White oval, brand-pink P, as on the official profile mark. */
export function Emblem({ className = '', draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 100 56" fill="none" aria-hidden>
      <ellipse cx="50" cy="28" rx="48" ry="26" fill="#fff" />
      <path
        className={draw ? 'emblem-p' : undefined}
        d="M45 9v39M45 10.5c14-2 21 6 17 14-3 5.5-10 6.5-17 5"
        stroke="#e5017e"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`wordmark ${className}`}>PRIVILÈGE</span>
}
