'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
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

interface PhysicsLabPageClientProps {
  initialLab?: string | null;
  initialPreset?: string | null;
}

export default function PhysicsLabPageClient({
  initialLab = null,
  initialPreset = null,
}: PhysicsLabPageClientProps) {
  const router = useRouter();
  const { incrementSimulations, openCompanion, setPageContext } = useAbyss();

  const activeLabId: PhysicsLabId | null =
    initialLab && (VALID_LABS as readonly string[]).includes(initialLab)
      ? (initialLab as PhysicsLabId)
      : null;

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
      key={`${activeLabId}-${initialPreset ?? 'default'}`}
      activeLabId={activeLabId}
      initialPresetId={initialPreset ?? undefined}
      onBackToLanding={handleBackToLanding}
      onChangeLab={handleLaunchSimulation}
      onSimulationInteract={incrementSimulations}
      onAskCompanion={(ctx) => openCompanion(ctx)}
      onSyncContext={setPageContext}
    />
  );
}
