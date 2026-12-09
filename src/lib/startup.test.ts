import { describe, expect, it } from "vitest";
import { readDtConfig } from "./dt/config";
import { checkStartup } from "./startup";

const valid = { DT_API_URL: "https://dt.example.org/", DT_API_KEY: "secret" };

describe("readDtConfig", () => {
  it("returns the settings without a trailing slash", () => {
    expect(readDtConfig(valid)).toEqual({
      ok: true,
      config: { baseUrl: "https://dt.example.org", apiKey: "secret" },
    });
  });

  it("lists every missing setting", () => {
    expect(readDtConfig({ DT_API_KEY: "  " })).toEqual({
      ok: false,
      problems: ["DT_API_URL is not set", "DT_API_KEY is not set"],
    });
  });

  it("rejects a URL that is not http(s)", () => {
    expect(readDtConfig({ ...valid, DT_API_URL: "dt.example.org" })).toEqual({
      ok: false,
      problems: ["DT_API_URL must be an http(s) URL"],
    });
  });
});

describe("checkStartup", () => {
  it("starts when the configuration is complete", () => {
    expect(checkStartup({ ...valid, NODE_ENV: "production" })).toEqual({
      action: "start",
    });
  });

  it("refuses to start in production without configuration", () => {
    const check = checkStartup({ NODE_ENV: "production", DT_API_KEY: "x" });
    expect(check).toEqual({
      action: "abort",
      message:
        "Missing or invalid configuration: DT_API_URL is not set. See .env.example.",
    });
  });

  it("does not check in development, which serves fake data", () => {
    expect(checkStartup({ NODE_ENV: "development" })).toEqual({
      action: "start",
    });
  });

  it("only warns outside production and development", () => {
    expect(checkStartup({ NODE_ENV: "test" }).action).toBe("warn");
  });

  it("does not check during the production build", () => {
    expect(
      checkStartup({
        NODE_ENV: "production",
        NEXT_PHASE: "phase-production-build",
      }),
    ).toEqual({ action: "start" });
  });

  it("never puts the API key in the message", () => {
    const check = checkStartup({
      NODE_ENV: "production",
      DT_API_URL: "ftp://dt",
      DT_API_KEY: "top-secret",
    });
    expect(check.action).toBe("abort");
    expect(JSON.stringify(check)).not.toContain("top-secret");
  });
});
