'use client';

import * as React from 'react';
import { Compass, ExternalLink, Satellite } from 'lucide-react';
import { NASA_EYES_CATALOG } from '@/lib/nasa/eyes';
import NasaApodCard from '@/components/nasa/NasaApodCard';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import { VisualBasisBadge } from '@/components/nasa/NasaStatusBadge';
import { Card, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';

export default function ExplorerNasaHubSection() {
  const [activeTab, setActiveTab] = React.useState('exoplanets');

  return (
    <section
      aria-labelledby="nasa-data-hub-heading"
      className="abyss-card relative isolate space-y-6 overflow-hidden rounded-[4px] p-5 sm:p-7 lg:p-8"
    >
      {/* Ambient depth washes */}
      <div
        aria-hidden="true"
        className="abyss-animate-glow pointer-events-none absolute -top-28 -right-20 -z-10 h-72 w-72 rounded-full bg-[#e3a64b]/16 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-16 -z-10 h-64 w-64 rounded-full bg-[#62c7d6]/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60"
      />

      <Reveal className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <div className="abyss-eyebrow flex items-center gap-2">
            <Satellite className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Observational Archives &amp; Interactive NASA Missions</span>
          </div>
          <h2
            id="nasa-data-hub-heading"
            className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.15rem)] leading-tight font-semibold tracking-[-0.02em] text-[#f1e9d8]"
          >
            Live NASA Data Sources
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#96a1aa]">
            Query peer-reviewed exoplanet parameters from Caltech/IPAC, inspect NASA&apos;s
            Astronomy Picture of the Day, or open NASA Jet Propulsion Laboratory&apos;s 3D
            NASA Eyes environments—always distinguishing measured telemetry from illustrative models.
          </p>
        </div>
      </Reveal>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList label="NASA data sources">
          <TabsTrigger value="exoplanets">NASA Exoplanet Archive</TabsTrigger>
          <TabsTrigger value="apod">NASA APOD Spotlight</TabsTrigger>
          <TabsTrigger value="eyes">NASA Eyes 3D Suite</TabsTrigger>
        </TabsList>

        <TabsContent value="exoplanets">
          <NasaExoplanetPanel />
        </TabsContent>

        <TabsContent value="apod">
          <NasaApodCard />
        </TabsContent>

        <TabsContent value="eyes">
          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {NASA_EYES_CATALOG.map((item) => (
              <StaggerItem key={item.id} className="h-full">
                <Card className="abyss-card-hover group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[4px] p-5 sm:p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-[#e3a64b]/10 blur-[70px] transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div className="relative space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-[#e8be7e]">
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.sourceLabel}</span>
                      </span>
                      <VisualBasisBadge
                        basis="hybrid"
                        customLabel="Telemetry + 3D Visualization"
                      />
                    </div>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#96a1aa]">
                      {item.subtitle}
                    </p>
                    <p className="abyss-neumo-inset rounded-[4px] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#96a1aa]">
                      <span className="font-mono text-[#e9c48c]">Visual Basis: </span>
                      {item.visualNote}
                    </p>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="abyss-neumo abyss-neumo-hover relative inline-flex h-10 w-fit items-center gap-1.5 rounded-[4px] px-4 text-xs font-semibold text-[#f1e9d8] hover:text-white"
                  >
                    <span>Launch Interactive NASA App</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                  </a>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </TabsContent>
      </Tabs>
    </section>
  );
}
