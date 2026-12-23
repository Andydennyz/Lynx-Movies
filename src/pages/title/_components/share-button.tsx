import { Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button.tsx";

type Props = { title: string };

const canShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

/** Uses the native share sheet when the device has one, otherwise copies the link. */
export default function ShareButton({ title }: Props) {
  const handleShare = async () => {
    const url = window.location.href;
    if (canShare()) {
      try {
        await navigator.share({ title, url });
      } catch (error) {
        // Closing the share sheet is not an error worth reporting.
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          toast.error("Could not open the share menu.");
        }
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Could not copy the link. Copy it from the address bar instead.");
    }
  };

  const native = canShare();

  return (
    <Button
      size="lg"
      variant="secondary"
      className="gap-2 rounded-xl bg-white/12 px-5 text-white backdrop-blur hover:bg-white/20"
      onClick={() => void handleShare()}
    >
      {native ? <Share2 className="size-4" /> : <Link2 className="size-4" />}
      {native ? "Share" : "Copy link"}
    </Button>
  );
}
