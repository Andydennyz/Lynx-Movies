import type { StreamSource } from "@/services/api/types.ts";
import type { StreamKind } from "@/services/api/types.ts";

export const AUTO_QUALITY = -1;

export type QualityOption = { id: number; label: string; height: number };

export type EngineCallbacks = {
  /** The stream cannot continue. Called at most once by the player. */
  onFatal: (reason: string) => void;
  onQualities: (options: QualityOption[]) => void;
};

export type EngineHandle = {
  setQuality: (id: number) => void;
  destroy: () => void;
};

type Rendition = { height: number; bitrate: number };

/** Highest first, with a bitrate suffix only when two renditions share a height. */
export function toQualityOptions(renditions: Rendition[]): QualityOption[] {
  const heights = renditions.map((r) => r.height);
  return renditions
    .map((r, id) => {
      const base =
        r.height > 0 ? `${r.height}p` : `${Math.round(r.bitrate / 1000)} kbps`;
      const duplicate =
        r.height > 0 && heights.filter((h) => h === r.height).length > 1;
      return {
        id,
        height: r.height,
        label: duplicate
          ? `${base} · ${Math.round(r.bitrate / 1000)} kbps`
          : base,
      };
    })
    .sort((a, b) => b.height - a.height);
}

function attachDirect(video: HTMLVideoElement, url: string): EngineHandle {
  video.src = url;
  video.load();
  return {
    setQuality: () => {},
    destroy: () => {
      video.removeAttribute("src");
      video.load();
    },
  };
}

async function attachHls(
  video: HTMLVideoElement,
  url: string,
  callbacks: EngineCallbacks,
): Promise<EngineHandle> {
  const { default: Hls } = await import("hls.js");
  if (!Hls.isSupported()) {
    // Safari plays HLS natively without Media Source Extensions.
    if (video.canPlayType("application/vnd.apple.mpegurl"))
      return attachDirect(video, url);
    throw new Error("This browser cannot play HLS streams.");
  }
  const hls = new Hls({ enableWorker: true });
  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    callbacks.onQualities(
      toQualityOptions(
        hls.levels.map((l) => ({ height: l.height, bitrate: l.bitrate })),
      ),
    );
  });
  hls.on(Hls.Events.ERROR, (_event, data) => {
    if (!data.fatal) return;
    callbacks.onFatal(
      data.type === Hls.ErrorTypes.NETWORK_ERROR
        ? "Could not reach the stream."
        : "The stream could not be decoded.",
    );
  });
  hls.loadSource(url);
  hls.attachMedia(video);
  return {
    // -1 hands control back to adaptive bitrate.
    setQuality: (id) => {
      hls.currentLevel = id;
    },
    destroy: () => hls.destroy(),
  };
}

async function attachDash(
  video: HTMLVideoElement,
  url: string,
  callbacks: EngineCallbacks,
): Promise<EngineHandle> {
  const dashjs = await import("dashjs");
  if (!dashjs.supportsMediaSource())
    throw new Error("This browser cannot play DASH streams.");
  const player = dashjs.MediaPlayer().create();
  player.on("streamInitialized", () => {
    callbacks.onQualities(
      toQualityOptions(
        player
          .getRepresentationsByType("video")
          .map((r) => ({ height: r.height, bitrate: r.bandwidth })),
      ),
    );
  });
  player.on("error", () =>
    callbacks.onFatal("The stream could not be loaded."),
  );
  player.initialize(video, url, false);
  const setAuto = (enabled: boolean) =>
    player.updateSettings({
      streaming: { abr: { autoSwitchBitrate: { video: enabled } } },
    });
  return {
    setQuality: (id) => {
      setAuto(id === AUTO_QUALITY);
      if (id !== AUTO_QUALITY)
        player.setRepresentationForTypeByIndex("video", id);
    },
    destroy: () => player.destroy(),
  };
}

type NativeKind = Exclude<StreamKind, "embed">;

export function isNativeStreamSource(
  source: StreamSource,
): source is StreamSource & { kind: NativeKind } {
  return source.kind !== "embed";
}

/** Loads the engine for the source onto the video element. Engines load lazily. */
export async function attachEngine(
  video: HTMLVideoElement,
  source: StreamSource & { kind: NativeKind },
  callbacks: EngineCallbacks,
): Promise<EngineHandle> {
  switch (source.kind) {
    case "hls":
      return attachHls(video, source.url, callbacks);
    case "dash":
      return attachDash(video, source.url, callbacks);
    case "direct":
      return attachDirect(video, source.url);
  }
}

/** Short message for a native <video> error. */
export function describeMediaError(error: MediaError | null): string {
  switch (error?.code) {
    case MediaError.MEDIA_ERR_NETWORK:
      return "The connection to the stream was lost.";
    case MediaError.MEDIA_ERR_DECODE:
      return "The stream could not be decoded.";
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return "The stream is unavailable or its format is not supported.";
    default:
      return "Playback failed.";
  }
}
