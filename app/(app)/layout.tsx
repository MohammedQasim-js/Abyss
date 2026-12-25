import { AuthProvider } from '@/components/providers/AuthProvider';
import { AbyssProvider } from '@/components/providers/AbyssProvider';
import AbyssShell from '@/components/layout/AbyssShell';

/**
 * Layout for the interactive observatory application (Explorer, Physics Lab,
 * Journeys, Learning Hub, Progress, Settings, Auth and /app overview).
 * Public marketing pages (/, /privacy, /terms) sit outside this route group
 * and render without the application shell or client data providers.
 */
export default function ObservatoryAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AbyssProvider>
        <AbyssShell>{children}</AbyssShell>
      </AbyssProvider>
    </AuthProvider>
  );
}
