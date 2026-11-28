import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { store } from '../lib/store'

gsap.registerPlugin(ScrollTrigger)

const ITEMS = [
  {
    n: '01',
    k: 'Som',
    t: 'Do palco nacional ao headliner do mundo.',
    p: 'Line-ups que misturam grandes nomes do Brasil com artistas internacionais, num som pensado pra tomar conta do corpo.',
  },
  {
    n: '02',
    k: 'Luz',
    t: 'Laser, fumaça e muito brilho.',
    p: 'A pista vira um espetáculo. Cada noite ganha uma assinatura visual própria, do primeiro drop ao último refrão.',
  },
  {
    n: '03',
    k: 'Gente',
    t: 'Onde as energias se encontram.',
    p: 'A comunidade que atravessa a Estrada do Mar pra viver a noite junto. A magia acontece quando todo mundo está no mesmo lugar.',
  },
]

export function Experience() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const last = useRef({ x: 0, down: false })

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setActive(Math.min(ITEMS.length - 1, Math.floor(self.progress * ITEMS.length))),
      })
      gsap.from('.xp__intro', {
        opacity: 0,
        y: 40,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 55%' },
      })
    },
    { scope: root },
  )

  // drag the ball: pointer deltas become angular velocity
  const down = (e: React.PointerEvent) => {
    last.current = { x: e.clientX, down: true }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    if (!last.current.down) return
    store.drag += (e.clientX - last.current.x) * 0.012
    store.drag = Math.max(-12, Math.min(12, store.drag))
    last.current.x = e.clientX
  }
  const up = () => (last.current.down = false)

  return (
    <section id="experiencia" className="xp" data-scene ref={root}>
      <div className="xp__stick">
        <div className="xp__left">
          <p className="eyebrow xp__intro">( A experiência )</p>
          <div className="xp__list">
            {ITEMS.map((it, i) => (
              <article key={it.n} className={`xp__item ${i === active ? 'is-active' : ''} ${i < active ? 'is-past' : ''}`}>
                <span className="xp__n">{it.n}</span>
                <h2 className="xp__k">{it.k}</h2>
                <h3 className="xp__t">{it.t}</h3>
                <p className="xp__p">{it.p}</p>
              </article>
            ))}
          </div>
          <div className="xp__dots" aria-hidden>
            {ITEMS.map((_, i) => (
              <i key={i} className={i === active ? 'is-active' : ''} />
            ))}
          </div>
        </div>

        <div
          className="xp__drag"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          data-cursor="drag"
          data-cursor-label="Gire"
        >
          <span className="xp__hint">Arraste para girar</span>
        </div>
      </div>
    </section>
  )
}
