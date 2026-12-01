/**
 * Thin tracking layer. GA4 and Meta Pixel load only when NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID are set
 * (see components/Analytics.tsx). Without them every call is a no-op.
 *
 *  evento do site            GA4               Meta
 *  ver página de evento      view_item         ViewContent
 *  clique em ingresso        begin_checkout    InitiateCheckout
 *  clique em WhatsApp        contact           Contact
 *  form de aniversário       generate_lead     Lead
 *  entrar na lista           sign_up           CompleteRegistration
 */
type Params = Record<string, string | number | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...a: unknown[]) => void
    fbq?: (...a: unknown[]) => void
  }
}

export const track = (ga: string, meta: string | null, params: Params = {}) => {
  if (typeof window === 'undefined') return
  try {
    window.gtag?.('event', ga, params)
    if (meta) window.fbq?.('track', meta, params)
  } catch {
    /* never break the page for analytics */
  }
}
