type Env = Record<string, string | undefined>;

/** `DT_API_URL` value that serves fake data instead of a real instance. */
export const FAKE_DT_API_URL = "fake";

/**
 * Whether fake Dependency-Track data is served instead of a real instance:
 * - `DT_API_URL=fake`: in any build, e.g. for a deployment without
 *   Dependency-Track credentials. Production never sets it.
 * - No `DT_API_URL` in development (`NODE_ENV=development`, set by
 *   `next dev`), so the app runs without any configuration. A production
 *   server without it still fails instead of showing fake data.
 */
export function usesFakeData(env: Env = process.env): boolean {
  const url = env.DT_API_URL?.trim() ?? "";
  if (url === FAKE_DT_API_URL) return true;
  return env.NODE_ENV === "development" && !url;
}
