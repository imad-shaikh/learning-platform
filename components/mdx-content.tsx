import { assetPath } from '@/lib/asset-path'
import { getArticleHeadings, slugifyHeading } from '@/lib/content'
import { sitePath } from '@/lib/site'
import { CachingFormulas } from './lesson-formulas'
import { LessonActivity, LessonSolution, LessonWorkedExample } from './lesson-insets'
import type { ComponentProps, ComponentType, ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'

function headingText(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map((child) => headingText(child)).join('')
  return ''
}

export function MdxContent({ source, anchorPrefix = '', referenceArticleId, examples }: {
  source: string
  anchorPrefix?: string
  referenceArticleId?: string
  examples?: Record<string, ComponentType>
}) {
  const headings = getArticleHeadings(source)
  let headingIndex = 0
  const nextHeadingId = ({ children, id }: ComponentProps<'h2'>) => {
    const generatedId = headings[headingIndex++]?.id ?? slugifyHeading(headingText(children))
    return `${anchorPrefix}${id ?? generatedId}`
  }
  const referenceUrl = (url: string) => {
    if (!referenceArticleId || url.startsWith(`#${anchorPrefix}`)) return url
    if (url.startsWith('/') || /^[a-z][a-z\d+.-]*:/i.test(url)) return assetPath(url)
    const { pathname, search, hash } = new URL(url, sitePath(`/learn/${referenceArticleId}/`))
    return `${pathname}${search}${hash}`
  }
  const components = {
    LessonActivity,
    LessonWorkedExample,
    LessonSolution,
    ...(referenceArticleId === '019' && { CachingFormulas: () => <CachingFormulas canonical={false} /> }),
    ...examples,
    h2: (props: ComponentProps<'h2'>) => <h2 tabIndex={-1} className="prose-heading" {...props} id={nextHeadingId(props)} />,
    h3: (props: ComponentProps<'h3'>) => <h3 tabIndex={-1} className="prose-subheading" {...props} id={nextHeadingId(props)} />,
    p: (props: ComponentProps<'p'>) => <p className="prose-paragraph" {...props} />,
    ul: (props: ComponentProps<'ul'>) => <ul className="prose-list" {...props} />,
    ol: (props: ComponentProps<'ol'>) => <ol className="prose-list prose-list-ordered" {...props} />,
    blockquote: (props: ComponentProps<'blockquote'>) => <blockquote className="prose-quote" {...props} />,
    a: (props: ComponentProps<'a'>) => <a className="prose-link" {...props} href={props.href ? referenceUrl(props.href) : props.href} />,
    img: (props: ComponentProps<'img'>) => <img className="prose-image" {...props} src={typeof props.src === 'string' ? assetPath(referenceUrl(props.src)) : props.src} alt={props.alt ?? ''} />,
    code: (props: ComponentProps<'code'>) => <code className="prose-code" {...props} />,
  }

  return (
    <div className="prose-content">
      <MDXRemote source={source} components={components} options={{ mdxOptions: {
        remarkPlugins: [remarkGfm],
        remarkRehypeOptions: anchorPrefix ? { clobberPrefix: anchorPrefix } : undefined,
      } }} />
    </div>
  )
}
