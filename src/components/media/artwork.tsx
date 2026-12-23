import { Film } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils.ts";

type Props = {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
};

/** Lazy image with shimmer placeholder and an attractive fallback on failure. */
export default function Artwork({ src, alt, className, imgClassName, eager }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;
  const loaded = loadedSrc === src;

  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-accent via-card to-muted p-3 text-center"
        >
          <Film className="size-6 text-muted-foreground" />
          <span className="line-clamp-3 text-xs font-medium text-muted-foreground">{alt}</span>
        </div>
      ) : (
        <>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-secondary" />}
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className={cn(
              "size-full object-cover transition-opacity duration-500",
              loaded ? "opacity-100" : "opacity-0",
              imgClassName,
            )}
          />
        </>
      )}
    </div>
  );
}
