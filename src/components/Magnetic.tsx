'use client'

import { useRef, type ReactNode, type ElementType } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

type Props = {
  children: ReactNode
  className?: string
  strength?: number
  as?: ElementType
  [k: string]: unknown
}

/** Element that leans toward the pointer. */
export function Magnetic({ children, className, strength = 0.35, as: Tag = 'a', ...rest }: Props) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const el = ref.current
      if (!el || window.matchMedia('(hover: none)').matches) return
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' })
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - (r.left + r.width / 2)) * strength)
        yTo((e.clientY - (r.top + r.height / 2)) * strength)
      }
      const leave = () => {
        xTo(0)
        yTo(0)
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      }
    },
    { scope: ref },
  )
  return (
    <Tag ref={ref} className={className} data-cursor="hover" {...rest}>
      {children}
    </Tag>
  )
}
