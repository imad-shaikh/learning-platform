import { assetPath } from '@/lib/asset-path'
import type { ComponentProps } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'

const components = {
  h2: (props: ComponentProps<'h2'>) => <h2 className="prose-heading" {...props} />,
  h3: (props: ComponentProps<'h3'>) => <h3 className="prose-subheading" {...props} />,
  p: (props: ComponentProps<'p'>) => <p className="prose-paragraph" {...props} />,
  ul: (props: ComponentProps<'ul'>) => <ul className="prose-list" {...props} />,
  ol: (props: ComponentProps<'ol'>) => <ol className="prose-list prose-list-ordered" {...props} />,
  blockquote: (props: ComponentProps<'blockquote'>) => <blockquote className="prose-quote" {...props} />,
  a: (props: ComponentProps<'a'>) => <a className="prose-link" {...props} />,
  img: (props: ComponentProps<'img'>) => <img className="prose-image" {...props} src={typeof props.src === 'string' ? assetPath(props.src) : props.src} alt={props.alt ?? ''} />,
  code: (props: ComponentProps<'code'>) => <code className="prose-code" {...props} />,
}

export function MdxContent({ source }: { source: string }) {
  return (
    <div className="prose-content">
      <MDXRemote source={source} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
    </div>
  )
}
