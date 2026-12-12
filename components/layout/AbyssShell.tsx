'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import {
  Atom,
  BarChart3,
  BookOpen,
  CloudUpload,
  Compass,
  LogIn,
  Menu,
  MessageSquare,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  getActiveNavItem,
  isNavItemActive,
  NAV_ITEMS,
  type NavIconKey,
} from '@/lib/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { Button, Tooltip } from '@/components/ui';
import CompanionPanel from '@/components/companion/CompanionPanel';
import { cn } from '@/lib/utils';

import { DEFAULT_ABYSS_SUGGESTED_PROMPTS } from '@/lib/ai/abyss-ai';
import type { ModuleId } from '@/lib/types';

const NAV_ICON_MAP: Record<NavIconKey, React.ComponentType<{ className?: string }>> = {
  overview: Compass,
  explorer: Orbit,
  physics: Atom,
  journeys: Route,
  learning: BookOpen,
  progress: BarChart3,
  settings: Settings,
};

const MOBILE_BOTTOM_IDS: NavIconKey[] = ['overview', 'explorer', 'physics', 'journeys'];

function getModuleFromPathname(pathname: string): ModuleId {
  if (pathname.startsWith('/physics-lab')) return 'physics';
  if (pathname.startsWith('/journeys')) return 'journeys';
  if (pathname.startsWith('/learning')) return 'hub';
  return 'explorer';
}

export default function AbyssShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { user, profile } = useAuth();
  const {
    settings,
    updateSettings,
    setLearningDifficulty,
    setRouteFallbackContext,
    pendingGuestMigration,
    guestMigrationLoading,
    migrateGuestProgress,
    dismissGuestMigration,
    companionOpen,
    companionContext,
    companionMessages,
    companionLoading,
    companionError,
    companionStatus,
    companionDemoMode,
    canRetryLastMessage,
    chatSessions,
    activeChatSessionId,
    chatSessionsLoading,
    selectChatSession,
    startNewChatSession,
    deleteChatSession,
    setCompanionDemoMode,
    enableDemoAndRetry,
    openCompanion,
    closeCompanion,
    sendCompanionMessage,
    retryLastCompanionMessage,
    clearCompanionMessages,
  } = useAbyss();

  const [mobileMenuPathname, setMobileMenuPathname] = React.useState<string | null>(null);
  const mobileMenuOpen = mobileMenuPathname === pathname;

  const setMobileMenuOpen = React.useCallback(
    (open: boolean) => {
      setMobileMenuPathname(open ? pathname : null);
    },
    [pathname]
  );

  const activeNav = getActiveNavItem(pathname);
  const isAuthRoute = pathname.startsWith('/auth');
  const headerSectionLabel = isAuthRoute ? 'Account' : activeNav.label;
  const headerSectionSubtitle = isAuthRoute
    ? 'Sign In & Cross-Device Sync'
    : activeNav.sectionSubtitle;
  const signInHref = isAuthRoute ? '/auth' : `/auth?next=${encodeURIComponent(pathname)}`;
  const isFullBleedExplorer = false;
  const collapsed = settings.sidebarCollapsed;
  const displayName = profile?.display_name || settings.observerName || user?.email?.split('@')[0] || 'Account';

  React.useEffect(() => {
    setRouteFallbackContext({
      sourceModule: getModuleFromPathname(pathname),
      currentPage: pathname,
      title: `${activeNav.label} — ${activeNav.sectionSubtitle}`,
      summary: `The learner is currently browsing the ${activeNav.label} section (${pathname}) of ABYSS.`,
      scientificFacts: [],
      suggestedPrompts: [...DEFAULT_ABYSS_SUGGESTED_PROMPTS],
    });
  }, [pathname, activeNav.label, activeNav.sectionSubtitle, setRouteFallbackContext]);

  React.useEffect(() => {
    if (!mobileMenuOpen && !companionOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileMenuOpen) setMobileMenuPathname(null);
        if (companionOpen) closeCompanion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, companionOpen, closeCompanion]);

  const toggleSidebar = () => {
    updateSettings({ sidebarCollapsed: !collapsed });
  };

  return (
    <div className="flex min-h-screen w-full bg-[#090B1B] text-[#F5F4FF]">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-label="Primary Observatory Sidebar"
        data-collapsed={collapsed ? 'true' : 'false'}
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 sticky top-0 h-screen border-r border-[#A5A7C4]/14 bg-[#0D1023] transition-[width] duration-200 ease-out z-30',
          collapsed ? 'w-[76px]' : 'w-60'
        )}
      >
        {/* Brand & Collapse Header */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-[#A5A7C4]/12',
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          )}
        >
          <Link
            href="/"
            aria-label="ABYSS Home"
            className="flex items-center gap-2.5 text-[#F5F4FF] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#6D4AFF]/45 bg-[#6D4AFF]/15 text-[#A78BFA] shrink-0">
              <Orbit className="h-4 w-4" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="font-display text-base font-bold tracking-[0.2em] text-[#F5F4FF]">
                ABYSS
              </span>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="rounded-lg p-1.5 text-[#A5A7C4] transition-colors hover:bg-[#17182B] hover:text-[#F5F4FF]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICON_MAP[item.id];
              const active = isNavItemActive(pathname, item.href);

              const linkNode = (
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  className={cn(
                    'group flex items-center gap-3 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap',
                    collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                    active
                      ? 'bg-[#6D4AFF]/18 text-[#F5F4FF] border border-[#6D4AFF]/40'
                      : 'text-[#A5A7C4] border border-transparent hover:bg-[#17182B] hover:text-[#F5F4FF]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      active
                        ? 'text-[#A78BFA]'
                        : 'text-[#A5A7C4] group-hover:text-[#F5F4FF]'
                    )}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );

              return (
                <li key={item.id}>
                  {collapsed ? (
                    <Tooltip content={item.label} side="right">
                      {linkNode}
                    </Tooltip>
                  ) : (
                    linkNode
                  )}
                </li>
              );
            })}
          </ul>

          {/* Persistent AI Learning Companion Entry inside Sidebar Rail */}
          <div className="mt-5 border-t border-[#A5A7C4]/12 pt-4">
            {collapsed ? (
              <div className="space-y-2">
                <Tooltip content="Ask AI Companion" side="right">
                  <button
                    type="button"
                    onClick={() => openCompanion()}
                    aria-label="Open AI Learning Companion"
                    className="flex w-full items-center justify-center rounded-lg border border-[#6D4AFF]/40 bg-[#6D4AFF]/15 p-2.5 text-[#A78BFA] transition-colors hover:bg-[#6D4AFF] hover:text-[#F5F4FF]"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip content="Expand sidebar" side="right">
                  <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label="Expand sidebar"
                    className="flex w-full items-center justify-center rounded-lg p-2 text-[#A5A7C4] transition-colors hover:bg-[#17182B] hover:text-[#F5F4FF]"
                  >
                    <PanelLeftOpen className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openCompanion()}
                className="flex w-full items-center gap-3 rounded-xl border border-[#A5A7C4]/16 bg-[#17182B] px-3.5 py-3 text-left transition-colors hover:border-[#6D4AFF]/60 hover:bg-[#1C1E35]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#6D4AFF]/20 text-[#A78BFA]">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-[#F5F4FF]">
                    AI Companion
                  </span>
                  <span className="block truncate text-[11px] text-[#A5A7C4]">
                    Ask astronomy questions
                  </span>
                </span>
              </button>
            )}
          </div>
        </nav>
      </aside>

      {/* Main Column: Top Header + Content + Footer */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation / Header Area */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[#A5A7C4]/14 bg-[#090B1B]/95 px-4 backdrop-blur-md lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A5A7C4]/20 bg-[#101329] text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] lg:hidden shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Mobile Brand Mark */}
            <Link
              href="/"
              className="font-display text-sm font-bold tracking-[0.2em] text-[#F5F4FF] lg:hidden whitespace-nowrap shrink-0"
            >
              ABYSS
            </Link>

            {/* Desktop Current Section Context */}
            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <span className="font-display text-sm font-semibold text-[#F5F4FF] whitespace-nowrap">
                {headerSectionLabel}
              </span>
              <span aria-hidden="true" className="text-[#A5A7C4]/40">
                /
              </span>
              <span className="truncate text-xs text-[#A5A7C4]">
                {headerSectionSubtitle}
              </span>
            </div>
          </div>

          {/* Account Status + Persistent AI Learning Companion Entry Point */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <Link
                href="/settings"
                data-testid="header-account-link"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#101329] px-2.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/60 whitespace-nowrap"
              >
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#6D4AFF]/25 text-[#A78BFA]">
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={displayName}
                      fill
                      sizes="20px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  ) : (
                    <UserIcon className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">{displayName}</span>
              </Link>
            ) : (
              <Link
                href={signInHref}
                data-testid="header-signin-link"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/22 bg-[#101329] px-3 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#17182B] whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => openCompanion()}
              aria-label="Open AI Learning Companion"
              className="h-9 px-3.5 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Ask Companion</span>
              <span className="sm:hidden">AI</span>
            </Button>
          </div>
        </header>

        {/* Dismissible Guest-to-Account Migration Banner */}
        {user && pendingGuestMigration && pathname !== '/settings' && (
          <div className="border-b border-[#50C6E8]/25 bg-[#111734] px-4 py-2.5 lg:px-8">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-[#F5F4FF]">
                You have local guest progress ready to merge into your Supabase account.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={guestMigrationLoading}
                  onClick={() => void migrateGuestProgress()}
                  className="h-7 px-2.5 text-[11px]"
                >
                  <CloudUpload className="h-3 w-3" aria-hidden="true" />
                  <span>Merge Progress</span>
                </Button>
                <button
                  type="button"
                  onClick={dismissGuestMigration}
                  className="rounded px-2 py-1 text-[11px] text-[#A5A7C4] hover:text-[#F5F4FF]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main
          id="main-content"
          className={cn(
            'flex-1',
            !isFullBleedExplorer && 'pb-20 lg:pb-12'
          )}
        >
          <motion.div
            key={pathname}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: settings.reducedMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>

        {/* Quiet Observatory Footer */}
        {!isFullBleedExplorer && (
          <footer className="mb-14 border-t border-[#A5A7C4]/12 bg-[#090B1B] py-6 lg:mb-0">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-2 px-4 text-xs text-[#A5A7C4] sm:flex-row sm:items-center sm:px-6 lg:px-8">
              <p className="font-display font-semibold tracking-[0.16em] text-[#F5F4FF]">
                ABYSS
                <span className="ml-3 font-sans font-normal tracking-normal text-[#A5A7C4]">
                  Learn the depths of the Universe.
                </span>
              </p>
              <p>
                Observational references: NASA JPL · NASA Exoplanet Archive · ESA · Event Horizon Telescope
              </p>
            </div>
          </footer>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed right-0 bottom-0 left-0 z-30 flex h-14 items-center justify-around border-t border-[#A5A7C4]/16 bg-[#0D1023]/98 px-2 lg:hidden"
      >
        {MOBILE_BOTTOM_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = NAV_ICON_MAP[item.id];
          const active = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors',
                active ? 'text-[#A78BFA]' : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="More navigation sections"
          className="flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div
            className="fixed inset-0 bg-[#090B1B]/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-[#A5A7C4]/18 bg-[#0D1023] shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-[#A5A7C4]/14 px-5">
              <span className="flex items-center gap-2.5 font-display text-sm font-bold tracking-[0.2em] text-[#F5F4FF]">
                <Orbit className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                ABYSS
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] p-1.5 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="All Sections" className="flex-1 overflow-y-auto px-3 py-4">
              <ul className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = NAV_ICON_MAP[item.id];
                  const active = isNavItemActive(pathname, item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                          active
                            ? 'border border-[#6D4AFF]/40 bg-[#6D4AFF]/18 text-[#F5F4FF]'
                            : 'border border-transparent text-[#A5A7C4] hover:bg-[#17182B] hover:text-[#F5F4FF]'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-[#A78BFA]' : 'text-[#A5A7C4]'
                          )}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-2 border-t border-[#A5A7C4]/14 p-4">
              <Link
                href={user ? '/settings' : '/auth'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#A5A7C4]/22 bg-[#17182B] px-3 py-2 text-xs font-medium text-[#F5F4FF] hover:border-[#6D4AFF]"
              >
                {user ? (
                  <>
                    <UserIcon className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <span>{displayName}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                    <span>Sign In to Sync Progress</span>
                  </>
                )}
              </Link>

              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openCompanion();
                }}
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Open AI Companion
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Slide-Over AI Learning Companion Drawer */}
      {companionOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ABYSS AI Learning Companion Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-[#090B1B]/72"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCompanion();
          }}
        >
          <div className="h-full w-full max-w-md border-l border-[#A5A7C4]/20 shadow-2xl">
            <CompanionPanel
              mode="drawer"
              context={companionContext}
              messages={companionMessages}
              onSendMessage={sendCompanionMessage}
              onRetryLastMessage={retryLastCompanionMessage}
              onClearMessages={clearCompanionMessages}
              onCloseDrawer={closeCompanion}
              isLoading={companionLoading}
              error={companionError}
              canRetry={canRetryLastMessage}
              difficulty={settings.learningDifficulty}
              onChangeDifficulty={setLearningDifficulty}
              serviceStatus={companionStatus}
              demoModeEnabled={companionDemoMode}
              onToggleDemoMode={setCompanionDemoMode}
              onEnableDemoAndRetry={enableDemoAndRetry}
              isAuthenticated={Boolean(user)}
              chatSessions={chatSessions}
              activeChatSessionId={activeChatSessionId}
              chatSessionsLoading={chatSessionsLoading}
              onSelectChatSession={selectChatSession}
              onStartNewChatSession={startNewChatSession}
              onDeleteChatSession={deleteChatSession}
            />
          </div>
        </div>
      )}
    </div>
  );
}
