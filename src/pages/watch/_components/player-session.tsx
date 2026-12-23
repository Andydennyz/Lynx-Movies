import {
  AlertTriangle,
  Check,
  Circle,
  Expand,
  LoaderCircle,
  Play,
  RefreshCw,
  Shrink,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { useEpisodeSelection } from "@/hooks/use-episode-selection.ts";
import { titlePath } from "@/lib/routes.ts";
import type { ContentDetails, StreamSource } from "@/services/api/types.ts";
import { useLibraryStore } from "@/stores/library-store.ts";
import { usePreferencesStore } from "@/stores/preferences-store.ts";
import {
  AUTO_QUALITY,
  attachEngine,
  describeMediaError,
  isNativeStreamSource,
  type EngineHandle,
  type QualityOption,
} from "../_lib/engines.ts";
import { probeStream, type ProbeResult } from "../_lib/probe.ts";
import {
  findNextCandidate,
  initServerState,
  orderSources,
  serverReducer,
  type ServerHealth,
} from "../_lib/server-queue.ts";

const CONNECT_TIMEOUT_MS = 15_000;

type Props = {
  details: ContentDetails;
  sources: StreamSource[];
  resumeAtSeconds?: number;
};

function healthLabel(health: ServerHealth | undefined): string {
  switch (health?.status) {
    case "connecting":
      return "Connecting";
    case "ready":
      return "Ready";
    case "playing":
      return "Playing";
    case "embedded":
      return "Embedded";
    case "failed":
      return "Failed";
    default:
      return "Not tested";
  }
}

function HealthIcon({ health }: { health: ServerHealth | undefined }) {
  if (health?.status === "connecting") {
    return <LoaderCircle className="size-4 animate-spin text-amber-300" />;
  }
  if (
    health?.status === "ready" ||
    health?.status === "playing" ||
    health?.status === "embedded"
  ) {
    return <Check className="size-4 text-emerald-300" />;
  }
  if (health?.status === "failed") {
    return <AlertTriangle className="size-4 text-destructive" />;
  }
  return <Circle className="size-3 text-muted-foreground" />;
}

function ServerPanel({
  sources,
  order,
  activeId,
  health,
  probes,
  onSelect,
  onCheck,
  checking,
}: {
  sources: Map<string, StreamSource>;
  order: string[];
  activeId: string | null;
  health: Record<string, ServerHealth>;
  probes: Record<string, ProbeResult>;
  onSelect: (source: StreamSource) => void;
  onCheck: () => void;
  checking: boolean;
}) {
  return (
    <section className="space-y-4 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Servers</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Playback status updates from actual browser events.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="shrink-0 gap-2"
          onClick={onCheck}
          disabled={checking || order.length === 0}
        >
          {checking ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <RefreshCw className="size-3.5" />
          )}
          Check servers
        </Button>
      </div>

      <ul className="space-y-2">
        {order.map((id) => {
          const source = sources.get(id);
          if (!source) return null;
          const current = activeId === id;
          const status = health[id];
          const probe = probes[id];

          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={current}
                onClick={() => onSelect(source)}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  current
                    ? "bg-primary/15 ring-primary/50"
                    : "bg-background/50 ring-white/8 hover:bg-white/5"
                }`}
              >
                <HealthIcon health={status} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {source.server}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {source.quality ?? source.kind.toUpperCase()}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {status?.status === "failed"
                      ? status.reason
                      : (probe?.message ?? healthLabel(status))}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs leading-relaxed text-muted-foreground">
        HLS and DASH checks fetch the manifest with browser CORS enabled. Direct
        video and embedded servers are checked only when selected for playback.
      </p>
    </section>
  );
}

export default function PlayerSession({
  details,
  sources,
  resumeAtSeconds,
}: Props) {
  const { selection, select } = useEpisodeSelection(details.seasonList);
  const theaterMode = usePreferencesStore((state) => state.theaterMode);
  const toggleTheaterMode = usePreferencesStore(
    (state) => state.toggleTheaterMode,
  );
  const preferredServer = usePreferencesStore((state) => state.preferredServer);
  const autoFallback = usePreferencesStore((state) => state.autoFallback);
  const volume = usePreferencesStore((state) => state.volume);
  const muted = usePreferencesStore((state) => state.muted);
  const setVolume = usePreferencesStore((state) => state.setVolume);
  const setPreferredServer = usePreferencesStore(
    (state) => state.setPreferredServer,
  );
  const saveProgress = useLibraryStore((state) => state.saveProgress);

  const [state, dispatch] = useReducer(
    serverReducer,
    { sources, preferredServer },
    ({ sources: initialSources, preferredServer: initialPreference }) =>
      initServerState(
        orderSources(initialSources, initialPreference).map(
          (source) => source.id,
        ),
      ),
  );
  const [probes, setProbes] = useState<Record<string, ProbeResult>>({});
  const [checking, setChecking] = useState(false);
  const [qualities, setQualities] = useState<QualityOption[]>([]);
  const [selectedQuality, setSelectedQuality] = useState(AUTO_QUALITY);
  const [failureMessage, setFailureMessage] = useState<string | null>(null);
  const selectedQualityRef = useRef(AUTO_QUALITY);
  const lastProgressRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<EngineHandle | null>(null);
  const connectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failureKeyRef = useRef<string | null>(null);
  const resumePositionRef = useRef(resumeAtSeconds);

  const sourceById = useMemo(
    () => new Map(sources.map((source) => [source.id, source])),
    [sources],
  );
  const activeSource = state.activeId
    ? sourceById.get(state.activeId)
    : undefined;
  const nextCandidate = findNextCandidate(state, state.activeId);
  const isEpisodic = details.type === "series" || details.format === "series";

  const clearConnectionTimer = useCallback(() => {
    if (connectionTimerRef.current !== null) {
      clearTimeout(connectionTimerRef.current);
      connectionTimerRef.current = null;
    }
  }, []);

  const failActive = useCallback(
    (id: string, reason: string) => {
      const key = `${id}:${state.attempt}`;
      if (failureKeyRef.current === key) return;
      failureKeyRef.current = key;
      clearConnectionTimer();
      setFailureMessage(reason);
      setQualities([]);
      setSelectedQuality(AUTO_QUALITY);
      selectedQualityRef.current = AUTO_QUALITY;
      dispatch({ type: "fail", id, reason, autoFallback });
    },
    [autoFallback, clearConnectionTimer, state.attempt],
  );

  const markPlaying = useCallback(
    (id: string, embedded: boolean) => {
      clearConnectionTimer();
      dispatch({ type: "playing", id, embedded });
    },
    [clearConnectionTimer],
  );

  useEffect(() => {
    if (!activeSource) {
      clearConnectionTimer();
      return;
    }

    connectionTimerRef.current = setTimeout(() => {
      failActive(
        activeSource.id,
        "The server did not start loading within 15 seconds.",
      );
    }, CONNECT_TIMEOUT_MS);

    return clearConnectionTimer;
  }, [activeSource, state.attempt, clearConnectionTimer, failActive]);

  useEffect(() => {
    const video = videoRef.current;
    const source = activeSource;
    if (!video || !source || !isNativeStreamSource(source)) return;

    let cancelled = false;
    let attachedEngine: EngineHandle | null = null;
    const onLoadedMetadata = () => {
      clearConnectionTimer();
      const resumePosition = resumePositionRef.current;
      if (
        resumePosition !== undefined &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        video.currentTime = Math.max(
          0,
          Math.min(resumePosition, video.duration - 1),
        );
        resumePositionRef.current = undefined;
      }
      dispatch({ type: "loaded", id: source.id });
    };
    const onPlaying = () => markPlaying(source.id, false);
    const onError = () =>
      failActive(source.id, describeMediaError(video.error));

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("error", onError);

    void attachEngine(video, source, {
      onFatal: (reason) => failActive(source.id, reason),
      onQualities: (options) => {
        if (!cancelled) setQualities(options);
      },
    })
      .then((handle) => {
        if (cancelled) {
          handle.destroy();
          return;
        }
        attachedEngine = handle;
        engineRef.current = handle;
        handle.setQuality(selectedQualityRef.current);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          failActive(
            source.id,
            error instanceof Error
              ? error.message
              : "The server could not be loaded.",
          );
        }
      });

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("error", onError);
      if (engineRef.current === attachedEngine) engineRef.current = null;
      attachedEngine?.destroy();
    };
  }, [
    activeSource,
    state.attempt,
    clearConnectionTimer,
    failActive,
    markPlaying,
  ]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = muted;
  }, [volume, muted, activeSource]);

  const checkServers = async () => {
    setChecking(true);
    setProbes(
      Object.fromEntries(
        sources.map((source) => [
          source.id,
          {
            status: "skipped",
            message: "Check in progress.",
          } satisfies ProbeResult,
        ]),
      ),
    );
    try {
      const results = await Promise.all(
        sources.map(
          async (source) => [source.id, await probeStream(source)] as const,
        ),
      );
      setProbes(Object.fromEntries(results));
    } finally {
      setChecking(false);
    }
  };

  const chooseServer = (source: StreamSource) => {
    failureKeyRef.current = null;
    setFailureMessage(null);
    setQualities([]);
    setSelectedQuality(AUTO_QUALITY);
    selectedQualityRef.current = AUTO_QUALITY;
    setPreferredServer(source.server);
    dispatch({ type: "select", id: source.id });
  };

  const retryAll = () => {
    failureKeyRef.current = null;
    setFailureMessage(null);
    setQualities([]);
    setSelectedQuality(AUTO_QUALITY);
    selectedQualityRef.current = AUTO_QUALITY;
    dispatch({ type: "retryAll" });
  };

  const tryNextServer = () => {
    if (!nextCandidate) return;
    const nextSource = sourceById.get(nextCandidate);
    if (nextSource) chooseServer(nextSource);
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0)
      return;
    if (
      video.currentTime - lastProgressRef.current < 15 &&
      video.currentTime < video.duration - 1
    ) {
      return;
    }
    lastProgressRef.current = video.currentTime;
    saveProgress({
      item: details,
      positionSeconds: video.currentTime,
      durationSeconds: video.duration,
      season: selection?.season.number,
      episode: selection?.episode.number,
      episodeLabel: selection
        ? `S${selection.season.number} E${selection.episode.number}`
        : undefined,
    });
  };

  const handleVolumeChange = () => {
    const video = videoRef.current;
    if (video) setVolume(video.volume, video.muted);
  };

  const activeHealth = state.activeId
    ? state.health[state.activeId]
    : undefined;
  if (sources.length === 0) {
    return (
      <Empty className="min-h-80 rounded-2xl bg-card/50 ring-1 ring-white/8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertTriangle />
          </EmptyMedia>
          <EmptyTitle>No playable servers found</EmptyTitle>
          <EmptyDescription>
            The stream endpoint returned no safe, supported sources for this
            title or episode.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div
      className={`mx-auto grid w-full max-w-[1800px] gap-5 px-4 py-6 md:px-8 ${
        theaterMode ? "grid-cols-1" : "lg:grid-cols-[minmax(0,1fr)_340px]"
      }`}
    >
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={titlePath(details.id)}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              &larr; Back to title
            </Link>
            <h1 className="mt-1 truncate font-display text-2xl font-bold md:text-3xl">
              {details.title}
              {selection && (
                <span className="ml-2 text-base font-medium text-muted-foreground">
                  S{selection.season.number} E{selection.episode.number}
                </span>
              )}
            </h1>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="gap-2"
            onClick={toggleTheaterMode}
            aria-pressed={theaterMode}
          >
            {theaterMode ? (
              <Shrink className="size-4" />
            ) : (
              <Expand className="size-4" />
            )}
            {theaterMode ? "Exit theater mode" : "Theater mode"}
          </Button>
        </div>

        <div
          className={`relative mx-auto aspect-video w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10 ${
            theaterMode ? "max-h-[78vh] max-w-[1400px]" : ""
          }`}
        >
          <video
            key={`${state.activeId ?? "none"}:${state.attempt}`}
            ref={videoRef}
            className={`size-full object-contain ${
              activeSource?.kind === "embed" ? "hidden" : ""
            }`}
            controls
            playsInline
            preload="metadata"
            onTimeUpdate={onTimeUpdate}
            onVolumeChange={handleVolumeChange}
            aria-label={`Play ${details.title}`}
          >
            {activeSource?.subtitles.map((track) => (
              <track
                key={`${track.url}-${track.language}`}
                kind="subtitles"
                src={track.url}
                srcLang={track.language}
                label={track.label}
              />
            ))}
          </video>

          {activeSource?.kind === "embed" && (
            <iframe
              key={`${activeSource.id}:${state.attempt}`}
              src={activeSource.url}
              title={`${details.title} on ${activeSource.server}`}
              className="size-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
              onLoad={() => markPlaying(activeSource.id, true)}
              onError={() =>
                failActive(
                  activeSource.id,
                  "The embedded player could not be loaded.",
                )
              }
            />
          )}

          {activeHealth?.status === "connecting" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white">
                <LoaderCircle className="size-4 animate-spin" /> Connecting to{" "}
                {activeSource?.server}
              </span>
            </div>
          )}
          {activeHealth?.status === "failed" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 p-6 text-center">
              <AlertTriangle className="size-8 text-destructive" />
              <p className="max-w-lg text-sm text-white/85">
                {failureMessage ?? activeHealth.reason}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {nextCandidate && (
                  <Button size="sm" onClick={tryNextServer} className="gap-2">
                    <Play className="size-3.5" /> Try next server
                  </Button>
                )}
                <Button size="sm" variant="secondary" onClick={retryAll}>
                  Retry all servers
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-card/50 p-3 ring-1 ring-white/8">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Quality</span>
            <select
              aria-label="Playback quality"
              value={selectedQuality}
              onChange={(event) => {
                const quality = Number(event.target.value);
                selectedQualityRef.current = quality;
                setSelectedQuality(quality);
                engineRef.current?.setQuality(quality);
              }}
              className="h-9 rounded-lg border border-white/10 bg-background px-2 text-sm"
              disabled={qualities.length === 0}
            >
              <option value={AUTO_QUALITY}>Auto</option>
              {qualities.map((quality) => (
                <option key={quality.id} value={quality.id}>
                  {quality.label}
                </option>
              ))}
            </select>
          </label>
          {activeSource?.language && (
            <span className="text-sm text-muted-foreground">
              Audio: {activeSource.language}
            </span>
          )}
          {activeSource?.note && (
            <span className="ml-auto text-xs text-muted-foreground">
              {activeSource.note}
            </span>
          )}
        </div>
      </div>

      <aside
        className={`min-w-0 space-y-5 ${theaterMode ? "mx-auto w-full max-w-[1400px]" : ""}`}
      >
        <ServerPanel
          sources={sourceById}
          order={state.order}
          activeId={state.activeId}
          health={state.health}
          probes={probes}
          onSelect={chooseServer}
          onCheck={() => void checkServers()}
          checking={checking}
        />
        {isEpisodic && (
          <section className="space-y-3 rounded-2xl bg-card/60 p-4 ring-1 ring-white/8">
            <h2 className="font-display text-lg font-semibold">Episodes</h2>
            <p className="text-xs text-muted-foreground">
              Changing episodes loads that episode&apos;s stream list.
            </p>
            <div className="[&_h2]:hidden">
              <EpisodePicker
                details={details}
                selection={selection}
                onSelect={select}
              />
            </div>
          </section>
        )}
      </aside>
    </div>
  );
}

function EpisodePicker({
  details,
  selection,
  onSelect,
}: {
  details: ContentDetails;
  selection: ReturnType<typeof useEpisodeSelection>["selection"];
  onSelect: (season: number, episode: number) => void;
}) {
  return (
    <div className="space-y-3">
      {selection && (
        <p className="text-sm font-medium">
          {selection.season.title ?? `Season ${selection.season.number}`} ·{" "}
          {selection.episode.title ?? `Episode ${selection.episode.number}`}
        </p>
      )}
      <EpisodeOptions
        details={details}
        selection={selection}
        onSelect={onSelect}
      />
    </div>
  );
}

function EpisodeOptions({
  details,
  selection,
  onSelect,
}: {
  details: ContentDetails;
  selection: ReturnType<typeof useEpisodeSelection>["selection"];
  onSelect: (season: number, episode: number) => void;
}) {
  const playableSeasons = details.seasonList.filter(
    (season) => season.episodes.length > 0,
  );
  if (!selection || playableSeasons.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No episode guide is available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1 text-xs text-muted-foreground">
        Season
        <select
          aria-label="Choose season"
          value={selection.season.number}
          onChange={(event) => {
            const season = playableSeasons.find(
              (item) => item.number === Number(event.target.value),
            );
            if (season) onSelect(season.number, season.episodes[0].number);
          }}
          className="h-9 w-full rounded-lg border border-white/10 bg-background px-2 text-sm text-foreground"
        >
          {playableSeasons.map((season) => (
            <option key={season.number} value={season.number}>
              {season.title ?? `Season ${season.number}`}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-xs text-muted-foreground">
        Episode
        <select
          aria-label="Choose episode"
          value={selection.episode.number}
          onChange={(event) =>
            onSelect(selection.season.number, Number(event.target.value))
          }
          className="h-9 w-full rounded-lg border border-white/10 bg-background px-2 text-sm text-foreground"
        >
          {selection.season.episodes.map((episode) => (
            <option key={episode.id} value={episode.number}>
              {episode.number}. {episode.title ?? `Episode ${episode.number}`}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
