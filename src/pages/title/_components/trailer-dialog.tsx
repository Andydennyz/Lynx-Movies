import { Clapperboard } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog.tsx";
import { Button } from "@/components/ui/button.tsx";
import { parseTrailerUrl } from "@/lib/trailer.ts";
import { useState } from "react";

type Props = { title: string; trailerUrl?: string };

/** Trailer button + modal. Disabled with an honest label when no valid trailer exists. */
export default function TrailerDialog({ title, trailerUrl }: Props) {
  const [open, setOpen] = useState(false);
  const source = parseTrailerUrl(trailerUrl);

  return (
    <>
      <Button
        size="lg"
        variant="secondary"
        className="gap-2 rounded-xl bg-white/12 px-5 text-white backdrop-blur hover:bg-white/20 disabled:opacity-50"
        disabled={!source}
        title={source ? undefined : "No trailer is available for this title"}
        onClick={() => setOpen(true)}
      >
        <Clapperboard className="size-4" />
        {source ? "Trailer" : "No trailer"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl gap-0 overflow-hidden border-white/10 bg-black p-0 sm:max-w-4xl">
          <DialogTitle className="sr-only">{title} trailer</DialogTitle>
          <DialogDescription className="sr-only">Trailer video for {title}</DialogDescription>
          <div className="aspect-video w-full bg-black">
            {open && source?.kind === "embed" && (
              <iframe
                src={source.src}
                title={`${title} trailer`}
                className="size-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                // No top-navigation or form access: the embed can only play video.
                sandbox="allow-scripts allow-same-origin allow-presentation"
              />
            )}
            {open && source?.kind === "video" && (
              <video src={source.src} controls autoPlay className="size-full" />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
