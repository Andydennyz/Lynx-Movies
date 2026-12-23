/** Route helpers so links are built in one place. */
export const titlePath = (id: string): string =>
  `/title/${encodeURIComponent(id)}`;

/** Player route. Season/episode use the same ?s=&e= params as the details page. */
export const watchPath = (
  id: string,
  season?: number,
  episode?: number,
  positionSeconds?: number,
): string => {
  const base = `/watch/${encodeURIComponent(id)}`;
  const params = new URLSearchParams();
  if (season !== undefined && episode !== undefined) {
    params.set("s", String(season));
    params.set("e", String(episode));
  }
  if (
    positionSeconds !== undefined &&
    Number.isFinite(positionSeconds) &&
    positionSeconds > 0
  ) {
    params.set("t", String(Math.floor(positionSeconds)));
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
};

export function parseResumePosition(value: string | null): number | undefined {
  if (value === null) return undefined;
  const position = Number(value);
  return Number.isFinite(position) && position > 0 ? position : undefined;
}
