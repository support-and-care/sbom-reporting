import "server-only";

import { connection } from "next/server";
import { fakeDtResponse } from "@/lib/dt/fake/server";
import { usesFakeData } from "@/lib/dt/profile";

const TIMEOUT_MS = 15_000;
const PAGE_SIZE = 100;
const DEFAULT_MAX_PAGES = 10;

type QueryValue = string | number | boolean | null | undefined;

class DtApiError extends Error {
  constructor(
    readonly status: number,
    readonly endpoint: string,
  ) {
    super(`Dependency-Track API request failed: ${endpoint} (${status})`);
    this.name = "DtApiError";
  }
}

class DtConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DtConfigError";
  }
}

type DtResponse<T> = {
  data: T;
  /** Value of `X-Total-Count`, present on paginated endpoints. */
  total: number | null;
};

/** Stands in for the API server in the dev profile; never contacted. */
const FAKE_CONFIG = { baseUrl: "http://fake-dependency-track", apiKey: "" };

let announcedFakeData = false;

function fakeConfig() {
  if (!announcedFakeData) {
    console.info(
      `[dependency-track] Fake profile (APP_PROFILE=${process.env.APP_PROFILE}): serving fake data instead of DT_API_URL.`,
    );
    announcedFakeData = true;
  }
  return FAKE_CONFIG;
}

function config() {
  const baseUrl = process.env.DT_API_URL?.replace(/\/+$/, "");
  const apiKey = process.env.DT_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new DtConfigError(
      "DT_API_URL and DT_API_KEY must be set (see .env.example).",
    );
  }
  return { baseUrl, apiKey };
}

type RequestOptions = {
  /**
   * Marks the current render as dynamic, so report data is read at request
   * time and never baked in at build time. Only data caches that refresh in
   * the background, outside a request, turn this off.
   */
  dynamic?: boolean;
};

/** Authenticated GET that throws `DtApiError` unless the response is OK. */
async function request(
  path: string,
  query: Record<string, QueryValue>,
  accept: string,
  { dynamic = true }: RequestOptions,
): Promise<{ response: Response; url: URL }> {
  if (dynamic) await connection();
  const fake = usesFakeData();
  const { baseUrl, apiKey } = fake ? fakeConfig() : config();

  const url = new URL(`${baseUrl}/api${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== null && value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  let response: Response;
  try {
    response = fake
      ? fakeDtResponse(url)
      : await fetch(url, {
          headers: { Accept: accept, "X-Api-Key": apiKey },
          cache: "no-store",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
  } catch (error) {
    console.error(`[dependency-track] GET ${url.pathname} failed:`, error);
    throw new DtApiError(0, url.pathname);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(
      `[dependency-track] GET ${url.pathname}${url.search} -> ${response.status}`,
      body.slice(0, 500),
    );
    throw new DtApiError(response.status, url.pathname);
  }
  return { response, url };
}

/**
 * Performs an authenticated GET against the Dependency-Track REST API.
 * The API key is read from the environment and never sent to the browser.
 */
export async function dtGet<T>(
  path: string,
  query: Record<string, QueryValue> = {},
  options: RequestOptions = {},
): Promise<DtResponse<T>> {
  const { response, url } = await request(
    path,
    query,
    "application/json",
    options,
  );

  const total = response.headers.get("X-Total-Count");
  const text = await response.text();
  let data: T;
  try {
    data = (text ? JSON.parse(text) : null) as T;
  } catch (error) {
    console.error(
      `[dependency-track] GET ${url.pathname} returned invalid JSON:`,
      error,
    );
    throw new DtApiError(response.status, url.pathname);
  }
  return { data, total: total === null ? null : Number(total) };
}

/**
 * Performs an authenticated GET and returns the response as is, for content
 * that is passed through rather than parsed, such as SBOM exports.
 */
export async function dtGetRaw(
  path: string,
  query: Record<string, QueryValue>,
  accept: string,
): Promise<Response> {
  return (await request(path, query, accept, {})).response;
}

/**
 * Fetches every page of a paginated endpoint, up to `maxPages` pages of
 * `PAGE_SIZE` items. Dependency-Track only paginates when both `pageNumber`
 * and `pageSize` are sent.
 */
export async function dtGetAll<T>(
  path: string,
  query: Record<string, QueryValue> = {},
  {
    maxPages = DEFAULT_MAX_PAGES,
    ...options
  }: RequestOptions & { maxPages?: number } = {},
): Promise<{ items: T[]; truncated: boolean }> {
  const fetchPage = (pageNumber: number) =>
    dtGet<T[]>(path, { ...query, pageNumber, pageSize: PAGE_SIZE }, options);

  const first = await fetchPage(1);
  const total = first.total ?? first.data?.length ?? 0;
  const pageCount = Math.min(Math.ceil(total / PAGE_SIZE), maxPages);
  const rest = await Promise.all(
    Array.from({ length: Math.max(pageCount - 1, 0) }, (_, index) =>
      fetchPage(index + 2),
    ),
  );
  const items = [first, ...rest].flatMap((response) => response.data ?? []);
  return { items, truncated: total > items.length };
}

/**
 * Runs a Dependency-Track read and returns `undefined` when the API is not
 * configured or unavailable, so pages can show a fallback instead of failing.
 */
export async function loadFromDt<T>(
  load: () => Promise<T>,
): Promise<T | undefined> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof DtConfigError) {
      console.error(`[dependency-track] ${error.message}`);
      return undefined;
    }
    if (error instanceof DtApiError) return undefined;
    throw error;
  }
}
