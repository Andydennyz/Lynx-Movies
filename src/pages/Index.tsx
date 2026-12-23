import { motion } from "motion/react";
import { Database } from "lucide-react";
import { contentProvider } from "@/services/providers/provider-registry.ts";
import { usePreferencesStore, type HomeSectionId } from "@/stores/preferences-store.ts";
import CollectionRow from "./home/_components/collection-row.tsx";
import ContinueWatchingRow from "./home/_components/continue-watching-row.tsx";
import CustomizeHome from "./home/_components/customize-home.tsx";
import FeaturedHero from "./home/_components/featured-hero.tsx";
import GenreChips from "./home/_components/genre-chips.tsx";

function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function AnimeUniverse() {
  return (
    <div className="relative space-y-8 py-8">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-fuchsia-500/[0.06] to-transparent"
        aria-hidden
      />
      <CollectionRow
        collection="anime-popular"
        title="Anime Universe"
        subtitle="Popular anime"
        accent="anime"
      />
      <CollectionRow collection="anime-updated" title="Recently updated anime" accent="anime" />
      <CollectionRow collection="anime-ongoing" title="Ongoing anime" accent="anime" />
      <CollectionRow collection="anime-series" title="Anime series" accent="anime" />
      <CollectionRow collection="anime-movies" title="Anime movies" accent="anime" />
    </div>
  );
}

export default function Index() {
  const hidden = usePreferencesStore((s) => s.hiddenHomeSections);
  const show = (id: HomeSectionId) => !hidden.includes(id);
  const isMock = contentProvider.origin === "mock";

  return (
    <div className="pb-8">
      <FeaturedHero />

      <div className="relative z-10 -mt-6 space-y-10">
        {isMock && (
          <div className="mx-4 flex items-start gap-3 rounded-2xl bg-amber-400/10 p-3.5 text-sm ring-1 ring-amber-400/25 md:mx-8">
            <Database className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <p className="text-amber-100/90">
              <span className="font-semibold">Sample data.</span> These titles are fictional
              placeholders. They will be replaced as soon as your API endpoints are connected.
            </p>
          </div>
        )}

        <div className="flex justify-end px-4 md:px-8">
          <CustomizeHome />
        </div>

        {show("continue-watching") && <ContinueWatchingRow />}
        {show("trending") && (
          <Reveal>
            <CollectionRow
              collection="trending"
              title="Trending Now"
              subtitle="What everyone is watching right now"
              variant="landscape"
            />
          </Reveal>
        )}
        {show("popular-movies") && (
          <Reveal>
            <CollectionRow
              collection="popular-movies"
              title="Popular Movies"
              subtitle="Big screen favorites"
            />
          </Reveal>
        )}
        {show("popular-series") && (
          <Reveal>
            <CollectionRow
              collection="popular-series"
              title="Popular Series"
              subtitle="Binge-worthy seasons"
            />
          </Reveal>
        )}
        {show("anime") && <AnimeUniverse />}
        {show("recently-added") && (
          <Reveal>
            <CollectionRow
              collection="recently-added"
              title="Recently Added"
              subtitle="Fresh arrivals"
            />
          </Reveal>
        )}
        {show("genres") && (
          <Reveal>
            <GenreChips />
          </Reveal>
        )}
      </div>
    </div>
  );
}
