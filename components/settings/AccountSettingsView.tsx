'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Database,
  KeyRound,
  LogIn,
  LogOut,
  Palette,
  RotateCcw,
  Route,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { ASTRONOMY_LESSONS, getLessonBySlug } from '@/lib/data/curriculum';
import { COSMIC_JOURNEYS, getJourneyBySlug } from '@/lib/data/journeys';
import { EXPLORER_OBJECTS } from '@/lib/data/explorer-objects';
import { computeOverallMasteryPercent } from '@/lib/storage';
import type { AbyssTheme } from '@/lib/settings';
import { validateNewPassword } from '@/lib/auth/validation';
import {
  AVATAR_FILE_INPUT_ACCEPT,
  validateAvatarUploadMeta,
} from '@/lib/supabase/config';
import {
  Badge,
  Button,
  ButtonLink,
  Input,
  Modal,
  Select,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { Reveal } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils';

const THEME_OPTIONS: ReadonlyArray<{
  value: AbyssTheme;
  label: string;
  description: string;
  previewStyle: React.CSSProperties;
  swatches: readonly string[];
}> = [
  {
    value: 'abyss-dark',
    label: 'Abyss Deep Space (Default)',
    description:
      'Deep navy cosmos with subtle violet and cyan instrumentation accents.',
    previewStyle: {
      background:
        'radial-gradient(circle at 22% 28%, rgba(167,139,250,0.55) 0, transparent 34%), radial-gradient(circle at 78% 68%, rgba(80,198,232,0.42) 0, transparent 38%), linear-gradient(135deg, #070A1A 0%, #101329 58%, #1D2038 100%)',
    },
    swatches: ['#6D4AFF', '#50C6E8', '#F5F4FF'],
  },
  {
    value: 'midnight-indigo',
    label: 'Midnight Indigo Observatory',
    description:
      'Cooler indigo-black base tuned for low-light observing sessions.',
    previewStyle: {
      background:
        'radial-gradient(circle at 26% 32%, rgba(139,92,246,0.55) 0, transparent 36%), radial-gradient(circle at 76% 64%, rgba(127,216,240,0.36) 0, transparent 36%), linear-gradient(135deg, #060916 0%, #0B1230 58%, #141B44 100%)',
    },
    swatches: ['#8B5CF6', '#7FD8F0', '#E9E7FA'],
  },
];

const SETTINGS_TAB_ITEMS = [
  {
    value: 'account',
    label: 'Account & Profile',
    description: 'Profile, avatar, security',
    icon: UserIcon,
  },
  {
    value: 'preferences',
    label: 'Learning Preferences',
    description: 'Theme, difficulty, accessibility',
    icon: SlidersHorizontal,
  },
  {
    value: 'activity',
    label: 'Learning Activity',
    description: 'Recorded progress summary',
    icon: Activity,
  },
  {
    value: 'storage',
    label: 'Data & Sync',
    description: 'Cloud sync and reset',
    icon: Database,
  },
] as const;

function formatTimestamp(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SettingsCard({
  children,
  className,
  glowClassName,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { glowClassName?: string }) {
  return (
    <div
      className={cn(
        'abyss-card abyss-border-glow relative overflow-hidden rounded-[26px] p-5 sm:p-7',
        className
      )}
      {...props}
    >
      {glowClassName && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute h-56 w-56 rounded-full blur-[95px]',
            glowClassName
          )}
        />
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

function CardHeading({
  icon: Icon,
  title,
  description,
  accent = 'text-[#C4B5FD]',
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  title: string;
  description?: string;
  accent?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="abyss-neumo flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
        <Icon className={cn('h-4 w-4', accent)} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-lg leading-snug font-semibold tracking-tight text-[#F5F4FF]">
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-[#A5A7C4]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function TabHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A5A7C4]/12 pb-4">
      <div className="min-w-0 max-w-2xl">
        <p className="abyss-eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F5F4FF]">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-[#A5A7C4]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function AccountSettingsView() {
  const {
    user,
    profile,
    supabaseConfigured,
    signOut,
    updateProfile,
    uploadAvatar,
    removeAvatar,
    updatePassword,
  } = useAuth();

  const {
    settings,
    updateSettings,
    resetSettings,
    resetProgress,
    progress,
    persistenceProvider,
    pendingGuestMigration,
    guestMigrationLoading,
    migrateGuestProgress,
    dismissGuestMigration,
  } = useAbyss();

  const [activeTab, setActiveTab] = React.useState('account');
  const [nameDraft, setNameDraft] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);
  const [errorNotice, setErrorNotice] = React.useState<string | null>(null);
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [updatingPassword, setUpdatingPassword] = React.useState(false);
  const [resetModalOpen, setResetModalOpen] = React.useState(false);
  const [resettingProgress, setResettingProgress] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    },
    []
  );

  const currentDisplayName = user
    ? profile?.display_name ?? settings.observerName
    : settings.observerName;
  const nameInput = nameDraft ?? currentDisplayName;

  const totalChapters = COSMIC_JOURNEYS.reduce(
    (acc, j) => acc + j.chapters.length,
    0
  );
  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: EXPLORER_OBJECTS.length,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  const quizEntries = Object.values(progress.quizRecords);
  const totalQuizAttempts =
    progress.quizAttempts.length > 0
      ? progress.quizAttempts.length
      : quizEntries.reduce((sum, rec) => sum + (rec.attempts ?? 1), 0);

  const activeTheme =
    THEME_OPTIONS.find((theme) => theme.value === settings.preferredTheme) ??
    THEME_OPTIONS[0];

  const showConfirmation = (message: string) => {
    setErrorNotice(null);
    setSavedNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setSavedNotice((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const showError = (message: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setSavedNotice(null);
    setErrorNotice(message);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    const trimmed = nameInput.trim();
    if (user) {
      setSavingProfile(true);
      setErrorNotice(null);
      try {
        const res = await updateProfile({ display_name: trimmed });
        if (!res.ok) {
          showError(res.error ?? 'Unable to save profile.');
          return;
        }
        updateSettings({ observerName: trimmed });
        setNameDraft(null);
        showConfirmation(res.message ?? 'Profile saved to Supabase.');
      } finally {
        setSavingProfile(false);
      }
      return;
    }

    updateSettings({ observerName: trimmed });
    setNameDraft(null);
    showConfirmation('Observer name saved locally in this browser.');
  };

  const handleAvatarSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!user || uploadingAvatar || !file) return;

    const validation = validateAvatarUploadMeta({
      mimeType: file.type,
      sizeBytes: file.size,
    });
    if (!validation.ok) {
      showError(validation.error);
      return;
    }

    setUploadingAvatar(true);
    setErrorNotice(null);
    try {
      const res = await uploadAvatar(file);
      if (!res.ok) {
        showError(res.error ?? 'Unable to upload avatar.');
        return;
      }
      showConfirmation(res.message ?? 'Avatar uploaded to Supabase Storage.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user || uploadingAvatar) return;
    setUploadingAvatar(true);
    setErrorNotice(null);
    try {
      const res = await removeAvatar();
      if (!res.ok) {
        showError(res.error ?? 'Unable to remove avatar.');
        return;
      }
      showConfirmation('Avatar removed.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || updatingPassword) return;
    setErrorNotice(null);
    const validation = validateNewPassword(newPassword, { label: 'New password' });
    if (!validation.ok) {
      showError(validation.error);
      return;
    }
    if (newPassword !== confirmPassword) {
      showError('New password confirmation does not match.');
      return;
    }
    setUpdatingPassword(true);
    try {
      const res = await updatePassword(validation.value);
      if (!res.ok) {
        showError(res.error ?? 'Unable to update password.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      showConfirmation(res.message ?? 'Password updated.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    const res = await signOut();
    if (!res.ok) {
      showError(res.error ?? 'Unable to sign out.');
      return;
    }
    showConfirmation('Signed out. You are now browsing in guest mode.');
  };

  const handleMigrateGuestProgress = async () => {
    const res = await migrateGuestProgress();
    if (!res.ok) {
      showError(res.error ?? 'Unable to migrate guest progress.');
      return;
    }
    showConfirmation('Local guest progress merged into your Supabase account.');
  };

  const handleConfirmResetProgress = async () => {
    if (resettingProgress) return;
    setResettingProgress(true);
    setErrorNotice(null);
    try {
      const ok = await resetProgress();
      setResetModalOpen(false);
      if (!ok) {
        showError('Unable to reset learning progress right now. Please try again.');
        return;
      }
      showConfirmation(
        user
          ? 'Cloud learning progress has been reset.'
          : 'Local observatory learning progress has been reset.'
      );
    } finally {
      setResettingProgress(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-7 px-4 py-6 sm:px-6 lg:space-y-8 lg:px-8 lg:py-8">
      {/* Editorial Settings Hero */}
      <Reveal>
        <header className="abyss-border-glow relative isolate overflow-hidden rounded-[32px] bg-[#070A1A] px-6 py-9 shadow-[0_50px_120px_-50px_rgba(1,3,10,0.95)] sm:px-10 sm:py-11 lg:px-12">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-55"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-28 -left-20 h-72 w-72 rounded-full bg-[#6D4AFF]/28 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 left-5 h-6 w-6 border-t border-l border-[#7FD8F0]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-5 h-6 w-6 border-t border-r border-[#A78BFA]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-5 h-6 w-6 border-b border-l border-[#A78BFA]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-5 bottom-5 h-6 w-6 border-r border-b border-[#7FD8F0]/40"
          />

          <div className="relative z-10 grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="abyss-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#7FD8F0] uppercase">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                Account, Profile &amp; Observatory Configuration
              </p>

              <h1 className="abyss-hero-title mt-6 text-[clamp(2.4rem,5.4vw,4.1rem)] text-[#F5F4FF]">
                Settings &amp;
                <span className="abyss-gradient-text mt-1 block pb-2">
                  Profile.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#C5C7DF] sm:text-base">
                Manage your ABYSS account, avatar, learning preferences, real
                learning activity, and cross-device cloud sync. Changes apply
                immediately and stay in sync with your active storage mode.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Badge
                  tone={persistenceProvider === 'supabase' ? 'technical' : 'neutral'}
                  className="px-3 py-1.5 text-xs"
                >
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {persistenceProvider === 'supabase'
                      ? 'Supabase Cloud Sync'
                      : 'Guest Local Storage'}
                  </span>
                </Badge>
                {savedNotice && (
                  <Badge
                    tone="technical"
                    role="status"
                    data-testid="settings-saved-notice"
                    className="border-emerald-400/35 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{savedNotice}</span>
                  </Badge>
                )}
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-[26px] border border-white/10 bg-[#080A1B]/82 p-5 shadow-[0_30px_80px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0 rounded-full bg-gradient-to-br from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] p-[2px] shadow-[0_0_26px_-8px_rgba(109,74,255,0.85)]">
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#1D2038] to-[#101329]">
                      {user && profile?.avatar_url ? (
                        <Image
                          src={profile.avatar_url}
                          alt={currentDisplayName || 'Observer avatar'}
                          fill
                          sizes="56px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      ) : (
                        <UserIcon
                          className="h-6 w-6 text-[#C4B5FD]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="abyss-eyebrow">
                      {user ? 'Authenticated Observer' : 'Guest Session'}
                    </p>
                    <p className="mt-1 truncate font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                      {currentDisplayName || 'ABYSS Observer'}
                    </p>
                    <p className="truncate text-xs text-[#A5A7C4]">
                      {user
                        ? user.email
                        : supabaseConfigured
                          ? 'Local browser profile'
                          : 'Local browser profile · Supabase not configured'}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                  <div className="rounded-xl bg-[#0B0E22]/70 px-3 py-2.5">
                    <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                      Mastery
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                      {masteryPercent}%
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#0B0E22]/70 px-3 py-2.5">
                    <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                      Lessons
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.completedLessonIds.length}/{ASTRONOMY_LESSONS.length}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#0B0E22]/70 px-3 py-2.5">
                    <dt className="text-[10px] leading-tight text-[#A5A7C4]">
                      Journeys
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-semibold text-[#F5F4FF] tabular-nums">
                      {progress.completedJourneyIds.length}/{COSMIC_JOURNEYS.length}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </header>
      </Reveal>

      {errorNotice && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-sm leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
            aria-hidden="true"
          />
          <span>{errorNotice}</span>
        </div>
      )}

      {user && pendingGuestMigration && (
        <Reveal>
          <SettingsCard
            data-testid="settings-guest-migration-card"
            className="border-[#50C6E8]/30 bg-gradient-to-br from-[#151838]/90 via-[#0D1023]/85 to-[#090B1B]/90"
            glowClassName="-top-16 -right-12 bg-[#50C6E8]/12"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#50C6E8]/12 text-[#7FD8F0]">
                  <CloudUpload className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="font-display text-base font-semibold text-[#F5F4FF]">
                    Local Guest Progress Ready to Import
                  </p>
                  <p className="max-w-2xl text-sm leading-relaxed text-[#A5A7C4]">
                    Found local browser activity (
                    {pendingGuestMigration.completedLessons} lessons,{' '}
                    {pendingGuestMigration.completedJourneys} journeys,{' '}
                    {pendingGuestMigration.quizAttempts} quiz records,{' '}
                    {pendingGuestMigration.exploredObjects} explored objects). Merge
                    it safely into your Supabase account without overwriting existing
                    cloud records.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={guestMigrationLoading}
                  onClick={() => void handleMigrateGuestProgress()}
                >
                  <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Merge Guest Progress</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={dismissGuestMigration}>
                  Dismiss
                </Button>
              </div>
            </div>
          </SettingsCard>
        </Reveal>
      )}

      {/* Structured Sidebar + Content Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="grid grid-cols-1 gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start"
      >
        <div className="min-w-0 space-y-4 lg:sticky lg:top-24">
          <TabsList
            label="Account and settings categories"
            className="grid w-full grid-cols-2 gap-1.5 rounded-[22px] border border-white/8 bg-gradient-to-b from-[#0D1023] to-[#090B1B] p-2 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.95)] lg:flex lg:flex-col lg:gap-1 lg:rounded-[24px] lg:p-2.5"
          >
            {SETTINGS_TAB_ITEMS.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="h-auto w-full items-start justify-start gap-2.5 rounded-2xl px-3 py-2.5 text-left text-xs leading-snug font-semibold whitespace-normal lg:px-3.5 lg:py-3"
                >
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block">{tab.label}</span>
                    <span className="mt-0.5 hidden text-[11px] leading-snug font-normal opacity-75 lg:block">
                      {tab.description}
                    </span>
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          <div className="hidden rounded-[22px] border border-white/8 bg-[#0B0E22]/70 p-4 lg:block">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#7FD8F0] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Active Configuration
            </p>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#A5A7C4]">Theme</dt>
                <dd className="truncate text-right font-medium text-[#F5F4FF]">
                  {settings.preferredTheme === 'midnight-indigo'
                    ? 'Midnight Indigo'
                    : 'Abyss Deep Space'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#A5A7C4]">Difficulty</dt>
                <dd className="font-medium text-[#F5F4FF]">
                  {settings.learningDifficulty}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#A5A7C4]">Distance</dt>
                <dd className="font-medium text-[#F5F4FF]">
                  {settings.distanceUnit === 'metric'
                    ? 'Metric / SI'
                    : 'Astronomical'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#A5A7C4]">Motion</dt>
                <dd className="font-medium text-[#F5F4FF]">
                  {settings.reducedMotion ? 'Reduced' : 'Standard'}
                </dd>
              </div>
            </dl>
            <Link
              href="/progress"
              className="mt-4 inline-flex w-full items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#0D1023]/80 px-3 py-2.5 text-xs font-medium text-[#C4B5FD] transition-colors hover:border-[#A78BFA]/40 hover:text-white"
            >
              <span>Open Progress Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="min-w-0">
          {/* TAB 1: ACCOUNT & PROFILE */}
          <TabsContent value="account" className="mt-0 space-y-6">
            <TabHeading
              eyebrow="Account & Profile"
              title={user ? 'Your Observer Profile' : 'Guest Profile'}
              description={
                user
                  ? 'Manage the identity, avatar, and security settings attached to your ABYSS account.'
                  : 'You are browsing as a guest with local browser persistence. Sign in anytime to sync across devices.'
              }
            />

            {user ? (
              <>
                <SettingsCard
                  className="bg-gradient-to-br from-[#151838]/90 via-[#101329]/85 to-[#0B0E22]/90"
                  glowClassName="-top-24 -right-16 bg-[#6D4AFF]/18"
                >
                  <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                      <div className="relative h-20 w-20 shrink-0 rounded-full bg-gradient-to-br from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] p-[2px] shadow-[0_0_32px_-8px_rgba(109,74,255,0.85)] sm:h-24 sm:w-24">
                        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#1D2038] to-[#101329]">
                          {profile?.avatar_url ? (
                            <Image
                              src={profile.avatar_url}
                              alt={currentDisplayName || 'Observer avatar'}
                              fill
                              sizes="96px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          ) : (
                            <UserIcon
                              className="h-8 w-8 text-[#C4B5FD]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="abyss-eyebrow">Observer Profile</p>
                        <h3 className="mt-1.5 truncate font-display text-xl font-semibold tracking-tight text-[#F5F4FF] sm:text-2xl">
                          {currentDisplayName || 'ABYSS Observer'}
                        </h3>
                        <p className="mt-0.5 truncate text-sm text-[#A5A7C4]">
                          {user.email}
                        </p>
                        <p className="abyss-pill mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] text-[#7FD8F0]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Authenticated · Synced with Supabase
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={AVATAR_FILE_INPUT_ACCEPT}
                        className="sr-only"
                        tabIndex={-1}
                        aria-label="Upload profile avatar"
                        onChange={(e) => void handleAvatarSelected(e)}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        isLoading={uploadingAvatar}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {profile?.avatar_url ? 'Change Avatar' : 'Upload Avatar'}
                        </span>
                      </Button>
                      {profile?.avatar_url && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={uploadingAvatar}
                          onClick={() => void handleRemoveAvatar()}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleSignOut()}
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sign Out</span>
                      </Button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3 text-xs leading-relaxed text-[#A5A7C4]">
                    <Camera
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7FD8F0]"
                      aria-hidden="true"
                    />
                    <span>
                      PNG, JPEG, or WebP avatars up to 2 MB are stored in Supabase
                      Storage.
                    </span>
                  </div>

                  <form
                    onSubmit={(e) => void handleSaveProfile(e)}
                    className="mt-6 flex flex-col gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1">
                      <Input
                        label="Display Name"
                        placeholder="e.g. Dr. Elena Vance"
                        helperText="Shown in your profile header and observatory greeting."
                        value={nameInput}
                        onChange={(e) => setNameDraft(e.target.value)}
                        maxLength={60}
                      />
                    </div>
                    <Button type="submit" variant="primary" isLoading={savingProfile}>
                      Save Profile
                    </Button>
                  </form>
                </SettingsCard>

                <SettingsCard glowClassName="-bottom-20 -left-16 bg-[#50C6E8]/10">
                  <CardHeading
                    icon={KeyRound}
                    title="Account Security"
                    description="Update the password for your authenticated ABYSS account."
                  />
                  <form
                    onSubmit={(e) => void handleUpdatePassword(e)}
                    className="mt-5 grid grid-cols-1 gap-4 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-2"
                    noValidate
                  >
                    <Input
                      label="New Password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <Input
                      label="Confirm New Password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <Button
                        type="submit"
                        variant="outline"
                        isLoading={updatingPassword}
                      >
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>Update Password</span>
                      </Button>
                    </div>
                  </form>
                </SettingsCard>
              </>
            ) : (
              <>
                <SettingsCard
                  data-testid="guest-account-card"
                  className="bg-gradient-to-br from-[#151838]/90 via-[#101329]/85 to-[#0B0E22]/90"
                  glowClassName="-top-24 -right-16 bg-[#6D4AFF]/20"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#50C6E8] text-white shadow-[0_0_26px_-8px_rgba(109,74,255,0.95)]">
                          <UserIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="abyss-eyebrow">Guest Session</p>
                          <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#F5F4FF]">
                            Exploring as Guest
                          </h3>
                        </div>
                      </div>
                      <p className="max-w-xl text-sm leading-relaxed text-[#A5A7C4]">
                        You can explore Cosmic Explorer, Physics Lab, Journey Mode,
                        and the Learning Hub without an account. Sign in whenever you
                        want to upload an avatar, protect your account settings, and
                        sync learning progress across devices.
                      </p>
                      {!supabaseConfigured && (
                        <p className="flex items-start gap-2 rounded-xl border border-[#E5A952]/25 bg-[#E5A952]/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-[#F0C377]">
                          <AlertCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            Supabase keys are not configured in this environment
                            yet; local browser persistence remains fully active.
                          </span>
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <ButtonLink href="/auth?next=/settings" variant="primary">
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        <span>Sign In / Create Account</span>
                      </ButtonLink>
                    </div>
                  </div>
                </SettingsCard>

                <SettingsCard glowClassName="-bottom-20 -left-16 bg-[#50C6E8]/10">
                  <CardHeading
                    icon={UserIcon}
                    title="Local Observer Name"
                    description="Optional greeting name stored locally in this browser until you sign in."
                    accent="text-[#7FD8F0]"
                  />
                  <form
                    onSubmit={(e) => void handleSaveProfile(e)}
                    className="mt-5 flex flex-col gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1">
                      <Input
                        label="Observer Name"
                        placeholder="e.g. Dr. Elena Vance"
                        value={nameInput}
                        onChange={(e) => setNameDraft(e.target.value)}
                        maxLength={60}
                      />
                    </div>
                    <Button type="submit" variant="primary">
                      Save Name
                    </Button>
                  </form>
                </SettingsCard>
              </>
            )}
          </TabsContent>

          {/* TAB 2: LEARNING PREFERENCES */}
          <TabsContent value="preferences" className="mt-0 space-y-6">
            <TabHeading
              eyebrow="Learning Preferences"
              title="Appearance, Depth & Accessibility"
              description={
                user
                  ? 'Changes apply immediately and sync to your Supabase user_preferences record.'
                  : 'Changes take effect immediately and persist in this browser.'
              }
            />

            <SettingsCard glowClassName="-top-24 -left-16 bg-[#6D4AFF]/16">
              <CardHeading
                icon={Palette}
                title="Observatory Theme"
                description="Choose the visual atmosphere for the ABYSS interface."
                accent="text-[#A78BFA]"
              />
              <div
                role="radiogroup"
                aria-label="Observatory Theme"
                className="mt-5 grid grid-cols-1 gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-2"
              >
                {THEME_OPTIONS.map((theme) => {
                  const active = settings.preferredTheme === theme.value;
                  return (
                    <button
                      key={theme.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        updateSettings({ preferredTheme: theme.value });
                        showConfirmation('Observatory theme updated.');
                      }}
                      className={cn(
                        'group relative overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#50C6E8]',
                        active
                          ? 'border-[#A78BFA]/55 bg-[#6D4AFF]/12 shadow-[0_0_30px_-14px_rgba(109,74,255,0.95)]'
                          : 'abyss-neumo abyss-neumo-hover'
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="block h-24 w-full overflow-hidden rounded-xl border border-white/10 shadow-[inset_0_0_24px_rgba(0,0,0,0.45)]"
                        style={theme.previewStyle}
                      >
                        <span className="flex h-full flex-col justify-between p-2.5">
                          <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-8 rounded-full bg-white/70" />
                            <span className="h-1.5 w-4 rounded-full bg-white/30" />
                          </span>
                          <span className="flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              {theme.swatches.map((swatch) => (
                                <span
                                  key={swatch}
                                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                                  style={{ backgroundColor: swatch }}
                                />
                              ))}
                            </span>
                            <span className="h-2 w-12 rounded-full border border-white/25 bg-white/10" />
                          </span>
                        </span>
                      </span>

                      <span className="mt-3 flex items-start justify-between gap-2">
                        <span className="text-sm leading-snug font-semibold text-[#F5F4FF]">
                          {theme.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                            active
                              ? 'border-[#A78BFA] bg-[#6D4AFF] text-white shadow-[0_0_14px_-4px_rgba(109,74,255,0.95)]'
                              : 'border-white/15 text-transparent'
                          )}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </span>
                      </span>
                      <span className="mt-1.5 block text-xs leading-relaxed text-[#A5A7C4]">
                        {theme.description}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs leading-relaxed text-[#8F91AE]">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#50C6E8]"
                  aria-hidden="true"
                />
                Synced across devices in user_preferences when signed in.
              </p>
            </SettingsCard>

            <SettingsCard glowClassName="-top-24 -right-16 bg-[#50C6E8]/10">
              <CardHeading
                icon={SlidersHorizontal}
                title="Learning Defaults"
                description="Tailor how concepts, notation, and explanations are presented across ABYSS."
                accent="text-[#7FD8F0]"
              />
              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-2">
                <Select
                  label="Preferred Learning Difficulty"
                  value={settings.learningDifficulty}
                  onChange={(e) => {
                    updateSettings({
                      learningDifficulty: e.target.value as
                        | 'Beginner'
                        | 'Intermediate'
                        | 'Advanced',
                    });
                    showConfirmation('Preferred learning difficulty updated.');
                  }}
                  options={[
                    {
                      value: 'Beginner',
                      label: 'Beginner (intuition & everyday analogies)',
                    },
                    {
                      value: 'Intermediate',
                      label: 'Intermediate (physical reasoning & concepts)',
                    },
                    {
                      value: 'Advanced',
                      label: 'Advanced (astrophysical depth & scaling laws)',
                    },
                  ]}
                  helperText="Adapts Abyss AI explanations and recommended lesson depth."
                />

                <Select
                  label="Preferred Distance Notation"
                  value={settings.distanceUnit}
                  onChange={(e) => {
                    updateSettings({
                      distanceUnit: e.target.value as 'astronomical' | 'metric',
                    });
                    showConfirmation('Distance notation updated.');
                  }}
                  options={[
                    {
                      value: 'astronomical',
                      label: 'Astronomical (AU, light-years, parsecs)',
                    },
                    {
                      value: 'metric',
                      label: 'Metric / SI (kilometers, meters)',
                    },
                  ]}
                  helperText="Controls preferred notation cues across observatory references."
                />
              </div>
            </SettingsCard>

            <SettingsCard glowClassName="-bottom-24 -left-16 bg-[#6D4AFF]/14">
              <CardHeading
                icon={ShieldCheck}
                title="Interface & Accessibility"
                description="Control navigation density, motion, and scientific references."
                accent="text-[#A78BFA]"
              />
              <div className="mt-5 space-y-3 border-t border-[#A5A7C4]/12 pt-5">
                <div className="abyss-neumo-inset rounded-2xl p-4 sm:p-5">
                  <Switch
                    label="Compact desktop sidebar"
                    description="Collapse the left navigation sidebar to an icon rail with tooltips to maximize viewport width."
                    checked={settings.sidebarCollapsed}
                    onCheckedChange={(checked) => {
                      updateSettings({ sidebarCollapsed: checked });
                      showConfirmation(
                        checked ? 'Sidebar collapsed.' : 'Sidebar expanded.'
                      );
                    }}
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl p-4 sm:p-5">
                  <Switch
                    label="Reduce interface motion"
                    description="Minimize page transitions and CSS animations across the ABYSS shell."
                    checked={settings.reducedMotion}
                    onCheckedChange={(checked) => {
                      updateSettings({ reducedMotion: checked });
                      showConfirmation(
                        checked
                          ? 'Reduced motion enabled.'
                          : 'Standard motion restored.'
                      );
                    }}
                  />
                </div>

                <div className="abyss-neumo-inset rounded-2xl p-4 sm:p-5">
                  <Switch
                    label="Display scientific source citations"
                    description="Show NASA, ESA, JPL, and Event Horizon Telescope references on object dossiers."
                    checked={settings.showCitations}
                    onCheckedChange={(checked) => {
                      updateSettings({ showCitations: checked });
                      showConfirmation('Citation display preference updated.');
                    }}
                  />
                </div>
              </div>
            </SettingsCard>
          </TabsContent>

          {/* TAB 3: LEARNING ACTIVITY */}
          <TabsContent value="activity" className="mt-0 space-y-6">
            <TabHeading
              eyebrow="Recorded Activity"
              title="Your Learning Activity"
              description="Calculated strictly from your real completed lessons, guided journeys, quiz submissions, and explored celestial objects."
              action={
                <Link
                  href="/progress"
                  className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/45 hover:text-[#F5F4FF]"
                >
                  <span>Open Full Progress Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />

            <SettingsCard glowClassName="-top-24 -right-16 bg-[#6D4AFF]/16">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="abyss-eyebrow">Overview</p>
                  <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                    Overall Learning Activity
                  </h3>
                </div>
                <span className="abyss-pill rounded-full px-3 py-1 font-mono text-[11px] text-[#7FD8F0] tabular-nums">
                  {masteryPercent}% mastery
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-4">
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Overall Mastery</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {masteryPercent}%
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Completed Lessons</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.completedLessonIds.length}{' '}
                    <span className="text-xs font-normal text-[#A5A7C4]">
                      / {ASTRONOMY_LESSONS.length}
                    </span>
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Completed Journeys</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.completedJourneyIds.length}{' '}
                    <span className="text-xs font-normal text-[#A5A7C4]">
                      / {COSMIC_JOURNEYS.length}
                    </span>
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Quiz Submissions</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {totalQuizAttempts}
                  </p>
                </div>
              </div>

              <div
                role="progressbar"
                aria-label="Overall mastery"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={masteryPercent}
                className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#080A1B] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] transition-all duration-500"
                  style={{ width: `${masteryPercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#8F91AE]">
                Mastery blends explored objects (25%), journey stages (30%),
                completed lessons (30%), and simulations run (15%).{' '}
                <Link
                  href="/progress"
                  className="text-[#7FD8F0] underline decoration-[#50C6E8]/40 underline-offset-2 hover:text-white"
                >
                  See the full breakdown
                </Link>
                .
              </p>
            </SettingsCard>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <SettingsCard>
                <CardHeading
                  icon={BookOpen}
                  title="Completed Lessons"
                  accent="text-[#50C6E8]"
                />
                {progress.completedLessonIds.length === 0 ? (
                  <p className="mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                    No lessons completed yet. Complete lessons in the Learning Hub to
                    record them here.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {progress.completedLessonIds.map((id) => {
                      const lesson = getLessonBySlug(id);
                      return (
                        <li key={id}>
                          <Link
                            href={`/learning/${lesson?.id ?? id}`}
                            className="group flex items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3 text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#50C6E8]/40"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-[#50C6E8]"
                                aria-hidden="true"
                              />
                              <span className="truncate text-sm font-medium text-[#F5F4FF]">
                                {lesson?.title ?? id}
                              </span>
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#50C6E8] transition-transform duration-300 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </SettingsCard>

              <SettingsCard>
                <CardHeading
                  icon={Route}
                  title="Completed Journeys"
                  accent="text-[#A78BFA]"
                />
                {progress.completedJourneyIds.length === 0 ? (
                  <p className="mt-4 text-sm leading-relaxed text-[#A5A7C4]">
                    No guided journeys completed yet. Finish all stages of a journey
                    to record it here.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {progress.completedJourneyIds.map((id) => {
                      const journey = getJourneyBySlug(id);
                      return (
                        <li key={id}>
                          <Link
                            href={`/journeys/${journey?.id ?? id}`}
                            className="group flex items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-3.5 py-3 text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A78BFA]/40"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-[#A78BFA]"
                                aria-hidden="true"
                              />
                              <span className="truncate text-sm font-medium text-[#F5F4FF]">
                                {journey?.title ?? id}
                              </span>
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </SettingsCard>
            </div>

            <SettingsCard glowClassName="-bottom-24 -left-16 bg-[#E5A952]/10">
              <CardHeading
                icon={Award}
                title="Quiz History"
                description="Best recorded score for each lesson or journey knowledge check."
                accent="text-[#E5A952]"
              />
              <div className="mt-4 border-t border-[#A5A7C4]/12 pt-4">
                {progress.quizAttempts.length === 0 &&
                quizEntries.length === 0 ? (
                  <p className="text-sm leading-relaxed text-[#A5A7C4]">
                    No quizzes attempted yet. Submit any lesson or journey quiz to
                    track scores here.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#A5A7C4]/10 rounded-2xl abyss-neumo-inset px-4 text-xs">
                    {(progress.quizAttempts.length > 0
                      ? progress.quizAttempts.slice(0, 8)
                      : quizEntries.map((r) => ({
                          id: r.lessonId,
                          title: r.title ?? r.lessonId,
                          score: r.bestScore,
                          totalQuestions: r.totalQuestions,
                          completedAt: r.completedAt,
                        }))
                    ).map((attempt) => {
                      const pct = Math.round(
                        (attempt.score / Math.max(1, attempt.totalQuestions)) * 100
                      );
                      const timestamp = formatTimestamp(attempt.completedAt);
                      return (
                        <li
                          key={attempt.id}
                          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-[#F5F4FF]">
                              {attempt.title}
                            </span>
                            {timestamp && (
                              <span className="mt-0.5 block font-mono text-[10px] text-[#8F91AE]">
                                {timestamp}
                              </span>
                            )}
                          </span>
                          <span className="flex shrink-0 items-center gap-2.5">
                            <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[#080A1B] sm:block">
                              <span
                                className="block h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8]"
                                style={{ width: `${pct}%` }}
                              />
                            </span>
                            <span className="font-mono text-xs text-[#7FD8F0] tabular-nums">
                              {attempt.score}/{attempt.totalQuestions} ({pct}%)
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </SettingsCard>
          </TabsContent>

          {/* TAB 4: DATA & SYNC */}
          <TabsContent value="storage" className="mt-0 space-y-6">
            <TabHeading
              eyebrow="Data & Sync"
              title={user ? 'Supabase Cloud Sync' : 'Local Observatory Storage'}
              description={
                user
                  ? 'Your learning progress, quiz attempts, journey sessions, bookmarks, preferences, and saved Abyss AI conversations are stored in Supabase PostgreSQL protected by Row Level Security.'
                  : 'Your learning progress, quiz scores, completed journey chapters, bookmarks, and preferences are currently stored in your browser. Sign in to sync progress across devices.'
              }
              action={
                <Badge
                  tone={user ? 'technical' : 'neutral'}
                  className="px-3 py-1.5 text-xs"
                >
                  {user ? (
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {user ? 'Row Level Security Active' : 'Local Browser Persistence'}
                  </span>
                </Badge>
              }
            />

            <SettingsCard glowClassName="-top-24 -left-16 bg-[#50C6E8]/10">
              <CardHeading
                icon={Database}
                title="Stored Data Summary"
                description="A real-time count of what is currently saved in your active storage."
                accent="text-[#7FD8F0]"
              />
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:grid-cols-4">
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Explored</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.exploredObjectIds.length}
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Chapters</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.completedChapterIds.length}
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Lessons</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.completedLessonIds.length}
                  </p>
                </div>
                <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                  <p className="text-xs text-[#A5A7C4]">Bookmarks</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                    {progress.bookmarkedObjectIds.length}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/8 bg-[#0B0E22]/60 px-4 py-3.5 text-xs leading-relaxed text-[#A5A7C4]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]"
                  aria-hidden="true"
                />
                <span>
                  {persistenceProvider === 'supabase'
                    ? 'Active provider: Supabase Cloud Sync. Progress updates are authenticated and scoped to your account.'
                    : 'Active provider: Guest Local Storage. Your data remains on this device until you sign in.'}
                </span>
              </div>
            </SettingsCard>

            <SettingsCard
              className="border-rose-400/20 bg-gradient-to-br from-[#1B1224]/85 via-[#140F20]/85 to-[#0B0E22]/90"
              glowClassName="-bottom-24 -left-16 bg-[#E5A952]/10"
            >
              <CardHeading
                icon={RotateCcw}
                title="Reset & Recovery"
                description="Restore interface settings to defaults or clear stored learning progress. These actions are separate."
                accent="text-[#F0C377]"
              />
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#A5A7C4]/12 pt-5">
                <Button
                  variant="outline"
                  onClick={() => {
                    resetSettings();
                    showConfirmation('Interface settings restored to defaults.');
                  }}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Restore Default Preferences</span>
                </Button>

                <Button variant="danger" onClick={() => setResetModalOpen(true)}>
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Learning Progress</span>
                </Button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#8F91AE]">
                Restoring default preferences keeps your progress intact. Resetting
                learning progress keeps your account profile and interface preferences
                intact.
              </p>
            </SettingsCard>
          </TabsContent>
        </div>
      </Tabs>

      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Learning Progress?"
        description={
          user
            ? 'This clears your explored targets, completed lessons, journey sessions, quiz history, and bookmarks stored in your Supabase account.'
            : 'This clears your explored targets, completed journey chapters, quiz history, and custom bookmarks stored in this browser.'
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={resettingProgress}
              onClick={() => void handleConfirmResetProgress()}
            >
              Confirm Reset
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[#A5A7C4]">
          This action cannot be undone. Your account profile and interface preferences
          will remain intact.
        </p>
      </Modal>
    </div>
  );
}
