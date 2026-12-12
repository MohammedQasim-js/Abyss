'use client';

import * as React from 'react';
import { Compass, ExternalLink, Satellite } from 'lucide-react';
import { NASA_EYES_CATALOG } from '@/lib/nasa/eyes';
import NasaApodCard from '@/components/nasa/NasaApodCard';
import NasaExoplanetPanel from '@/components/nasa/NasaExoplanetPanel';
import { VisualBasisBadge } from '@/components/nasa/NasaStatusBadge';
import { Card, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';

export default function ExplorerNasaHubSection() {
  const [activeTab, setActiveTab] = React.useState('exoplanets');

  return (
    <section
      aria-labelledby="nasa-data-hub-heading"
      className="space-y-4 border-t border-[#A5A7C4]/14 pt-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#50C6E8]">
            <Satellite className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Observational Archives &amp; Interactive NASA Missions</span>
          </div>
          <h2
            id="nasa-data-hub-heading"
            className="mt-1 font-display text-2xl font-semibold text-[#F5F4FF]"
          >
            Live NASA Data Sources
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#A5A7C4]">
            Query peer-reviewed exoplanet parameters from Caltech/IPAC, inspect NASA&apos;s
            Astronomy Picture of the Day, or open NASA Jet Propulsion Laboratory&apos;s 3D
            NASA Eyes environments—always distinguishing measured telemetry from illustrative models.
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {NASA_EYES_CATALOG.map((item) => (
              <Card
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A78BFA]">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.sourceLabel}</span>
                    </span>
                    <VisualBasisBadge
                      basis="hybrid"
                      customLabel="Telemetry + 3D Visualization"
                    />
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#F5F4FF]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A5A7C4]">
                    {item.subtitle}
                  </p>
                  <p className="rounded-lg border border-[#A5A7C4]/12 bg-[#090B1B] px-3 py-2 text-[11px] leading-relaxed text-[#A5A7C4]">
                    <span className="font-mono text-[#E5A952]">Visual Basis: </span>
                    {item.visualNote}
                  </p>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-3.5 text-xs font-medium text-[#A78BFA] transition-colors hover:bg-[#A78BFA]/22 hover:text-[#F5F4FF]"
                >
                  <span>Launch Interactive NASA App</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
