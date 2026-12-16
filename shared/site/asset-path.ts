/** Prefix public assets for project Pages without changing external URLs. */
export function assetPath(src: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  if (!src.startsWith('/') || src.startsWith('//') || !base || src === base || src.startsWith(`${base}/`)) return src
  return `${base}${src}`
}
