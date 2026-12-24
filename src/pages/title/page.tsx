import { AlertTriangle, Compass, SearchX } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { useTitleDetails } from "@/hooks/use-title-details.ts";
import { getErrorMessage } from "@/services/api/client.ts";
import type { ContentDetails } from "@/services/api/types.ts";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import CreditsSection from "./_components/credits-section.tsx";
import DetailsHero from "./_components/details-hero.tsx";
import DetailsSkeleton from "./_components/details-skeleton.tsx";
import EpisodeSelector from "@/components/media/episode-selector.tsx";
import SimilarTitles from "./_components/similar-titles.tsx";
import WhereToWatch from "./_components/where-to-watch.tsx";
import NextTvmazeEpisode from "./_components/next-tvmaze-episode.tsx";
import { useEpisodeSelection } from "@/hooks/use-episode-selection.ts";
import { watchPath } from "@/lib/routes.ts";

function Message({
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
    <div className="mx-auto max-w-2xl px-4 py-24">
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

function isEpisodic(details: ContentDetails): boolean {
  return details.type === "series" || details.format === "series";
}

function DetailsBody({ details }: { details: ContentDetails }) {
  const { selection, select } = useEpisodeSelection(details.seasonList);
  const episodic = isEpisodic(details);
  const playLabel = !contentProvider.capabilities.streams
    ? "Streaming unavailable"
    : episodic && selection
      ? `Play S${selection.season.number} E${selection.episode.number}`
      : "Play";
  const playTo = !contentProvider.capabilities.streams
    ? null
    : selection
      ? watchPath(details.id, selection.season.number, selection.episode.number)
      : watchPath(details.id);

  return (
    <>
      <DetailsHero details={details} playLabel={playLabel} playTo={playTo} />
      <div className="space-y-12 px-0 py-10">
        <WhereToWatch item={details} />
        {episodic && (
          <div className="px-4 md:px-8">
            <EpisodeSelector
              seasons={details.seasonList}
              selection={selection}
              onSelect={select}
              fallbackImage={details.backdropUrl ?? details.posterUrl}
              declaredEpisodes={details.episodes}
            />
            <NextTvmazeEpisode item={details} />
          </div>
        )}
        <div className="px-4 md:px-8">
          <CreditsSection details={details} />
        </div>
        <SimilarTitles item={details} />
      </div>
    </>
  );
}

export default function TitlePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, isError, error, refetch } = useTitleDetails(id);

  // Opening a "similar" title keeps the same scroll container, so reset it manually.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  if (!contentProvider.capabilities.details) {
    return (
      <Message
        icon={<AlertTriangle />}
        title="Title details are not available"
        description="No details endpoint is configured for the connected API, so this page cannot load."
      >
        <Button asChild variant="secondary">
          <Link to="/explore">Back to Explore</Link>
        </Button>
      </Message>
    );
  }

  if (isPending) return <DetailsSkeleton />;

  if (isError) {
    return (
      <Message
        icon={<AlertTriangle />}
        title="This title could not be loaded"
        description={getErrorMessage(error)}
      >
        <div className="flex gap-2">
          <Button onClick={() => void refetch()}>Try again</Button>
          <Button asChild variant="secondary">
            <Link to="/explore">Back to Explore</Link>
          </Button>
        </div>
      </Message>
    );
  }

  if (data === null) {
    return (
      <Message
        icon={<SearchX />}
        title="Title not found"
        description="It may have been removed, or the link is incorrect."
      >
        <Button asChild>
          <Link to="/explore">
            <Compass className="size-4" /> Explore titles
          </Link>
        </Button>
      </Message>
    );
  }

  return <DetailsBody key={data.id} details={data} />;
}
