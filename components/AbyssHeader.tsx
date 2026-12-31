'use client';

import { useState } from 'react';
import { Menu, MessageSquare, X } from 'lucide-react';
import type { ModuleId } from '@/lib/types';

interface AbyssHeaderProps {
  activeModule: ModuleId;
  onNavigate: (module: ModuleId) => void;
  onOpenCompanionDrawer: () => void;
}

const NAV_ITEMS: Array<{ id: ModuleId; label: string }> = [
  { id: 'explorer', label: 'Explorer' },
  { id: 'physics', label: 'Physics Lab' },
  { id: 'journeys', label: 'Journeys' },
  { id: 'hub', label: 'Learning Hub' },
  { id: 'companion', label: 'Companion' },
];

export default function AbyssHeader({
  activeModule,
  onNavigate,
  onOpenCompanionDrawer,
}: AbyssHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id: ModuleId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#96a1aa]/15 bg-[#0b0f14]/95">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('explorer')}
          className="font-display text-lg font-bold tracking-[0.18em] text-[#f1e9d8] transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
        >
          ABYSS
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary observatory navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#f1e9d8]'
                    : 'text-[#96a1aa] hover:text-[#f1e9d8]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#e3a64b]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA + Mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCompanionDrawer}
            className="inline-flex items-center gap-2 rounded-[3px] bg-[#e3a64b] px-4 py-2 text-xs font-medium text-[#f1e9d8] transition-colors hover:bg-[#c98f38] whitespace-nowrap shrink-0"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Ask Companion
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-[3px] border border-[#96a1aa]/20 bg-[#11171e] p-2 text-[#f1e9d8] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-[#96a1aa]/15 bg-[#11171e] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`rounded-[3px] px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#e3a64b]/20 text-[#f1e9d8]'
                      : 'text-[#96a1aa] hover:bg-[#151c24] hover:text-[#f1e9d8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
