import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: false, // the WebGL scene and GSAP timelines are not StrictMode-double-mount safe
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [
      {
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default config
