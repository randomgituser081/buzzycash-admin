import { gameInfo } from "@/lib/games";

export function GameBadge({ category }: { category: string }) {
  const g = gameInfo(category);
  return (
    <span className="inline-flex items-center gap-2">
      {g.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={g.image} alt="" className="size-7 rounded-md bg-surface-2 object-contain p-0.5" />
      ) : (
        <span className="size-7 rounded-md bg-surface-2" />
      )}
      <span className="font-medium text-ink">{g.name}</span>
    </span>
  );
}
