/** Route helpers so links are built in one place. */
export const titlePath = (id: string): string => `/title/${encodeURIComponent(id)}`;

/** Player route. Season/episode use the same ?s=&e= params as the details page. */
export const watchPath = (id: string, season?: number, episode?: number): string => {
  const base = `/watch/${encodeURIComponent(id)}`;
  return season !== undefined && episode !== undefined ? `${base}?s=${season}&e=${episode}` : base;
};
