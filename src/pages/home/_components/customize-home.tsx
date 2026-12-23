import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import {
  HOME_SECTION_LABELS,
  usePreferencesStore,
  type HomeSectionId,
} from "@/stores/preferences-store.ts";

const IDS = Object.keys(HOME_SECTION_LABELS) as HomeSectionId[];

/** Lets the user choose which sections appear on Home (saved locally). */
export default function CustomizeHome() {
  const hidden = usePreferencesStore((s) => s.hiddenHomeSections);
  const toggle = usePreferencesStore((s) => s.toggleHomeSection);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-2">
          <SlidersHorizontal className="size-4" /> Customize home
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Customize your home page</DialogTitle>
          <DialogDescription>Choose which sections you want to see.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-1">
          {IDS.map((id) => (
            <li key={id} className="flex items-center justify-between rounded-xl px-2 py-2.5 hover:bg-white/5">
              <label htmlFor={`section-${id}`} className="flex-1 cursor-pointer text-sm font-medium">
                {HOME_SECTION_LABELS[id]}
              </label>
              <Switch
                id={`section-${id}`}
                checked={!hidden.includes(id)}
                onCheckedChange={() => toggle(id)}
              />
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
