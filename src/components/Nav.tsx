'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Emblem, Wordmark } from './Logo'
import { Magnetic } from './Magnetic'
import { lenis } from '../lib/useSmoothScroll'
import { toggleAudio } from '../lib/audio'
import { store } from '../lib/store'
import { FEATURES } from '../lib/features'
import { useNextEvent } from '../lib/hooks'
import { track } from '../lib/analytics'

const LINKS = [
  ['Agenda', '/#agenda'],
  ['A casa', '/#casa'],
  ['Ingressos', '/#ingressos'],
  ['Aniversários', '/#aniversarios'],
  ['Lista', '/#lista'],
  ['Localização', '/#local'],
]

/** Minimal bar: round menu button, centered mark, sound toggle + ticket pill. Full-screen menu holds the links. */
export function Nav() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const next = useNextEvent()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => {
      lenis?.start()
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const go = (e: React.MouseEvent, href: string) => {
    const [path, hash] = href.split('#')
    const target = path || '/'
    if (target === pathname && hash) {
      e.preventDefault()
      setOpen(false)
      window.setTimeout(() => lenis?.scrollTo(`#${hash}`, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) }), open ? 350 : 0)
    } else if (target === pathname && !hash) {
      e.preventDefault()
      setOpen(false)
      lenis?.scrollTo(0, { duration: 1.4 })
    } else {
      setOpen(false) // let <Link> navigate
      if (hash) {
        e.preventDefault()
        router.push(href)
        window.setTimeout(() => lenis?.scrollTo(`#${hash}`, { duration: 1.6 }), 900)
      }
    }
  }

  const onSound = async () => {
    await toggleAudio()
    setSound(store.soundOn)
    track('select_content', null, { content_type: 'sound', item_id: store.soundOn ? 'on' : 'off' })
  }

  return (
    <>
      <header className="nav">
        <button className={`round nav__menu ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} data-cursor="hover">
          <span />
          <span />
        </button>

        <Link href="/" className="nav__brand" onClick={(e) => go(e, '/')} aria-label="Privilège Sul — início">
          <Emblem className="nav__emblem" />
          <Wordmark />
        </Link>

        <div className="nav__right">
          {FEATURES.sound && (
            <button className={`pillbtn sound ${sound ? 'is-on' : ''}`} onClick={onSound} aria-pressed={sound} aria-label={sound ? 'Desligar o som da casa' : 'Ligar o som da casa'} data-cursor="hover">
              <i className="eq" aria-hidden>
                <b />
                <b />
                <b />
                <b />
              </i>
              <span>Som</span>
            </button>
          )}
          <Magnetic className="btn btn--line nav__cta" href={`/agenda/${next.slug}`} onClick={(e: React.MouseEvent) => go(e, `/agenda/${next.slug}`)} strength={0.2}>
            Garantir ingresso
          </Magnetic>
        </div>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav className="menu__links" aria-label="Principal">
          {LINKS.map(([label, href], i) => (
            <Link key={href} href={href} onClick={(e) => go(e, href)} data-cursor="hover" style={{ ['--i' as string]: i }} tabIndex={open ? 0 : -1}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="menu__side">
          <div>
            <p className="eyebrow">Próxima noite</p>
            <p className="menu__ev">
              {next.title} · {next.day} {next.month}
            </p>
            <p className="menu__muted">
              {next.weekday}, {next.time}
            </p>
          </div>
          <div>
            <p className="eyebrow">Localização</p>
            <p className="menu__ev">Estrada do Mar (RS 389), Xangri-lá — RS</p>
          </div>
          <a href="https://www.instagram.com/privilegesul/" target="_blank" rel="noreferrer" className="menu__ig" data-cursor="hover">
            @privilegesul ↗
          </a>
        </div>
      </div>
    </>
  )
}
