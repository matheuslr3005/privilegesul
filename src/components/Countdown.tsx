import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

export const useCountdown = (iso: string) => {
  const [left, setLeft] = useState(() => new Date(iso).getTime() - Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setLeft(new Date(iso).getTime() - Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [iso])
  const t = Math.max(0, left)
  return {
    over: left <= 0,
    d: pad(Math.floor(t / 86400000)),
    h: pad(Math.floor((t / 3600000) % 24)),
    m: pad(Math.floor((t / 60000) % 60)),
    s: pad(Math.floor((t / 1000) % 60)),
  }
}

export function Countdown({ iso, big = false }: { iso: string; big?: boolean }) {
  const c = useCountdown(iso)
  const cells: [string, string][] = [
    [c.d, 'dias'],
    [c.h, 'horas'],
    [c.m, 'min'],
    [c.s, 'seg'],
  ]
  return (
    <div className={`countdown ${big ? 'countdown--big' : ''}`} role="timer" aria-label="Contagem regressiva para o próximo evento">
      {cells.map(([v, l]) => (
        <div className="countdown__cell" key={l}>
          <span className="countdown__num">{v}</span>
          <span className="countdown__lbl">{l}</span>
        </div>
      ))}
    </div>
  )
}
