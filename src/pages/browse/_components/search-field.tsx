import { Search, X } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input.tsx";
import { useDebouncedCallback } from "@/hooks/use-debounce.ts";

type Props = {
  /** The committed value (from the URL). */
  value: string;
  onCommit: (value: string) => void;
};

/** Text field that commits to the URL after a short pause in typing. */
export default function SearchField({ value, onCommit }: Props) {
  const [text, setText] = useState(value);
  const [seenValue, setSeenValue] = useState(value);
  const [lastPushed, setLastPushed] = useState(value);

  // Pick up outside changes (reset button, "see all results") without
  // clobbering what the user is typing.
  if (value !== seenValue) {
    setSeenValue(value);
    if (value !== lastPushed) {
      setText(value);
      setLastPushed(value);
    }
  }

  const commit = useDebouncedCallback((next: string) => {
    setLastPushed(next);
    onCommit(next);
  }, 300);

  const change = (next: string) => {
    setText(next);
    commit(next.trim());
  };

  return (
    <div className="relative w-full md:max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder="Filter by title"
        aria-label="Filter by title"
        className="h-10 rounded-xl bg-white/[0.04] pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear title filter"
          onClick={() => {
            setText("");
            commit.cancel();
            setLastPushed("");
            onCommit("");
          }}
          className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
