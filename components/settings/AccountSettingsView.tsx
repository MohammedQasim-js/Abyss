'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Cloud,
  CloudUpload,
  KeyRound,
  LogIn,
  LogOut,
  RotateCcw,
  Route,
  ShieldAlert,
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
import {
  Badge,
  Button,
  Card,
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
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const currentDisplayName = user
    ? profile?.display_name ?? settings.observerName
    : settings.observerName;
  const nameInput = nameDraft ?? currentDisplayName;

  const totalChapters = COSMIC_JOURNEYS.reduce((acc, j) => acc + j.chapters.length, 0);
  const masteryPercent = computeOverallMasteryPercent(progress, {
    totalObjects: EXPLORER_OBJECTS.length,
    totalChapters,
    totalLessons: ASTRONOMY_LESSONS.length,
  });

  const showConfirmation = (message: string) => {
    setErrorNotice(null);
    setSavedNotice(message);
    window.setTimeout(() => {
      setSavedNotice((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const showError = (message: string) => {
    setSavedNotice(null);
    setErrorNotice(message);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (user) {
      setSavingProfile(true);
      const res = await updateProfile({ display_name: trimmed });
      setSavingProfile(false);
      if (!res.ok) {
        showError(res.error ?? 'Unable to save profile.');
        return;
      }
      updateSettings({ observerName: trimmed });
      setNameDraft(null);
      showConfirmation(res.message ?? 'Profile saved to Supabase.');
      return;
    }

    updateSettings({ observerName: trimmed });
    setNameDraft(null);
    showConfirmation('Observer name saved locally in this browser.');
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setErrorNotice(null);
    const res = await uploadAvatar(file);
    setUploadingAvatar(false);
    e.target.value = '';
    if (!res.ok) {
      showError(res.error ?? 'Unable to upload avatar.');
      return;
    }
    showConfirmation(res.message ?? 'Avatar uploaded to Supabase Storage.');
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    const res = await removeAvatar();
    setUploadingAvatar(false);
    if (!res.ok) {
      showError(res.error ?? 'Unable to remove avatar.');
      return;
    }
    showConfirmation('Avatar removed.');
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    if (newPassword.length < 8) {
      showError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showError('New password confirmation does not match.');
      return;
    }
    setUpdatingPassword(true);
    const res = await updatePassword(newPassword);
    setUpdatingPassword(false);
    if (!res.ok) {
      showError(res.error ?? 'Unable to update password.');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    showConfirmation(res.message ?? 'Password updated.');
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

  const handleConfirmResetProgress = () => {
    resetProgress();
    setResetModalOpen(false);
    showConfirmation(
      user
        ? 'Cloud learning progress has been reset.'
        : 'Local observatory learning progress has been reset.'
    );
  };

  const quizEntries = Object.values(progress.quizRecords);

  return (
    <div className="mx-auto max-w-[1040px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <Reveal>
        <header className="abyss-card abyss-border-glow relative overflow-hidden rounded-[28px] px-6 py-8 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
          />
          <div
            aria-hidden="true"
            className="abyss-animate-glow pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#6D4AFF]/22 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-20 h-56 w-56 rounded-full bg-[#50C6E8]/12 blur-[90px]"
          />

          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="abyss-eyebrow">Account, Profile &amp; Observatory Configuration</p>
              <h1 className="abyss-hero-title mt-3 text-[clamp(2rem,4.5vw,3rem)] text-[#F5F4FF]">
                Settings &amp; <span className="abyss-gradient-text">Profile</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A5A7C4] sm:text-[15px]">
                Manage your ABYSS account, avatar, learning preferences, real learning activity,
                and cross-device cloud sync.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={persistenceProvider === 'supabase' ? 'technical' : 'neutral'}>
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {persistenceProvider === 'supabase'
                    ? 'Supabase Cloud Sync'
                    : 'Guest Local Storage'}
                </span>
              </Badge>
              {savedNotice && (
                <Badge tone="technical" role="status" data-testid="settings-saved-notice">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{savedNotice}</span>
                </Badge>
              )}
            </div>
          </div>
        </header>
      </Reveal>

      {errorNotice && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <span>{errorNotice}</span>
        </div>
      )}

      {user && pendingGuestMigration && (
        <Card
          variant="elevated"
          data-testid="settings-guest-migration-card"
          className="abyss-border-glow relative overflow-hidden border-[#50C6E8]/30 p-5 sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full bg-[#50C6E8]/12 blur-[80px]"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold text-[#F5F4FF]">
                Local Guest Progress Ready to Import
              </p>
              <p className="text-xs leading-relaxed text-[#A5A7C4]">
                Found local browser activity ({pendingGuestMigration.completedLessons} lessons,{' '}
                {pendingGuestMigration.completedJourneys} journeys,{' '}
                {pendingGuestMigration.quizAttempts} quiz records,{' '}
                {pendingGuestMigration.exploredObjects} explored objects). Merge it safely into
                your Supabase account without overwriting existing cloud records.
              </p>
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
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList
          label="Account and settings categories"
          className="flex-wrap rounded-[16px] p-1.5"
        >
          <TabsTrigger value="account">Account &amp; Profile</TabsTrigger>
          <TabsTrigger value="preferences">Learning Preferences</TabsTrigger>
          <TabsTrigger value="activity">Learning Activity</TabsTrigger>
          <TabsTrigger value="storage">Data &amp; Sync</TabsTrigger>
        </TabsList>

        {/* TAB 1: ACCOUNT & PROFILE (Protected Account Settings when signed in) */}
        <TabsContent value="account" className="space-y-6">
          {user ? (
            <>
              <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-60 w-60 rounded-full bg-[#6D4AFF]/18 blur-[95px]"
                />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-20 shrink-0 rounded-full bg-gradient-to-br from-[#6D4AFF] via-[#A78BFA] to-[#50C6E8] p-[2px] shadow-[0_0_32px_-8px_rgba(109,74,255,0.85)]">
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#1D2038] to-[#101329]">
                        {profile?.avatar_url ? (
                          <Image
                            src={profile.avatar_url}
                            alt={currentDisplayName || 'Observer avatar'}
                            fill
                            sizes="80px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        ) : (
                          <UserIcon className="h-8 w-8 text-[#C4B5FD]" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="abyss-eyebrow">Observer Profile</p>
                      <h2 className="mt-1.5 truncate font-display text-xl font-semibold text-[#F5F4FF]">
                        {currentDisplayName || 'ABYSS Observer'}
                      </h2>
                      <p className="truncate text-xs text-[#A5A7C4]">{user.email}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full abyss-pill px-2.5 py-0.5 font-mono text-[10px] text-[#7FD8F0]">
                        Authenticated · Synced with Supabase
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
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
                      <span>{profile?.avatar_url ? 'Change Avatar' : 'Upload Avatar'}</span>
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
                    <Button variant="outline" size="sm" onClick={() => void handleSignOut()}>
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </Button>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handleSaveProfile(e)}
                  className="relative mt-6 flex flex-col gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <Input
                      label="Display Name"
                      placeholder="e.g. Dr. Elena Vance"
                      helperText="PNG, JPEG, or WebP avatars up to 2 MB are stored in Supabase Storage."
                      value={nameInput}
                      onChange={(e) => setNameDraft(e.target.value)}
                      maxLength={60}
                    />
                  </div>
                  <Button type="submit" variant="primary" isLoading={savingProfile}>
                    Save Profile
                  </Button>
                </form>
              </Card>

              <Card className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-[#50C6E8]/10 blur-[90px]"
                />
                <div className="relative">
                <div className="flex items-start gap-3">
                  <span className="abyss-neumo flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#C4B5FD]">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                      Account Security
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                      Update the password for your authenticated ABYSS account.
                    </p>
                  </div>
                </div>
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
                    <Button type="submit" variant="outline" isLoading={updatingPassword}>
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      <span>Update Password</span>
                    </Button>
                  </div>
                </form>
                </div>
              </Card>
            </>
          ) : (
            <>
              <Card
                variant="elevated"
                className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7"
                data-testid="guest-account-card"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/20 blur-[95px]"
                />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <p className="abyss-eyebrow">Guest Session</p>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-[#F5F4FF]">
                      Exploring as Guest
                    </h2>
                    <p className="max-w-xl text-sm leading-relaxed text-[#A5A7C4]">
                      You can explore Cosmic Explorer, Physics Lab, Journey Mode, and the Learning
                      Hub without an account. Sign in whenever you want to upload an avatar,
                      protect your account settings, and sync learning progress across devices.
                    </p>
                    {!supabaseConfigured && (
                      <p className="text-xs text-[#E5A952]">
                        Supabase keys are not configured in this environment yet; local browser
                        persistence remains fully active.
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link href="/auth?next=/settings">
                      <Button variant="primary">
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        <span>Sign In / Create Account</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>

              <Card variant="subtle" className="relative overflow-hidden rounded-[26px] p-6 sm:p-7">
                <h2 className="font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Local Observer Name
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                  Optional greeting name stored locally in this browser until you sign in.
                </p>
                <form
                  onSubmit={(e) => void handleSaveProfile(e)}
                  className="mt-4 flex flex-col gap-3 border-t border-[#A5A7C4]/12 pt-5 sm:flex-row sm:items-end"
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
              </Card>
            </>
          )}
        </TabsContent>

        {/* TAB 2: LEARNING PREFERENCES */}
        <TabsContent value="preferences" className="space-y-6">
          <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full bg-[#6D4AFF]/16 blur-[95px]"
            />
            <h2 className="relative font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
              Learning &amp; Interface Preferences
            </h2>
            <p className="relative mt-1 text-xs leading-relaxed text-[#A5A7C4]">
              {user
                ? 'Changes apply immediately and sync to your Supabase user_preferences record.'
                : 'Changes take effect immediately and persist in this browser.'}
            </p>

            <div className="relative mt-6 space-y-6 border-t border-[#A5A7C4]/12 pt-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                    { value: 'Beginner', label: 'Beginner (intuition & everyday analogies)' },
                    { value: 'Intermediate', label: 'Intermediate (physical reasoning & concepts)' },
                    { value: 'Advanced', label: 'Advanced (astrophysical depth & scaling laws)' },
                  ]}
                  helperText="Adapts Abyss AI explanations and recommended lesson depth."
                />

                <Select
                  label="Observatory Theme"
                  value={settings.preferredTheme}
                  onChange={(e) => {
                    updateSettings({
                      preferredTheme: e.target.value as AbyssTheme,
                    });
                    showConfirmation('Observatory theme updated.');
                  }}
                  options={[
                    { value: 'abyss-dark', label: 'Abyss Deep Space (Default)' },
                    { value: 'midnight-indigo', label: 'Midnight Indigo Observatory' },
                  ]}
                  helperText="Synced across devices in user_preferences when signed in."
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
                    { value: 'astronomical', label: 'Astronomical (AU, light-years, parsecs)' },
                    { value: 'metric', label: 'Metric / SI (kilometers, meters)' },
                  ]}
                  helperText="Controls preferred notation cues across observatory references."
                />
              </div>

              <div className="space-y-5 rounded-2xl abyss-neumo-inset p-4 sm:p-5">
                <Switch
                  label="Compact desktop sidebar"
                  description="Collapse the left navigation sidebar to an icon rail with tooltips to maximize viewport width."
                  checked={settings.sidebarCollapsed}
                  onCheckedChange={(checked) => {
                    updateSettings({ sidebarCollapsed: checked });
                    showConfirmation(checked ? 'Sidebar collapsed.' : 'Sidebar expanded.');
                  }}
                />

                <Switch
                  label="Reduce interface motion"
                  description="Minimize page transitions and CSS animations across the ABYSS shell."
                  checked={settings.reducedMotion}
                  onCheckedChange={(checked) => {
                    updateSettings({ reducedMotion: checked });
                    showConfirmation(
                      checked ? 'Reduced motion enabled.' : 'Standard motion restored.'
                    );
                  }}
                />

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
          </Card>
        </TabsContent>

        {/* TAB 3: LEARNING ACTIVITY (Strictly Real Recorded Progress) */}
        <TabsContent value="activity" className="space-y-6">
          <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[#6D4AFF]/16 blur-[95px]"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="abyss-eyebrow">Recorded Activity</p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
                  Overall Learning Activity
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A5A7C4]">
                  Calculated strictly from your real completed lessons, guided journeys, quiz
                  submissions, and explored celestial objects.
                </p>
              </div>
              <Link
                href="/progress"
                className="abyss-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/45 hover:text-[#F5F4FF]"
              >
                <span>Open Full Progress Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Overall Mastery</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                  {masteryPercent}%
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Completed Lessons</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedLessonIds.length} / {ASTRONOMY_LESSONS.length}
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Completed Journeys</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedJourneyIds.length} / {COSMIC_JOURNEYS.length}
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Quiz Submissions</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.quizAttempts.length > 0
                    ? progress.quizAttempts.length
                    : quizEntries.reduce((s, r) => s + (r.attempts ?? 1), 0)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
                  <BookOpen className="h-4 w-4 text-[#50C6E8]" aria-hidden="true" />
                  <span>Completed Lessons</span>
                </div>
                {progress.completedLessonIds.length === 0 ? (
                  <p className="text-xs text-[#A5A7C4]">
                    No lessons completed yet. Complete lessons in the Learning Hub to record them
                    here.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {progress.completedLessonIds.map((id) => {
                      const lesson = getLessonBySlug(id);
                      return (
                        <li key={id} className="text-xs text-[#F5F4FF]">
                          <Link
                            href={`/learning/${lesson?.id ?? id}`}
                            className="abyss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[#F5F4FF] transition-colors hover:border-[#50C6E8]/45 hover:text-[#7FD8F0]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#50C6E8]" />
                            <span>{lesson?.title ?? id}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
                  <Route className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                  <span>Completed Journeys</span>
                </div>
                {progress.completedJourneyIds.length === 0 ? (
                  <p className="text-xs text-[#A5A7C4]">
                    No guided journeys completed yet. Finish all stages of a journey to record it
                    here.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {progress.completedJourneyIds.map((id) => {
                      const journey = getJourneyBySlug(id);
                      return (
                        <li key={id} className="text-xs text-[#F5F4FF]">
                          <Link
                            href={`/journeys/${journey?.id ?? id}`}
                            className="abyss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[#F5F4FF] transition-colors hover:border-[#A78BFA]/45 hover:text-[#C4B5FD]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#A78BFA]" />
                            <span>{journey?.title ?? id}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-6 border-t border-[#A5A7C4]/12 pt-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F4FF]">
                <Award className="h-4 w-4 text-[#E5A952]" aria-hidden="true" />
                <span>Quiz History</span>
              </div>
              {progress.quizAttempts.length === 0 && quizEntries.length === 0 ? (
                <p className="mt-2 text-xs text-[#A5A7C4]">
                  No quizzes attempted yet. Submit any lesson or journey quiz to track scores here.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#A5A7C4]/10 rounded-2xl abyss-neumo-inset px-4 text-xs">
                  {(progress.quizAttempts.length > 0
                    ? progress.quizAttempts.slice(0, 8)
                    : quizEntries.map((r) => ({
                        id: r.lessonId,
                        title: r.title ?? r.lessonId,
                        score: r.bestScore,
                        totalQuestions: r.totalQuestions,
                        completedAt: r.completedAt,
                      }))
                  ).map((attempt) => (
                    <li
                      key={attempt.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="truncate font-medium text-[#F5F4FF]">{attempt.title}</span>
                      <span className="font-mono text-[#50C6E8] tabular-nums shrink-0">
                        {attempt.score}/{attempt.totalQuestions}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* TAB 4: DATA & SYNC */}
        <TabsContent value="storage" className="space-y-6">
          <Card className="abyss-border-glow relative overflow-hidden rounded-[26px] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full bg-[#50C6E8]/10 blur-[95px]"
            />
            <h2 className="relative font-display text-lg font-semibold tracking-tight text-[#F5F4FF]">
              {user ? 'Supabase Cloud Sync & Reset' : 'Local Observatory Storage'}
            </h2>
            <p className="relative mt-1.5 text-sm leading-relaxed text-[#A5A7C4]">
              {user
                ? 'Your learning progress, quiz attempts, journey sessions, bookmarks, preferences, and saved Abyss AI conversations are stored in Supabase PostgreSQL protected by Row Level Security.'
                : 'Your learning progress, quiz scores, completed journey chapters, bookmarks, and preferences are currently stored in your browser. Sign in to sync progress across devices.'}
            </p>

            <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Explored</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.exploredObjectIds.length}
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Chapters</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedChapterIds.length}
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Lessons</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.completedLessonIds.length}
                </p>
              </div>
              <div className="abyss-neumo-inset rounded-2xl px-4 py-3.5">
                <p className="text-[11px] text-[#A5A7C4]">Bookmarks</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#F5F4FF] tabular-nums">
                  {progress.bookmarkedObjectIds.length}
                </p>
              </div>
            </div>

            <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-[#A5A7C4]/12 pt-5">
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
          </Card>
        </TabsContent>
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
            <Button variant="danger" onClick={handleConfirmResetProgress}>
              Confirm Reset
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[#A5A7C4]">
          This action cannot be undone. Your account profile and interface preferences will remain
          intact.
        </p>
      </Modal>
    </div>
  );
}
