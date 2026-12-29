'use client';

import * as React from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const LINK_CLASS =
  'text-[#50C6E8] underline decoration-[#50C6E8]/40 underline-offset-2 transition-colors hover:text-[#7FD8F0]';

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
 * no raw HTML injection, and no automatic remote image loading.
 */
export default function AbyssMarkdown({ content }: { content: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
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
