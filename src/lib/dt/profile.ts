type Env = Record<string, string | undefined>;

/**
 * Whether fake Dependency-Track data is served instead of a real instance:
 * whenever `NODE_ENV=development` (set by `next dev`), regardless of the
 * Dependency-Track configuration. Production builds always use the real API.
 */
export function usesFakeData(env: Env = process.env): boolean {
  return env.NODE_ENV === "development";
}
