import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText)

const STATS: { to: number; dec: number; suffix: string; label: string }[] = [
  { to: 77.6, dec: 1, suffix: 'K', label: 'comunidade no Instagram' },
  { to: 18, dec: 0, suffix: '+', label: 'noites pra gente grande' },
  { to: 746, dec: 0, suffix: '', label: 'registros de noites inesquecíveis' },
]

export function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const text = root.current!.querySelector<HTMLElement>('.manifesto__text')!
      const split = SplitText.create(text, { type: 'words' })
      gsap.fromTo(
        split.words,
        { opacity: 0.12, yPercent: 30 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: { trigger: text, start: 'top 82%', end: 'bottom 45%', scrub: 0.6 },
        },
      )

      gsap.utils.toArray<HTMLElement>('.stat__num').forEach((el) => {
        const to = Number(el.dataset.to)
        const dec = Number(el.dataset.dec)
        const o = { v: 0 }
        gsap.to(o, {
          v: to,
          duration: 2.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => (el.firstChild!.textContent = o.v.toFixed(dec).replace('.', ',')),
        })
      })

      gsap.from('.stat', {
        y: 60,
        opacity: 0,
        stagger: 0.15,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.stats', start: 'top 85%' },
      })
      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section className="manifesto" data-scene ref={root}>
      <p className="eyebrow">( o Privilège )</p>
      <p className="manifesto__text">
        Na Estrada do Mar, em Xangri-lá, o sol se despede e a pista acende. É aqui que as energias se encontram, o som
        toma conta do corpo e a magia acontece — noite após noite.
      </p>
      <div className="stats">
        {STATS.map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat__big">
              <span className="stat__num" data-to={s.to} data-dec={s.dec}>
                0
              </span>
              <span className="stat__suf">{s.suffix}</span>
            </div>
            <p>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
