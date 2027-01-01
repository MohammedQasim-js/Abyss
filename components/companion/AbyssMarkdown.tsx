'use client';

import * as React from 'react';
import Markdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';

const LINK_CLASS =
  'text-[#62c7d6] underline decoration-[#62c7d6]/40 underline-offset-2 transition-colors hover:text-[#8ad6e2]';

function safeHttpHref(href: unknown): string | undefined {
  if (typeof href !== 'string') return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    // Relative, malformed, or protocol-relative URLs are not made clickable.
  }
  return undefined;
}

/**
 * Renders assistant markdown with GFM tables, strict link protocol filtering,
 * safe KaTeX math, no raw HTML injection, and no automatic remote image loading.
 */
export default function AbyssMarkdown({ content }: { content: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[
        [rehypeKatex, { throwOnError: false, strict: 'ignore', trust: false }],
      ]}
      skipHtml
      components={{
        a: ({ href, children }) => {
          const safeHref = safeHttpHref(href);
          return safeHref ? (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              {children}
            </a>
          ) : (
            <span>{children}</span>
          );
        },
        img: ({ src, alt }) => {
          const safeSrc = safeHttpHref(src);
          const label =
            typeof alt === 'string' && alt.trim() ? alt.trim() : 'Image';
          if (!safeSrc) return <span>[{label}]</span>;
          return (
            <a
              href={safeSrc}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              [{label}]
            </a>
          );
        },
      }}
    >
      {content}
    </Markdown>
  );
}
