import type { EventItem } from '../content/agenda'

/**
 * Artist visual. With a press-kit photo in /public/placeholder/artists/<slug>.jpg it renders a duotone
 * (shadow = deep navy, light = the night's colour). Without a photo it falls back to a generative gradient
 * with the name set huge. PLACEHOLDER: ver PLACEHOLDERS.md.
 */
export function ArtistImage({ ev, className = '' }: { ev: EventItem; className?: string }) {
  return (
    <div className={`artist ${className}`} style={{ ['--c1' as string]: ev.c1, ['--c2' as string]: ev.c2 }}>
      {ev.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="artist__img" src={ev.photo} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="artist__gen" aria-hidden>
          {ev.title}
        </span>
      )}
    </div>
  )
}
