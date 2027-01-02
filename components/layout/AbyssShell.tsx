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
import { Button, GlassNavigation, GlassPanel, Tooltip } from '@/components/ui';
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
const MOBILE_MORE_ITEMS = NAV_ITEMS.filter((item) => !MOBILE_BOTTOM_IDS.includes(item.id));

function getModuleFromPathname(pathname: string): ModuleId {
  if (pathname.startsWith('/physics-lab')) return 'physics';
  if (pathname.startsWith('/journeys')) return 'journeys';
  if (pathname.startsWith('/learning')) return 'hub';
  return 'explorer';
}

function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#e3a64b]/55 bg-[#e3a64b]/10 text-[#e3a64b]',
        className
      )}
    >
      <Orbit className="h-[18px] w-[18px]" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 h-2 w-2 rounded-full border border-[#0b0f14] bg-[#62c7d6]"
      />
    </span>
  );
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
  const moreActive = MOBILE_MORE_ITEMS.some((item) => isNavItemActive(pathname, item.href));
  const displayName =
    profile?.display_name || settings.observerName || user?.email?.split('@')[0] || 'Account';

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

  const sidebarLinkClass = (active: boolean, isCollapsed: boolean) =>
    cn(
      'group relative flex items-center gap-3 rounded-[3px] border text-[13px] font-medium whitespace-nowrap transition-colors duration-150',
      isCollapsed ? 'h-11 w-11 justify-center p-0' : 'min-h-11 px-3 py-2.5',
      active
        ? 'border-[#e3a64b]/35 bg-[#e3a64b]/10 text-[#f1e9d8]'
        : 'border-transparent text-[#96a1aa] hover:border-[#f1e9d8]/10 hover:bg-[#f1e9d8]/[0.04] hover:text-[#f1e9d8]'
    );

  return (
    <div className="relative z-10 flex min-h-screen w-full text-[#f1e9d8]">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="abyss-liquid fixed top-3 left-3 z-[70] -translate-y-24 rounded-[3px] px-4 py-2.5 text-sm font-semibold shadow-lg transition-transform duration-200 focus:translate-y-0"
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
          'sticky top-0 z-30 hidden h-screen shrink-0 flex-col lg:flex',
          collapsed ? 'w-[72px]' : 'w-[256px]'
        )}
      >
        {/* Brand & Collapse Header */}
        <div
          className={cn(
            'flex h-[72px] shrink-0 items-center border-b border-[#f1e9d8]/10',
            collapsed ? 'justify-center px-3' : 'gap-2 px-3'
          )}
        >
          <Link
            href="/app"
            aria-label="ABYSS Observatory Home"
            className="flex min-w-0 items-center gap-2 whitespace-nowrap text-[#f1e9d8]"
          >
            <BrandMark />
            {!collapsed && (
              <span className="flex min-w-0 flex-col">
                <span className="font-display text-[25px] leading-none tracking-[0.01em] text-[#f1e9d8]">
                  Abyss
                </span>
                <span className="mt-1.5 truncate font-mono text-[10px] leading-none tracking-[0.02em] text-[#62c7d6] uppercase">
                  Interactive Observatory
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
              className="h-8 w-8 shrink-0 rounded-[3px] text-[#96a1aa] hover:text-[#f1e9d8]"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-4">
          {!collapsed && (
            <p className="px-2 pb-3 font-mono text-[11px] tracking-[0.08em] text-[#96a1aa] uppercase">
              Observatory Index
            </p>
          )}
          <ul className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICON_MAP[item.id];
              const active = isNavItemActive(pathname, item.href);

              const linkNode = (
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  className={sidebarLinkClass(active, collapsed)}
                >
                  <Icon
                    className={cn(
                      'h-[17px] w-[17px] shrink-0 transition-colors',
                      active ? 'text-[#e3a64b]' : 'text-[#96a1aa] group-hover:text-[#f1e9d8]'
                    )}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );

              return (
                <li key={item.id} className={collapsed ? 'flex justify-center' : undefined}>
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
          <div
            className={cn(
              'mt-6 border-t border-[#f1e9d8]/10 pt-4',
              collapsed && 'flex flex-col items-center'
            )}
          >
            {collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <Tooltip content="Ask AI Companion" side="right">
                  <Button
                    type="button"
                    variant="primary"
                    size="icon"
                    onClick={() => openCompanion()}
                    aria-label="Open AI Learning Companion"
                    className="h-11 w-11"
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
                    className="h-11 w-11 text-[#96a1aa] hover:text-[#f1e9d8]"
                  >
                    <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Tooltip>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openCompanion()}
                className="group flex w-full items-center gap-3 rounded-[3px] border border-[#f1e9d8]/12 bg-[#151c24] px-3 py-3 text-left transition-colors duration-150 hover:border-[#e3a64b]/45 hover:bg-[#1b242e]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#62c7d6]/35 bg-[#62c7d6]/10 text-[#62c7d6]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-[#f1e9d8]">
                    AI Companion
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#96a1aa]">
                    Ask astronomy questions
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#62c7d6]"
                />
              </button>
            )}
          </div>

          {/* Quiet Session Readout */}
          <div
            className={cn(
              'mt-auto border-t border-[#f1e9d8]/10 pt-3',
              collapsed ? 'flex justify-center' : 'px-2'
            )}
          >
            {collapsed ? (
              <span
                aria-hidden="true"
                title={user ? 'Atlas synced to account' : 'Local guest session'}
                className={cn(
                  'block h-1.5 w-1.5 rounded-full',
                  user ? 'bg-[#62c7d6]' : 'bg-[#e3a64b]'
                )}
              />
            ) : (
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.08em] text-[#96a1aa] uppercase">
                <span>Open Atlas</span>
                <span className={user ? 'text-[#62c7d6]' : 'text-[#e3a64b]'}>
                  {user ? 'Synced' : 'Local'}
                </span>
              </div>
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
          className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 px-4 pt-[env(safe-area-inset-top)] lg:px-8"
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

            {/* Mobile Brand */}
            <Link
              href="/app"
              aria-current={pathname === '/app' ? 'page' : undefined}
              className="flex shrink-0 items-center gap-2.5 whitespace-nowrap lg:hidden"
            >
              <BrandMark className="h-7 w-7" />
              <span className="font-display text-[22px] leading-none tracking-[0.01em] text-[#f1e9d8]">
                Abyss
              </span>
            </Link>

            {/* Desktop Breadcrumb: Atlas / Section / Current plate */}
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2.5 lg:flex">
              <Link
                href="/app"
                className="font-mono text-[11px] tracking-[0.1em] text-[#96a1aa] uppercase transition-colors hover:text-[#f1e9d8]"
              >
                Atlas
              </Link>
              <span aria-hidden="true" className="font-mono text-[11px] text-[#96a1aa]/50">
                /
              </span>
              <span className="font-display text-[19px] leading-none whitespace-nowrap text-[#f1e9d8]">
                {headerSectionLabel}
              </span>
              <span aria-hidden="true" className="font-mono text-[11px] text-[#96a1aa]/50">
                /
              </span>
              <span className="truncate font-mono text-[11px] tracking-[0.08em] text-[#96a1aa] uppercase">
                {headerSectionSubtitle}
              </span>
            </nav>
          </div>

          {/* Account + AI Companion Entry Points */}
          <div className="flex shrink-0 items-center gap-2">
            {user ? (
              <Link
                href="/settings"
                data-testid="header-account-link"
                title="Account settings"
                className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-2 rounded-[3px] px-2.5 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
              >
                <span className="relative flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e3a64b]/40 bg-[#e3a64b]/15 text-[#f1e9d8]">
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
                className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-[3px] px-3 text-xs font-medium whitespace-nowrap text-[#f1e9d8]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => openCompanion()}
              aria-label="Open AI Learning Companion"
              className="h-9 px-3 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Ask Companion</span>
              <span className="sm:hidden">AI</span>
            </Button>
          </div>
        </GlassNavigation>

        {/* Dismissible Guest-to-Account Migration Banner */}
        {user && pendingGuestMigration && pathname !== '/settings' && (
          <div className="border-b border-[#62c7d6]/20 bg-[#62c7d6]/[0.06] px-4 py-2.5 lg:px-8">
            <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-xs">
              <p className="flex items-center gap-2 text-[#f1e9d8]">
                <Sparkles className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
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
                  className="h-8 px-2.5 text-[11px] text-[#96a1aa]"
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
          tabIndex={-1}
          className={cn(
            'flex-1',
            !isFullBleedExplorer &&
              'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-12'
          )}
        >
          <PageTransition disabled={settings.reducedMotion} className="min-h-full">
            {children}
          </PageTransition>
        </main>

        {/* Quiet Observatory Footer */}
        {!isFullBleedExplorer && (
          <footer className="mb-[calc(5rem+env(safe-area-inset-bottom))] border-t border-[#f1e9d8]/10 bg-[#0b0f14]/60 py-7 lg:mb-0">
            <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-4 text-xs text-[#96a1aa] sm:flex-row sm:items-center sm:px-6 lg:px-8">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="flex items-center gap-2 text-[#f1e9d8]">
                  <BrandMark className="h-6 w-6 rounded-[2px] [&>svg]:h-3.5 [&>svg]:w-3.5" />
                  <span className="font-display text-[19px] leading-none">Abyss</span>
                </span>
                <span className="font-sans text-[#96a1aa]">
                  Learn the depths of the Universe.
                </span>
              </p>
              <p className="text-[11px] leading-relaxed text-[#96a1aa]">
                Observational references: NASA JPL · NASA Exoplanet Archive · ESA · Event Horizon
                Telescope
              </p>
            </div>
          </footer>
        )}
      </div>

      {/* Mobile Docked Quick Navigation */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(4rem+env(safe-area-inset-bottom))] grid-cols-5 items-stretch border-t border-[#f1e9d8]/12 bg-[#0d1319]/95 px-0 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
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
                'relative flex min-w-0 flex-col items-center justify-center gap-1 overflow-hidden px-0 pt-0.5 text-[10px] leading-none font-medium tracking-[0.02em] uppercase transition-colors sm:text-[11px] sm:tracking-[0.06em]',
                active ? 'text-[#f1e9d8]' : 'text-[#96a1aa] hover:text-[#f1e9d8]'
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-8 bg-[#e3a64b]"
                />
              )}
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0',
                  active ? 'text-[#e3a64b]' : 'text-[#96a1aa]'
                )}
                aria-hidden="true"
              />
              <span className="block w-full truncate text-center">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="More navigation sections"
          aria-haspopup="dialog"
          aria-expanded={mobileMenuOpen}
          className={cn(
            'relative flex min-w-0 flex-col items-center justify-center gap-1 overflow-hidden px-0 pt-0.5 text-[10px] leading-none font-medium tracking-[0.02em] uppercase transition-colors sm:text-[11px] sm:tracking-[0.06em]',
            moreActive ? 'text-[#f1e9d8]' : 'text-[#96a1aa] hover:text-[#f1e9d8]'
          )}
        >
          {moreActive && (
            <span aria-hidden="true" className="absolute top-0 h-[2px] w-8 bg-[#e3a64b]" />
          )}
          <Menu
            className={cn(
              'h-[18px] w-[18px] shrink-0',
              moreActive ? 'text-[#e3a64b]' : 'text-[#96a1aa]'
            )}
            aria-hidden="true"
          />
          <span className="block w-full truncate text-center">More</span>
        </button>
      </nav>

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
            className="fixed inset-0 bg-[#05080b]/80"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <GlassPanel
            variant="elevated"
            className="relative z-10 flex h-full w-[300px] max-w-[84vw] animate-in flex-col rounded-none border-y-0 border-l-0 shadow-2xl slide-in-from-left duration-200"
          >
            <div className="flex min-h-16 shrink-0 items-center justify-between border-b border-[#f1e9d8]/10 px-5 pt-[env(safe-area-inset-top)]">
              <span className="flex items-center gap-2.5 text-[#f1e9d8]">
                <BrandMark className="h-8 w-8" />
                <span className="flex flex-col">
                  <span className="font-display text-[22px] leading-none">Abyss</span>
                  <span className="mt-1 font-mono text-[11px] leading-none tracking-[0.1em] text-[#62c7d6] uppercase">
                    Interactive Observatory
                  </span>
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="h-9 w-9 text-[#96a1aa] hover:text-[#f1e9d8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <nav aria-label="More Sections" className="flex-1 overflow-y-auto px-3 py-4">
              <p className="px-2 pb-3 font-mono text-[11px] tracking-[0.08em] text-[#96a1aa] uppercase">
                More Sections
              </p>
              <ul className="space-y-1">
                {MOBILE_MORE_ITEMS.map((item) => {
                  const Icon = NAV_ICON_MAP[item.id];
                  const active = isNavItemActive(pathname, item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group relative flex min-h-12 items-center gap-3 rounded-[3px] border px-3 py-3 text-[13px] font-medium transition-colors duration-150',
                          active
                            ? 'border-[#e3a64b]/35 bg-[#e3a64b]/10 text-[#f1e9d8]'
                            : 'border-transparent text-[#96a1aa] hover:border-[#f1e9d8]/10 hover:bg-[#f1e9d8]/[0.04] hover:text-[#f1e9d8]'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-[17px] w-[17px] shrink-0',
                            active ? 'text-[#e3a64b]' : 'text-[#96a1aa]'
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

            <div className="space-y-2 border-t border-[#f1e9d8]/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Link
                href={user ? '/settings' : '/auth'}
                onClick={() => setMobileMenuOpen(false)}
                className="abyss-neumo abyss-neumo-hover flex w-full items-center justify-center gap-2 rounded-[3px] px-3 py-2.5 text-xs font-medium text-[#f1e9d8]"
              >
                {user ? (
                  <>
                    <UserIcon className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                    <span>{displayName}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                    <span>Sign In to Sync Progress</span>
                  </>
                )}
              </Link>

              <Button
                variant="primary"
                className="min-h-12 w-full"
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
            className="h-full w-full max-w-md overflow-hidden rounded-none border-y-0 border-r-0"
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
