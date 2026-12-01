'use client'

import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import type { StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { SITE } from '../content/site'
import { ROTAS } from '../content/rotas'
import { track } from '../lib/analytics'

const PINK = '#e5017e'
// Worker served from /public (bundlers cannot resolve MapLibre's worker URL on their own)
maplibregl.setWorkerUrl('/vendor/maplibre-gl-worker.mjs')
const STYLE_URL = 'https://tiles.openfreemap.org/styles/dark'

/** Recolors the OpenFreeMap dark style into the brand palette (navy ground, blue streets, pink Estrada do Mar). */
function brandStyle(style: StyleSpecification): StyleSpecification {
  const s = JSON.parse(JSON.stringify(style)) as StyleSpecification
  const set = (l: any, k: string, v: string, kind: 'paint' | 'layout' = 'paint') => {
    l[kind] = l[kind] ?? {}
    l[kind][k] = v
  }
  for (const l of s.layers as any[]) {
    const id: string = l.id
    if (l.type === 'background') set(l, 'background-color', '#05070f')
    else if (id === 'water' || id === 'waterway') set(l, l.type === 'fill' ? 'fill-color' : 'line-color', '#0a1a4a')
    else if (id.startsWith('landcover') || id.startsWith('landuse')) set(l, 'fill-color', '#0a0e24')
    else if (id === 'building') {
      set(l, 'fill-color', '#10163a')
      set(l, 'fill-outline-color', '#1b2466')
    } else if (id.startsWith('highway_minor') || id === 'highway_path') set(l, 'line-color', '#1d2a78')
    else if (id.startsWith('highway_major') || id.startsWith('highway_motorway')) {
      if (id.includes('casing')) set(l, 'line-color', '#0e1440')
      else set(l, 'line-color', '#3347b8')
    } else if (id.startsWith('railway')) set(l, 'line-color', '#141a4a')
    else if (id.startsWith('boundary')) set(l, 'line-color', '#2a2a7a')
    else if (l.type === 'symbol' && l.paint && 'text-color' in l.paint) {
      set(l, 'text-color', '#8d98e0')
      set(l, 'text-halo-color', '#05070f')
    }
  }
  const firstSymbol = (s.layers as any[]).findIndex((l) => l.type === 'symbol')
  const mk = (id: string, width: any, blur: number, opacity: number) => ({
    id,
    type: 'line',
    source: 'openmaptiles',
    'source-layer': 'transportation_name',
    filter: ['any', ['==', ['get', 'ref'], 'RS-389'], ['==', ['get', 'ref'], 'RS 389'], ['==', ['get', 'name'], 'Estrada do Mar']],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': PINK, 'line-width': width, 'line-blur': blur, 'line-opacity': opacity },
  })
  ;(s.layers as any[]).splice(firstSymbol < 0 ? s.layers.length : firstSymbol, 0, mk('estrada-glow', ['interpolate', ['linear'], ['zoom'], 8, 4, 14, 16], 8, 0.55), mk('estrada-core', ['interpolate', ['linear'], ['zoom'], 8, 1.4, 14, 4], 0, 1))
  return s
}

const OVERVIEW = { center: [-50.45, -29.85] as [number, number], zoom: 7.6, pitch: 0, bearing: 0 }
const HOUSE = { center: [SITE.coords.lng, SITE.coords.lat] as [number, number], zoom: 14.4, pitch: 58, bearing: -24 }

export default function MapView({ fly }: { fly: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const readyRef = useRef(false)
  const flown = useRef(false)
  const [route, setRoute] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const style = (await (await fetch(STYLE_URL)).json()) as StyleSpecification
        if (cancelled) return
        const map = new maplibregl.Map({
          container: el.current!,
          style: brandStyle(style),
          ...OVERVIEW,
          attributionControl: { compact: true },
          cooperativeGestures: true,
          maxPitch: 70,
        })
        mapRef.current = map
        // the base style references sprites we do not ship; give those a transparent pixel instead of warning
        map.on('styleimagemissing', (e) => {
          if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) })
        })
        map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right')
        const pin = document.createElement('div')
        pin.className = 'mappin'
        pin.setAttribute('role', 'img')
        pin.setAttribute('aria-label', 'Privilège Sul')
        pin.innerHTML = '<i></i><b></b>'
        new maplibregl.Marker({ element: pin, anchor: 'center' }).setLngLat(HOUSE.center).addTo(map)
        map.on('load', () => {
          readyRef.current = true
          map.addSource('rota', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
          map.addLayer({ id: 'rota-glow', type: 'line', source: 'rota', paint: { 'line-color': PINK, 'line-width': 10, 'line-blur': 8, 'line-opacity': 0.5 } })
          map.addLayer({ id: 'rota-line', type: 'line', source: 'rota', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 2.5 } })
          window.dispatchEvent(new Event('priv:map-ready'))
        })
        map.on('error', () => undefined)
      } catch {
        setFailed(true)
      }
    })()
    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  // fly from the North Coast down to the house when the section arrives
  useEffect(() => {
    const go = () => {
      const map = mapRef.current
      if (!fly || flown.current || !map || !readyRef.current) return
      flown.current = true
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced) map.jumpTo(HOUSE)
      else map.flyTo({ ...HOUSE, duration: 2500, essential: true, curve: 1.5 })
    }
    go()
    window.addEventListener('priv:map-ready', go)
    return () => window.removeEventListener('priv:map-ready', go)
  }, [fly])

  const pick = (id: string | null) => {
    const map = mapRef.current
    if (!map || !readyRef.current) return
    const src = map.getSource('rota') as maplibregl.GeoJSONSource
    if (!id) {
      setRoute(null)
      src.setData({ type: 'FeatureCollection', features: [] })
      map.flyTo({ ...HOUSE, duration: 1600 })
      return
    }
    const r = ROTAS.find((x) => x.id === id)!
    setRoute(id)
    track('select_content', null, { content_type: 'rota', item_id: id })
    src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r.coords } })
    const b = new maplibregl.LngLatBounds()
    r.coords.forEach((c) => b.extend(c))
    map.fitBounds(b, { padding: { top: 80, bottom: 80, left: 60, right: 60 }, pitch: 0, bearing: 0, duration: 1800, maxZoom: 13 })
  }

  const r = ROTAS.find((x) => x.id === route)

  return (
    <div className="map">
      <div className="map__canvas" ref={el} role="application" aria-label="Mapa interativo com a localização da Privilège Sul" />
      {failed && <p className="map__fail">Não foi possível carregar o mapa. Use os botões abaixo para abrir a rota.</p>}
      <div className="map__routes" role="group" aria-label="De onde você vem">
        <span className="eyebrow">De onde você vem</span>
        {ROTAS.map((x) => (
          <button key={x.id} className={`chip chip--btn ${route === x.id ? 'is-on' : ''}`} onClick={() => pick(route === x.id ? null : x.id)} aria-pressed={route === x.id} data-cursor="hover">
            {x.name}
          </button>
        ))}
        {r && (
          <p className="map__eta" role="status">
            <b>~{r.minutes >= 60 ? `${Math.floor(r.minutes / 60)} h ${r.minutes % 60 ? `${r.minutes % 60} min` : ''}` : `${r.minutes} min`}</b> de carro · {r.km.toString().replace('.', ',')} km
            <small> estimativa sem trânsito</small>
          </p>
        )}
      </div>
    </div>
  )
}
