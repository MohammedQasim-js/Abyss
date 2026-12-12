import type { Metadata } from 'next';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { AbyssProvider } from '@/components/providers/AbyssProvider';
import AbyssShell from '@/components/layout/AbyssShell';
import './globals.css';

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
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sora:wght@400;600;700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#090B1B] text-[#F5F4FF] font-sans antialiased selection:bg-[#6D4AFF]/40 selection:text-[#F5F4FF]"
      >
        <AuthProvider>
          <AbyssProvider>
            <AbyssShell>{children}</AbyssShell>
          </AbyssProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
