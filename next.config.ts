import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export default function config(phase: string): NextConfig {
  const preview = phase === PHASE_DEVELOPMENT_SERVER && process.env.STKWISE_LRU_PREVIEW === '1'

  return {
    output: 'export',
    trailingSlash: true,
    agentRules: false,
    experimental: { agentUpgrade: false },
    devIndicators: preview ? false : undefined,
    basePath,
    assetPrefix: basePath ? `${basePath}/` : undefined,
    // Preview source stays outside the production route graph and its client payload.
    pageExtensions: preview ? ['preview.tsx', 'tsx', 'ts', 'jsx', 'js'] : undefined,
  }
}
