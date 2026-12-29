import { ArrowLeft, Bell, Disc3, ShieldCheck, Users } from 'lucide-react';
import type { AppSettings, Track } from '../types/music';

interface NotificationsViewProps {
  settings: AppSettings;
  recentTracks: Track[];
  sleepLabel: string | null;
  onBack: () => void;
  onOpenSettings: () => void;
}

export function NotificationsView({
  settings,
  recentTracks,
  sleepLabel,
  onBack,
  onOpenSettings,
}: NotificationsViewProps) {
  const musicAlerts = [
    ...(settings.notifNewReleases && recentTracks[0]
      ? [{ title: `Recently played: ${recentTracks[0].title}`, detail: `More music like ${recentTracks[0].artist} is ready.` }]
      : []),
    ...(settings.notifNewMusic
      ? [{ title: 'New Music Friday', detail: 'Fresh releases updated in Home › New Releases.' }]
      : []),
    ...(settings.notifArtistUpdates
      ? [{ title: 'Artist updates active', detail: 'Follow artists to see their latest drops here.' }]
      : []),
  ];

  const socialAlerts = [
    { title: 'Collaborative playlists & Blend', detail: 'Create a Blend or Jam anytime from Your Library › Create.' },
  ];

  const accountAlerts = [
    ...(sleepLabel
      ? [{ title: 'Sleep timer active', detail: `Playback pauses automatically (${sleepLabel}).` }]
      : []),
    { title: 'Alok Free · Ad-Free Listening', detail: 'Signed in as @alok · alokkumar02012@gmail.com' },
  ];

  return (
    <div className="space-y-6 pb-12 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          Notification Settings
        </button>
      </div>

      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] flex items-center gap-2.5">
        <Bell className="h-6 w-6 text-[var(--accent)]" />
        Notifications
      </h1>

      {!settings.notificationsEnabled ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
          Notifications are turned off. Enable them in Settings › Notifications.
        </div>
      ) : (
        <>
          <section className="space-y-2.5">
            <h2 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <Disc3 className="h-3.5 w-3.5 text-[var(--accent)]" />
              Music Notifications
            </h2>
            <div className="space-y-2">
              {musicAlerts.length === 0 ? (
                <div className="glass-card rounded-xl p-4 text-xs text-[var(--text-muted)]">
                  No new music alerts right now.
                </div>
              ) : (
                musicAlerts.map((a, i) => (
                  <div key={i} className="glass-card rounded-xl p-4">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{a.title}</div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{a.detail}</div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
              Social Notifications
            </h2>
            {socialAlerts.map((a, i) => (
              <div key={i} className="glass-card rounded-xl p-4">
                <div className="text-sm font-semibold text-[var(--text-primary)]">{a.title}</div>
                <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{a.detail}</div>
              </div>
            ))}
          </section>

          <section className="space-y-2.5">
            <h2 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
              Account Notifications
            </h2>
            <div className="space-y-2">
              {accountAlerts.map((a, i) => (
                <div key={i} className="glass-card rounded-xl p-4">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{a.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{a.detail}</div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
