import { assetPath } from '@/lib/asset-path'
import { getArticleHeadings, slugifyHeading } from '@/lib/content'
import type { ComponentProps, ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'

function headingText(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map((child) => headingText(child)).join('')
  return ''
}

export function MdxContent({ source }: { source: string }) {
  const headings = getArticleHeadings(source)
  let headingIndex = 0
  const nextHeadingId = (children: ComponentProps<'h2'>['children']) => headings[headingIndex++]?.id ?? slugifyHeading(headingText(children))
  const components = {
    h2: (props: ComponentProps<'h2'>) => <h2 id={nextHeadingId(props.children)} className="prose-heading" {...props} />,
    h3: (props: ComponentProps<'h3'>) => <h3 id={nextHeadingId(props.children)} className="prose-subheading" {...props} />,
  p: (props: ComponentProps<'p'>) => <p className="prose-paragraph" {...props} />,
  ul: (props: ComponentProps<'ul'>) => <ul className="prose-list" {...props} />,
  ol: (props: ComponentProps<'ol'>) => <ol className="prose-list prose-list-ordered" {...props} />,
  blockquote: (props: ComponentProps<'blockquote'>) => <blockquote className="prose-quote" {...props} />,
  a: (props: ComponentProps<'a'>) => <a className="prose-link" {...props} />,
  img: (props: ComponentProps<'img'>) => <img className="prose-image" {...props} src={typeof props.src === 'string' ? assetPath(props.src) : props.src} alt={props.alt ?? ''} />,
  code: (props: ComponentProps<'code'>) => <code className="prose-code" {...props} />,
  }

  return (
    <div className="prose-content">
      <MDXRemote source={source} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
    </div>
  )
}
