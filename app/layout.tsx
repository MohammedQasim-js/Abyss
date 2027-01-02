import type { Metadata, Viewport } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';

// Every document receives a per-request CSP nonce from middleware.ts. Static
// prerendering would freeze scripts without that nonce and break hydration, so
// all routes render dynamically per request.
export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'ABYSS — Learn the depths of the Universe',
  description:
    'An interactive digital observatory combining 3D cosmic exploration, deterministic astrophysics simulations, guided space journeys, and an AI learning companion.',
  openGraph: {
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'Explore celestial systems in 3D, run deterministic astrophysics simulations, follow guided space journeys, and deepen your understanding with an AI learning companion.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'Interactive 3D digital observatory, physics lab, guided cosmic journeys, and structured astronomy learning.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Fragment+Mono&family=Libre+Caslon+Display&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#0b0f14] font-sans text-[#f1e9d8] antialiased selection:bg-[#e3a64b]/35 selection:text-[#f1e9d8]"
      >
        {children}
      </body>
    </html>
  );
}
