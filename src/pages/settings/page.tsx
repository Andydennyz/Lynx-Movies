import { Check, RotateCcw, Settings } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import {
  HOME_SECTION_LABELS,
  usePreferencesStore,
  type HomeSectionId,
} from "@/stores/preferences-store.ts";

const HOME_SECTION_IDS = Object.keys(HOME_SECTION_LABELS) as HomeSectionId[];

function SettingRow({
  id,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  title: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium">
          {title}
        </label>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function SettingsPage() {
  const appName = usePreferencesStore((state) => state.appName);
  const sidebarCollapsed = usePreferencesStore(
    (state) => state.sidebarCollapsed,
  );
  const heroAutoplay = usePreferencesStore((state) => state.heroAutoplay);
  const hiddenHomeSections = usePreferencesStore(
    (state) => state.hiddenHomeSections,
  );
  const preferredServer = usePreferencesStore((state) => state.preferredServer);
  const autoFallback = usePreferencesStore((state) => state.autoFallback);
  const autoplayNext = usePreferencesStore((state) => state.autoplayNext);
  const volume = usePreferencesStore((state) => state.volume);
  const muted = usePreferencesStore((state) => state.muted);

  const setAppName = usePreferencesStore((state) => state.setAppName);
  const setSidebarCollapsed = usePreferencesStore(
    (state) => state.setSidebarCollapsed,
  );
  const setHeroAutoplay = usePreferencesStore((state) => state.setHeroAutoplay);
  const toggleHomeSection = usePreferencesStore(
    (state) => state.toggleHomeSection,
  );
  const setPreferredServer = usePreferencesStore(
    (state) => state.setPreferredServer,
  );
  const setAutoFallback = usePreferencesStore((state) => state.setAutoFallback);
  const setAutoplayNext = usePreferencesStore((state) => state.setAutoplayNext);
  const setVolume = usePreferencesStore((state) => state.setVolume);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 md:px-8">
      <header className="space-y-1.5">
        <div className="flex items-center gap-2 text-primary">
          <Settings className="size-5" />
          <span className="text-sm font-medium">Make it yours</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your appearance and playback preferences. Changes are saved in
          this browser.
        </p>
      </header>

      <section
        aria-labelledby="appearance-heading"
        className="space-y-3 rounded-2xl bg-card/40 p-5 ring-1 ring-white/8"
      >
        <div>
          <h2
            id="appearance-heading"
            className="font-display text-xl font-semibold"
          >
            Appearance
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalize the app name and home page.
          </p>
        </div>

        <div className="space-y-2 border-b border-white/8 py-3">
          <label htmlFor="app-name" className="block text-sm font-medium">
            App name
          </label>
          <input
            key={appName}
            id="app-name"
            type="text"
            defaultValue={appName}
            maxLength={40}
            onBlur={(event) => setAppName(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            className="h-10 w-full max-w-md rounded-xl bg-background/70 px-3 text-sm ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="text-xs text-muted-foreground">
            Press Enter or leave the field to save.
          </p>
        </div>

        <div className="divide-y divide-white/8">
          <SettingRow
            id="sidebar-collapsed"
            title="Start with the sidebar collapsed"
            description="Keep more space for the page content."
            checked={sidebarCollapsed}
            onCheckedChange={setSidebarCollapsed}
          />
          <SettingRow
            id="hero-autoplay"
            title="Autoplay featured trailers"
            description="Play featured title previews automatically when available."
            checked={heroAutoplay}
            onCheckedChange={setHeroAutoplay}
          />
        </div>
      </section>

      <section
        aria-labelledby="home-sections-heading"
        className="space-y-3 rounded-2xl bg-card/40 p-5 ring-1 ring-white/8"
      >
        <div>
          <h2
            id="home-sections-heading"
            className="font-display text-xl font-semibold"
          >
            Home page sections
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose which collections appear on your home page.
          </p>
        </div>
        <div className="divide-y divide-white/8">
          {HOME_SECTION_IDS.map((id) => (
            <SettingRow
              key={id}
              id={`home-section-${id}`}
              title={HOME_SECTION_LABELS[id]}
              checked={!hiddenHomeSections.includes(id)}
              onCheckedChange={() => toggleHomeSection(id)}
            />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="playback-heading"
        className="space-y-3 rounded-2xl bg-card/40 p-5 ring-1 ring-white/8"
      >
        <div>
          <h2
            id="playback-heading"
            className="font-display text-xl font-semibold"
          >
            Playback
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure how streams are selected and played.
          </p>
        </div>

        <div className="divide-y divide-white/8">
          <SettingRow
            id="auto-fallback"
            title="Automatically switch servers"
            description="Try another available server when the current stream fails."
            checked={autoFallback}
            onCheckedChange={setAutoFallback}
          />
          <SettingRow
            id="autoplay-next"
            title="Autoplay next episode"
            description="Show a countdown and start the next episode when one is available."
            checked={autoplayNext}
            onCheckedChange={setAutoplayNext}
          />
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-medium">Preferred server</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {preferredServer
                  ? `${preferredServer} will be tried first when available.`
                  : "No preference. Servers use the provider's order."}
              </p>
            </div>
            {preferredServer && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2 self-start"
                onClick={() => setPreferredServer(undefined)}
              >
                <RotateCcw className="size-3.5" />
                Clear preference
              </Button>
            )}
          </div>
          <div className="space-y-3 py-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="playback-volume" className="text-sm font-medium">
                Player volume
              </label>
              <span className="text-sm tabular-nums text-muted-foreground">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              id="playback-volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) =>
                setVolume(Number(event.currentTarget.value), muted)
              }
              className="h-2 w-full cursor-pointer accent-primary"
            />
            <SettingRow
              id="playback-muted"
              title="Mute player by default"
              checked={muted}
              onCheckedChange={(nextMuted) => setVolume(volume, nextMuted)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs text-muted-foreground">
          <Check className="size-4 shrink-0 text-primary" />
          Playback settings are shared with the video player.
        </div>
      </section>
    </div>
  );
}
