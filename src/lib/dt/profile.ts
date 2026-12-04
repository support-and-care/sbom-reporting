type Env = Record<string, string | undefined>;

/**
 * Whether fake Dependency-Track data is served instead of a real instance:
 * only in development (`NODE_ENV=development`, set by `next dev`) when no
 * `DT_API_URL` is configured. A production server always uses the real API,
 * so it can never show fake data.
 */
export function usesFakeData(env: Env = process.env): boolean {
  return env.NODE_ENV === "development" && !env.DT_API_URL?.trim();
}
