export type NavIconKey =
  | 'overview'
  | 'explorer'
  | 'physics'
  | 'journeys'
  | 'learning'
  | 'progress'
  | 'settings';

export interface NavItemConfig {
  id: NavIconKey;
  label: string;
  shortLabel: string;
  href: string;
  sectionSubtitle: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    href: '/app',
    sectionSubtitle: 'Digital Observatory Home',
  },
  {
    id: 'explorer',
    label: 'Cosmic Explorer',
    shortLabel: 'Explorer',
    href: '/explorer',
    sectionSubtitle: 'Interactive Celestial Observatory',
  },
  {
    id: 'physics',
    label: 'Physics Lab',
    shortLabel: 'Physics Lab',
    href: '/physics-lab',
    sectionSubtitle: 'Deterministic Astrophysics Simulations',
  },
  {
    id: 'journeys',
    label: 'Journey Mode',
    shortLabel: 'Journeys',
    href: '/journeys',
    sectionSubtitle: 'Guided Narrative Expeditions',
  },
  {
    id: 'learning',
    label: 'Learning Hub',
    shortLabel: 'Learning',
    href: '/learning',
    sectionSubtitle: 'Curated Lessons & Quizzes',
  },
  {
    id: 'progress',
    label: 'My Progress',
    shortLabel: 'Progress',
    href: '/progress',
    sectionSubtitle: 'Observatory Mastery & Bookmarks',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    href: '/settings',
    sectionSubtitle: 'Observatory Preferences',
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/' || href === '/app') {
    return pathname === href || pathname === `${href}/`;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getActiveNavItem(pathname: string): NavItemConfig {
  return NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href)) ?? NAV_ITEMS[0];
}
