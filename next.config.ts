import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const publicURL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : 'http://localhost:3000')

const publicOrigin = (() => {
  try {
    return new URL(publicURL)
  } catch {
    return undefined
  }
})()

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${
    process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'"
  } https://www.googletagmanager.com`,
  "connect-src 'self' https: ws: wss:",
  "frame-src 'self' https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  'upgrade-insecure-requests',
].join('; ')

/* Pictures uploaded in the dashboard come back as full addresses on this
   site (/api/media/file/…). next/image refuses any address not listed here,
   and the page crashes, so the site's own address, with and without www.,
   is allowed for those files only (Emmi, 8 Dec) */
const mediaHosts = publicOrigin
  ? Array.from(
      new Set([
        publicOrigin.hostname,
        publicOrigin.hostname.startsWith('www.')
          ? publicOrigin.hostname.slice(4)
          : `www.${publicOrigin.hostname}`,
      ]),
    )
  : []

const nextConfig: NextConfig = {
  async redirects() {
    // One public address: send www to the bare domain.
    return [
      {
        has: [{ type: 'host', value: 'www.kassandrastanleyshostle.com' }],
        destination: 'https://kassandrastanleyshostle.com/:path*',
        permanent: true,
        source: '/:path*',
      },
    ]
  },
  images: {
    remotePatterns: mediaHosts.map((hostname) => ({
      protocol: (publicOrigin?.protocol.replace(':', '') || 'https') as 'http' | 'https',
      hostname,
      pathname: '/api/media/file/**',
    })),
  },
  async headers() {
    const securityHeaders = [
      { key: 'Content-Security-Policy', value: contentSecurityPolicy },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-DNS-Prefetch-Control', value: 'off' },
      { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
      { key: 'X-Robots-Tag', value: 'noai, noimageai' },
      { key: 'TDM-Reservation', value: '1' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ]
    if (publicOrigin?.protocol === 'https:') {
      securityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains',
      })
    }

    return [
      { headers: securityHeaders, source: '/:path*' },
      {
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
        source: '/admin/:path*',
      },
      {
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
        source: '/api/:path*',
      },
      {
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
        source: '/preview/:path*',
      },
    ]
  },
  poweredByHeader: false,
  /* No output: 'standalone' here. Railway starts the site with `pnpm start` (next start),
     which refuses to run a standalone build and exits, so the service kept restarting. */
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: { root: path.resolve(dirname) },
  typescript: { ignoreBuildErrors: true },
  enablePrerenderSourceMaps: false,
  experimental: {
    cpus: 2,
    serverActions: {
      allowedOrigins: publicOrigin ? [publicOrigin.host] : [],
    },
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
