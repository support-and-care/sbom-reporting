import { afterEach, describe, expect, it, vi } from "vitest";
import { checkConfiguration, missingConfiguration } from "./startup";

const valid = { DT_API_URL: "https://dt.example.org", DT_API_KEY: "secret" };

describe("missingConfiguration", () => {
  it("names every setting that is missing or blank", () => {
    expect(missingConfiguration(valid)).toEqual([]);
    expect(missingConfiguration({ DT_API_KEY: "  " })).toEqual([
      "DT_API_URL",
      "DT_API_KEY",
    ]);
  });
});

describe("checkConfiguration", () => {
  afterEach(() => vi.restoreAllMocks());

  function run(env: Record<string, string>) {
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation((() => undefined) as never);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    checkConfiguration(env);
    return { exit, error };
  }

  it("stops a production server without its configuration", () => {
    const { exit, error } = run({ NODE_ENV: "production", DT_API_KEY: "x" });
    expect(exit).toHaveBeenCalledWith(1);
    expect(error.mock.calls[0][0]).toContain("DT_API_URL");
    expect(error.mock.calls[0][0]).not.toContain("DT_API_KEY");
  });

  it("lets a configured production server start", () => {
    expect(
      run({ NODE_ENV: "production", ...valid }).exit,
    ).not.toHaveBeenCalled();
  });

  it("does not check in development, which serves fake data", () => {
    expect(run({ NODE_ENV: "development" }).exit).not.toHaveBeenCalled();
  });
});
