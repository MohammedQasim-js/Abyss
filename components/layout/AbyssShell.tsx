'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Sparkles,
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
import {
  AmbientLiquid,
  Button,
  GlassNavigation,
  GlassPanel,
  Tooltip,
} from '@/components/ui';
import { PageTransition } from '@/components/motion/PageTransition';
import { useDialogFocus } from '@/components/ui/useDialogFocus';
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
  const mobileDrawerRef = React.useRef<HTMLDivElement | null>(null);
  const companionDrawerRef = React.useRef<HTMLDivElement | null>(null);

  const setMobileMenuOpen = React.useCallback(
    (open: boolean) => {
      setMobileMenuPathname(open ? pathname : null);
    },
    [pathname]
  );
  const closeMobileMenu = React.useCallback(() => setMobileMenuPathname(null), []);

  useDialogFocus(mobileMenuOpen, mobileDrawerRef, closeMobileMenu);
  useDialogFocus(companionOpen, companionDrawerRef, closeCompanion);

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

  // Deep link support from the public landing page: /app?companion=open[&prompt=...]
  // opens the real AI Learning Companion drawer and optionally asks a question in it.
  const companionDeepLinkHandledRef = React.useRef(false);
  React.useEffect(() => {
    if (companionDeepLinkHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('companion') !== 'open') return;
    companionDeepLinkHandledRef.current = true;

    const rawPrompt = params.get('prompt');
    const prompt = rawPrompt ? rawPrompt.trim().slice(0, 600) : undefined;

    params.delete('companion');
    params.delete('prompt');
    const remainingQuery = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${pathname}${remainingQuery ? `?${remainingQuery}` : ''}${window.location.hash}`
    );

    if (prompt) {
      openCompanion(
        {
          sourceModule: 'explorer',
          title: 'Ask Abyss AI',
          summary: 'A question from the ABYSS landing page.',
          scientificFacts: [
            'Abyss AI answers are grounded in contextual astronomy explanations.',
          ],
          suggestedPrompts: [prompt, ...DEFAULT_ABYSS_SUGGESTED_PROMPTS].slice(0, 5),
        },
        prompt
      );
    } else {
      openCompanion();
    }
  }, [openCompanion, pathname]);

  const toggleSidebar = () => {
    updateSettings({ sidebarCollapsed: !collapsed });
  };

  return (
    <div className="relative z-10 flex min-h-screen w-full text-[#F5F4FF]">
      <AmbientLiquid variant="page" className="-z-10 opacity-60" />

      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="abyss-liquid fixed top-3 left-3 z-[70] -translate-y-24 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5F4FF] shadow-lg transition-transform duration-200 focus:translate-y-0"
      >
        Skip to main content
      </a>

      {/* Desktop Collapsible Left Sidebar */}
      <GlassNavigation
        as="aside"
        variant="sidebar"
        aria-label="Primary Observatory Sidebar"
        data-collapsed={collapsed ? 'true' : 'false'}
        className={cn(
          'sticky top-0 z-30 hidden h-screen shrink-0 flex-col transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:flex',
          collapsed ? 'w-[80px]' : 'w-[248px]'
        )}
      >
        {/* Right Edge Light Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#A78BFA]/35 to-transparent"
        />

        {/* Brand & Collapse Header */}
        <div
          className={cn(
            'flex h-[72px] items-center border-b border-[#A5A7C4]/10',
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          )}
        >
          <Link
            href="/app"
            aria-label="ABYSS Observatory Home"
            className="group flex shrink-0 items-center gap-3 whitespace-nowrap text-[#F5F4FF]"
          >
            <span className="abyss-liquid relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-white transition-transform duration-300 group-hover:scale-105">
              <Orbit className="h-[18px] w-[18px]" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#50C6E8] shadow-[0_0_10px_2px_rgba(80,198,232,0.65)]"
              />
            </span>
            {!collapsed && (
              <span className="flex flex-col">
                <span className="font-display text-[17px] leading-none font-bold tracking-[0.26em] text-[#F5F4FF]">
                  ABYSS
                </span>
                <span className="mt-1.5 font-mono text-[9px] leading-none tracking-[0.28em] text-[#A5A7C4]/80 uppercase">
                  Digital Observatory
                </span>
              </span>
            )}
          </Link>

          {!collapsed && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="h-8 w-8 rounded-[10px] text-[#A5A7C4] hover:text-[#F5F4FF]"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="flex-1 overflow-y-auto px-3 py-4">
          {!collapsed && (
            <p className="px-3 pb-2 font-mono text-[10px] tracking-[0.22em] text-[#A5A7C4]/65 uppercase">
              Observatory
            </p>
          )}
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
                    'group relative flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap',
                    collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                    active
                      ? 'border border-[#A78BFA]/25 bg-gradient-to-r from-[#6D4AFF]/32 via-[#6D4AFF]/12 to-transparent text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_28px_-18px_rgba(109,74,255,0.95)]'
                      : 'border border-transparent text-[#A5A7C4] hover:border-[#A5A7C4]/10 hover:bg-[#17182B]/60 hover:text-[#F5F4FF]'
                  )}
                >
                  {active && !collapsed && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-[#A78BFA] to-[#50C6E8] shadow-[0_0_10px_rgba(167,139,250,0.8)]"
                    />
                  )}
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px] shrink-0 transition-colors',
                      active
                        ? 'text-[#C4B5FD]'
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
          <div className="mt-6 border-t border-[#A5A7C4]/10 pt-4">
            {collapsed ? (
              <div className="space-y-2">
                <Tooltip content="Ask AI Companion" side="right">
                  <Button
                    type="button"
                    variant="primary"
                    size="icon"
                    onClick={() => openCompanion()}
                    aria-label="Open AI Learning Companion"
                    className="w-full"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Tooltip>
                <Tooltip content="Expand sidebar" side="right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleSidebar}
                    aria-label="Expand sidebar"
                    className="w-full text-[#A5A7C4] hover:text-[#F5F4FF]"
                  >
                    <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Tooltip>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openCompanion()}
                className="abyss-card abyss-card-hover group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3 text-left"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-8 -right-6 h-20 w-20 rounded-full bg-[#6D4AFF]/25 blur-2xl"
                />
                <span className="abyss-liquid relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-[#F5F4FF]">
                    AI Companion
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#A5A7C4]">
                    Ask astronomy questions
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="relative h-1.5 w-1.5 shrink-0 rounded-full bg-[#50C6E8] shadow-[0_0_8px_1px_rgba(80,198,232,0.7)]"
                />
              </button>
            )}
          </div>
        </nav>
      </GlassNavigation>

      {/* Main Column: Top Header + Content + Footer */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Top Navigation / Header Area */}
        <GlassNavigation
          as="header"
          variant="bar"
          className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 px-4 lg:px-8"
        >
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="h-9 w-9 shrink-0 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>

            {/* Mobile Brand Mark */}
            <Link
              href="/app"
              aria-current={pathname === '/app' ? 'page' : undefined}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap lg:hidden"
            >
              <span className="abyss-liquid flex h-7 w-7 items-center justify-center rounded-lg text-white">
                <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-bold tracking-[0.22em] text-[#F5F4FF]">
                ABYSS
              </span>
            </Link>

            {/* Desktop Current Section Context */}
            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <span className="font-display text-sm font-semibold tracking-[-0.01em] text-[#F5F4FF] whitespace-nowrap">
                {headerSectionLabel}
              </span>
              <span aria-hidden="true" className="text-[#A5A7C4]/35">
                /
              </span>
              <span className="truncate text-xs text-[#A5A7C4]">
                {headerSectionSubtitle}
              </span>
            </div>
          </div>

          {/* Account Status + Persistent AI Learning Companion Entry Point */}
          <div className="flex shrink-0 items-center gap-2.5">
            {user ? (
              <Link
                href="/settings"
                data-testid="header-account-link"
                className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-2 rounded-xl px-2.5 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
              >
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#6D4AFF]/50 to-[#50C6E8]/35 text-[#F5F4FF] ring-1 ring-[#A78BFA]/40">
                  {profile?.avatar_url ? (
                    <Image
                      src={profile.avatar_url}
                      alt={displayName}
                      fill
                      sizes="24px"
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
                className="abyss-neumo abyss-neumo-hover inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium whitespace-nowrap text-[#F5F4FF]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <Button
              variant="primary"
              size="md"
              onClick={() => openCompanion()}
              aria-label="Open AI Learning Companion"
              className="h-10 px-4 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Ask Companion</span>
              <span className="sm:hidden">AI</span>
            </Button>
          </div>
        </GlassNavigation>

        {/* Dismissible Guest-to-Account Migration Banner */}
        {user && pendingGuestMigration && pathname !== '/settings' && (
          <div className="border-b border-[#50C6E8]/20 bg-[#50C6E8]/[0.06] px-4 py-2.5 backdrop-blur-md lg:px-8">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-xs">
              <p className="flex items-center gap-2 text-[#F5F4FF]">
                <Sparkles className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
                You have local guest progress ready to merge into your Supabase account.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={guestMigrationLoading}
                  onClick={() => void migrateGuestProgress()}
                  className="h-8 px-3 text-[11px]"
                >
                  <CloudUpload className="h-3 w-3" aria-hidden="true" />
                  <span>Merge Progress</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={dismissGuestMigration}
                  className="h-8 px-2.5 text-[11px] text-[#A5A7C4]"
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main
          id="main-content"
          className={cn(
            'flex-1',
            !isFullBleedExplorer && 'pb-24 lg:pb-12'
          )}
        >
          <PageTransition
            disabled={settings.reducedMotion}
            className="min-h-full"
          >
            {children}
          </PageTransition>
        </main>

        {/* Quiet Observatory Footer */}
        {!isFullBleedExplorer && (
          <footer className="mb-20 border-t border-[#A5A7C4]/10 bg-[#090B1B]/45 py-7 backdrop-blur-xl lg:mb-0">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-4 text-xs text-[#A5A7C4] sm:flex-row sm:items-center sm:px-6 lg:px-8">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="flex items-center gap-2 font-display font-bold tracking-[0.22em] text-[#F5F4FF]">
                  <span className="abyss-liquid flex h-5 w-5 items-center justify-center rounded-md text-white">
                    <Orbit className="h-3 w-3" aria-hidden="true" />
                  </span>
                  ABYSS
                </span>
                <span className="font-sans tracking-normal text-[#A5A7C4]">
                  Learn the depths of the Universe.
                </span>
              </p>
              <p className="text-[11px] leading-relaxed text-[#A5A7C4]/80">
                Observational references: NASA JPL · NASA Exoplanet Archive · ESA · Event Horizon Telescope
              </p>
            </div>
          </footer>
        )}
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <GlassNavigation
        aria-label="Mobile Quick Navigation"
        variant="floating"
        className="fixed bottom-3 left-1/2 z-40 flex h-16 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-around px-1.5 lg:hidden"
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
                'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold tracking-[0.02em] transition-all duration-200',
                active
                  ? 'border border-[#A78BFA]/25 bg-gradient-to-b from-[#6D4AFF]/35 to-[#6D4AFF]/10 text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border border-transparent text-[#A5A7C4] hover:text-[#F5F4FF]'
              )}
            >
              <Icon
                className={cn('h-[18px] w-[18px]', active && 'text-[#C4B5FD]')}
                aria-hidden="true"
              />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="More navigation sections"
          className="h-auto min-w-0 flex-1 flex-col gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold tracking-[0.02em] text-[#A5A7C4]"
        >
          <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>More</span>
        </Button>
      </GlassNavigation>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex outline-none lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div
            className="fixed inset-0 bg-[#04060F]/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <GlassPanel
            variant="elevated"
            className="relative z-10 flex h-full w-[300px] max-w-[84vw] animate-in flex-col rounded-none rounded-r-[28px] border-y-0 border-l-0 shadow-2xl slide-in-from-left duration-300"
          >
            <AmbientLiquid variant="panel" className="-z-10 opacity-50" />
            <div className="flex h-16 items-center justify-between border-b border-[#A5A7C4]/12 px-5">
              <span className="flex items-center gap-2.5 font-display text-sm font-bold tracking-[0.24em] text-[#F5F4FF]">
                <span className="abyss-liquid flex h-8 w-8 items-center justify-center rounded-[10px] text-white">
                  <Orbit className="h-4 w-4" aria-hidden="true" />
                </span>
                ABYSS
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="h-9 w-9 text-[#A5A7C4] hover:text-[#F5F4FF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <nav aria-label="All Sections" className="flex-1 overflow-y-auto px-3 py-4">
              <p className="px-3 pb-2 font-mono text-[10px] tracking-[0.22em] text-[#A5A7C4]/65 uppercase">
                Observatory
              </p>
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
                          'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                          active
                            ? 'border border-[#A78BFA]/25 bg-gradient-to-r from-[#6D4AFF]/32 via-[#6D4AFF]/12 to-transparent text-[#F5F4FF]'
                            : 'border border-transparent text-[#A5A7C4] hover:bg-[#17182B]/60 hover:text-[#F5F4FF]'
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-[#A78BFA] to-[#50C6E8]"
                          />
                        )}
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-[#C4B5FD]' : 'text-[#A5A7C4]'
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

            <div className="space-y-2 border-t border-[#A5A7C4]/12 p-4">
              <Link
                href={user ? '/settings' : '/auth'}
                onClick={() => setMobileMenuOpen(false)}
                className="abyss-neumo abyss-neumo-hover flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5F4FF]"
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
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Open AI Companion
              </Button>
            </div>
          </GlassPanel>
        </div>
      )}

      {/* Persistent Slide-Over AI Learning Companion Drawer */}
      {companionOpen && (
        <div
          ref={companionDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="ABYSS AI Learning Companion Drawer"
          tabIndex={-1}
          className="abyss-modal-overlay fixed inset-0 z-50 flex justify-end outline-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCompanion();
          }}
        >
          <GlassPanel
            variant="elevated"
            className="h-full w-full max-w-md overflow-hidden rounded-none rounded-l-[28px] border-y-0 border-r-0"
          >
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
          </GlassPanel>
        </div>
      )}
    </div>
  );
}
