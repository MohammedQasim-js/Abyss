'use client';

import * as React from 'react';
import { Compass, ExternalLink, Satellite } from 'lucide-react';
import { NASA_EYES_CATALOG } from '@/lib/nasa/eyes';
import NasaApodCard from '@/components/nasa/NasaApodCard';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import { VisualBasisBadge } from '@/components/nasa/NasaStatusBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';

export default function ExplorerNasaHubSection() {
  const [activeTab, setActiveTab] = React.useState('exoplanets');

  return (
    <section
      aria-labelledby="nasa-data-hub-heading"
      className="atlas-panel space-y-6 p-5 sm:p-7 lg:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#f1e9d8]/12 pb-5">
        <div>
          <div className="atlas-kicker flex items-center gap-2 text-[#8ad6e2]">
            <Satellite className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Observational Archives &amp; Interactive NASA Missions</span>
          </div>
          <h2
            id="nasa-data-hub-heading"
            className="mt-3 font-display text-[clamp(1.7rem,2.7vw,2.3rem)] leading-[1.05] tracking-[-0.02em] text-[#f1e9d8]"
          >
            Live NASA Data Sources
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#96a1aa]">
            Query peer-reviewed exoplanet parameters from Caltech/IPAC, inspect NASA&apos;s
            Astronomy Picture of the Day, or open NASA Jet Propulsion Laboratory&apos;s 3D
            NASA Eyes environments — always distinguishing measured telemetry from
            illustrative models.
          </p>
        </div>
      </div>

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
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {NASA_EYES_CATALOG.map((item) => (
              <div
                key={item.id}
                className="group flex h-full flex-col justify-between gap-4 border border-[#f1e9d8]/12 bg-[#070b0f]/55 p-5 transition-colors hover:border-[#e3a64b]/40 sm:p-6"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.03em] text-[#e8be7e]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.sourceLabel}</span>
                    </span>
                    <VisualBasisBadge
                      basis="hybrid"
                      customLabel="Telemetry + 3D Visualization"
                    />
                  </div>
                  <h3 className="font-display text-xl leading-tight text-[#f1e9d8] transition-colors group-hover:text-[#e8be7e]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#96a1aa]">
                    {item.subtitle}
                  </p>
                  <p className="border-l-2 border-[#e3a64b]/50 bg-[#0b1015] px-3.5 py-2.5 text-xs leading-relaxed text-[#96a1aa]">
                    <span className="font-mono text-xs text-[#e9c48c]">
                      Visual Basis:{' '}
                    </span>
                    {item.visualNote}
                  </p>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="atlas-cta atlas-cta-outline w-fit"
                >
                  <span>Launch Interactive NASA App</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
