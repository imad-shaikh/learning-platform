import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { SiteHeader } from '@/shared/site/site-header'
import { LruGetPreview } from '@/features/lru-get-preview/preview'

export const metadata: Metadata = {
  title: 'LRU get(key) preview',
  robots: { index: false, follow: false },
}

function pythonSection(file: string, start: string, end: string) {
  return file.split(start)[1].split(end)[0].trimEnd().replace(/^ {4}/gm, '')
}

export default function LruGetPreviewPage() {
  const python = readFileSync(join(process.cwd(), 'features/lru-get-preview/lru_get.py'), 'utf8')
  return (
    <div data-reading-surface>
      <SiteHeader reading active="Learn" />
      <LruGetPreview stub={pythonSection(python, '    # Exercise\n', '    # End exercise')}
        tests={pythonSection(python, '    # Cases\n', '    # End cases')}
        download={`data:text/x-python;charset=utf-8,${encodeURIComponent(python)}`} />
    </div>
  )
}
