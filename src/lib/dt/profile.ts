type Env = Record<string, string | undefined>;

/**
 * Whether fake Dependency-Track data is served instead of a real instance:
 * - `APP_PROFILE=dev`: local development only, never in a production build,
 *   so a stray setting cannot hide real data.
 * - `APP_PROFILE=preview`: also in production builds, for preview
 *   deployments that have no Dependency-Track credentials. Set it only in
 *   the preview environment, never in production.
 */
export function usesFakeData(env: Env = process.env): boolean {
  if (env.APP_PROFILE === "preview") return true;
  return env.APP_PROFILE === "dev" && env.NODE_ENV !== "production";
}
