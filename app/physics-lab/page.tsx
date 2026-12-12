'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PhysicsLabLanding from '@/components/physics/PhysicsLabLanding';
import PhysicsLabView from '@/components/physics/PhysicsLabView';
import { useAbyss } from '@/components/providers/AbyssProvider';
import type { PhysicsLabId } from '@/lib/types';

const VALID_LABS: readonly PhysicsLabId[] = [
  'orbital',
  'lensing',
  'relativity',
  'stellar',
];

function PhysicsLabPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { incrementSimulations, openCompanion, setPageContext } = useAbyss();

  const paramLab = searchParams.get('lab') as PhysicsLabId | null;
  const paramPreset = searchParams.get('preset');

  const activeLabId: PhysicsLabId | null =
    paramLab && VALID_LABS.includes(paramLab) ? paramLab : null;

  const handleLaunchSimulation = (labId: PhysicsLabId) => {
    incrementSimulations();
    router.push(`/physics-lab?lab=${labId}`);
  };

  const handleBackToLanding = () => {
    router.push('/physics-lab');
  };

  if (!activeLabId) {
    return <PhysicsLabLanding onLaunchSimulation={handleLaunchSimulation} />;
  }

  return (
    <PhysicsLabView
      key={`${activeLabId}-${paramPreset ?? 'default'}`}
      activeLabId={activeLabId}
      initialPresetId={paramPreset}
      onBackToLanding={handleBackToLanding}
      onChangeLab={handleLaunchSimulation}
      onSimulationInteract={incrementSimulations}
      onAskCompanion={(ctx) => openCompanion(ctx)}
      onSyncContext={setPageContext}
    />
  );
}

export default function PhysicsLabPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-[1320px] px-4 py-12 text-sm text-[#A5A7C4] sm:px-6 lg:px-8">
          Loading Physics Lab...
        </div>
      }
    >
      <PhysicsLabPageContent />
    </React.Suspense>
  );
}
