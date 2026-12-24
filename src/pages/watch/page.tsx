import { AlertTriangle, Compass, SearchX } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { useEpisodeSelection } from "@/hooks/use-episode-selection.ts";
import { useStreams } from "@/hooks/use-streams.ts";
import { useTitleDetails } from "@/hooks/use-title-details.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentDetails } from "@/services/api/types.ts";
import { parseResumePosition } from "@/lib/routes.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import PlayerSession from "./_components/player-session.tsx";

function WatchMessage({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">{icon}</EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {children && <EmptyContent>{children}</EmptyContent>}
      </Empty>
    </div>
  );
}

function WatchContent({
  id,
  details,
}: {
  id: string;
  details: ContentDetails;
}) {
  const { selection } = useEpisodeSelection(details.seasonList);
  const [searchParams] = useSearchParams();
  const resumeAtSeconds = parseResumePosition(searchParams.get("t"));
  const autoPlay = searchParams.get("autoplay") === "1";
  const target = {
    titleId: id,
    season: selection?.season.number,
    episode: selection?.episode.number,
  };
  const streams = useStreams(target);

  if (!contentProvider.capabilities.streams) {
    return (
      <WatchMessage
        icon={<AlertTriangle />}
        title="Playback is not configured"
        description="TMDB supplies title information and trailers, not full-length streams. Add a playback provider to watch titles."
      >
        <Button asChild variant="secondary">
          <Link to={`/title/${encodeURIComponent(id)}`}>Back to title</Link>
        </Button>
      </WatchMessage>
    );
  }

  if (streams.isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (streams.isError) {
    return (
      <WatchMessage
        icon={<AlertTriangle />}
        title="Streams could not be loaded"
        description={getErrorMessage(streams.error)}
      >
        <div className="flex gap-2">
          <Button onClick={() => void streams.refetch()}>Try again</Button>
          <Button asChild variant="secondary">
            <Link to={`/title/${encodeURIComponent(id)}`}>Back to title</Link>
          </Button>
        </div>
      </WatchMessage>
    );
  }

  return (
    <PlayerSession
      key={`${id}:${target.season ?? ""}:${target.episode ?? ""}:${streams.data
        .map((source) => `${source.id}:${source.url}`)
        .join("|")}:${resumeAtSeconds ?? ""}`}
      details={details}
      sources={streams.data}
      resumeAtSeconds={resumeAtSeconds}
      autoPlay={autoPlay}
    />
  );
}

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const detailsQuery = useTitleDetails(id);

  if (!contentProvider.capabilities.details) {
    return (
      <WatchMessage
        icon={<AlertTriangle />}
        title="Title details are not available"
        description="A title details endpoint is required to load the selected movie or episode."
      >
        <Button asChild variant="secondary">
          <Link to="/explore">
            <Compass className="size-4" /> Explore titles
          </Link>
        </Button>
      </WatchMessage>
    );
  }

  if (detailsQuery.isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (detailsQuery.isError) {
    return (
      <WatchMessage
        icon={<AlertTriangle />}
        title="Title details could not be loaded"
        description={getErrorMessage(detailsQuery.error)}
      >
        <Button onClick={() => void detailsQuery.refetch()}>Try again</Button>
      </WatchMessage>
    );
  }

  if (!detailsQuery.data) {
    return (
      <WatchMessage
        icon={<SearchX />}
        title="Title not found"
        description="The title may have been removed or the link may be incorrect."
      >
        <Button asChild>
          <Link to="/explore">Explore titles</Link>
        </Button>
      </WatchMessage>
    );
  }

  return <WatchContent id={detailsQuery.data.id} details={detailsQuery.data} />;
}
