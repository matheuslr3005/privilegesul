'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SITE } from '../content/site'
import { track } from '../lib/analytics'

gsap.registerPlugin(ScrollTrigger)

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="map map--loading" aria-hidden /> })

const { lat, lng } = SITE.coords
const links = {
  google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
  uber: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${lat}&dropoff[longitude]=${lng}&dropoff[nickname]=Priv%C3%A8ge%20Sul`,
}

/** "Localização": MapLibre in brand colours. Loaded when near, flies in when the section is on screen. */
export function Local() {
  const root = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  const [fly, setFly] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '700px 0px' })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      gsap.from('.local .fade', { opacity: 0, y: 40, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } })
      ScrollTrigger.create({ trigger: '.local .map, .local__mapwrap', start: 'top 70%', once: true, onEnter: () => setFly(true) })
    },
    { scope: root },
  )

  const go = (o: string) => track('select_content', null, { content_type: 'como_chegar', item_id: o })

  return (
    <section id="local" className="local" data-scene ref={root}>
      <div className="local__head">
        <p className="eyebrow fade">Localização</p>
        <h2 className="display fade">
          Estrada do Mar,
          <br />
          <span className="pink">Xangri-lá.</span>
        </h2>
        <p className="local__p fade">
          {SITE.address}. Pelo litoral norte gaúcho, direto pela RS-389.
          <small> Localização aproximada: endereço exato e coordenadas a confirmar com a casa.</small>
        </p>
        <div className="local__btns fade">
          <a className="btn btn--solid" href={links.google} target="_blank" rel="noreferrer" onClick={() => go('google')} data-cursor="hover">
            Abrir no Google Maps <i>↗</i>
          </a>
          <a className="btn btn--line" href={links.waze} target="_blank" rel="noreferrer" onClick={() => go('waze')} data-cursor="hover">
            Waze
          </a>
          <a className="btn btn--line" href={links.uber} target="_blank" rel="noreferrer" onClick={() => go('uber')} data-cursor="hover">
            Uber
          </a>
        </div>
      </div>
      <div className="local__mapwrap fade">{near ? <MapView fly={fly} /> : <div className="map map--loading" aria-hidden />}</div>
    </section>
  )
}
