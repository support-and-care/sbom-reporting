type Env = Record<string, string | undefined>;

/**
 * Whether the dev profile is on (`APP_PROFILE=dev`), which serves fake
 * Dependency-Track data so the app runs without an instance. Never in
 * production, so a stray setting cannot hide real data.
 */
export function usesFakeData(env: Env = process.env): boolean {
  return env.APP_PROFILE === "dev" && env.NODE_ENV !== "production";
}
