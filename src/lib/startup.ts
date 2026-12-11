const MANDATORY = ["DT_API_URL", "DT_API_KEY"] as const;

type Env = Record<string, string | undefined>;

/** Names of the mandatory settings that are not set. */
export function missingConfiguration(env: Env = process.env): string[] {
  return MANDATORY.filter((name) => !env[name]?.trim());
}

/**
 * Stops a production server that lacks its mandatory configuration, naming
 * what is missing. Development serves fake data and needs none.
 */
export function checkConfiguration(env: Env = process.env) {
  if (env.NODE_ENV !== "production") return;
  const missing = missingConfiguration(env);
  if (missing.length === 0) return;
  console.error(
    `[config] Missing mandatory configuration: ${missing.join(", ")} (see .env.example). The server will not start.`,
  );
  process.exit(1);
}
