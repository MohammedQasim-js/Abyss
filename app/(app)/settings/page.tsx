import AccountSettingsView from '@/components/settings/AccountSettingsView';

export const metadata = {
  title: 'Settings & Profile — ABYSS',
  description:
    'Manage your ABYSS account profile, avatar, learning preferences, real learning activity, and Supabase cloud sync.',
};

export default function SettingsPage() {
  return <AccountSettingsView />;
}
