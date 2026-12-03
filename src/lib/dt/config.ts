/** Connection settings for the Dependency-Track API. */
export type DtConfig = {
  /** API server without a trailing slash, e.g. `https://dt.example.org`. */
  baseUrl: string;
  apiKey: string;
};

export type DtConfigResult =
  { ok: true; config: DtConfig } | { ok: false; problems: string[] };

type Env = Record<string, string | undefined>;

function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Reads the mandatory Dependency-Track settings and lists every problem at
 * once, so a misconfigured server can be fixed in one go. Never includes the
 * API key in a message.
 */
export function readDtConfig(env: Env = process.env): DtConfigResult {
  const baseUrl = env.DT_API_URL?.trim().replace(/\/+$/, "") ?? "";
  const apiKey = env.DT_API_KEY?.trim() ?? "";
  const problems: string[] = [];

  if (!baseUrl) {
    problems.push("DT_API_URL is not set");
  } else if (!isHttpUrl(baseUrl)) {
    problems.push("DT_API_URL must be an http(s) URL");
  }
  if (!apiKey) problems.push("DT_API_KEY is not set");

  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, config: { baseUrl, apiKey } };
}

/** One-line description of the problems, pointing to where they are documented. */
export function describeConfigProblems(problems: string[]) {
  return `Missing or invalid configuration: ${problems.join("; ")}. See .env.example.`;
}
