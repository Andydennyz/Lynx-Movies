import type { ContentType } from "@/services/api/types.ts";
import BrowsePage from "./_components/browse-page.tsx";

const CATEGORY_COPY: Record<ContentType, { title: string; description: string }> = {
  movie: { title: "Movies", description: "Feature films, from quiet dramas to big spectacles." },
  series: { title: "TV Series", description: "Seasons to settle into and series to binge." },
  anime: { title: "Anime", description: "Anime series and films. Filter by status to find what is airing." },
};

/** Movies / TV Series / Anime pages: Explore with the content type fixed. */
export default function CategoryPage({ type }: { type: ContentType }) {
  const { title, description } = CATEGORY_COPY[type];
  return <BrowsePage title={title} description={description} lockedType={type} />;
}
