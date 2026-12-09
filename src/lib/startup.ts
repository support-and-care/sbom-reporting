import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { describeConfigProblems, readDtConfig } from "@/lib/dt/config";
import { usesFakeData } from "@/lib/dt/profile";

type Env = Record<string, string | undefined>;

export type StartupCheck =
  { action: "start" } | { action: "warn" | "abort"; message: string };

/**
 * Decides whether the server may start. A production server without its
 * mandatory configuration refuses to start; other environments only warn.
 * Skipped during `next build`, because the configuration is read at run
 * time, and in development, which serves fake data and ignores it.
 */
export function checkStartup(env: Env = process.env): StartupCheck {
  if (env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return { action: "start" };
  if (usesFakeData(env)) return { action: "start" };

  const result = readDtConfig(env);
  if (result.ok) return { action: "start" };

  const message = describeConfigProblems(result.problems);
  return env.NODE_ENV === "production"
    ? { action: "abort", message }
    : { action: "warn", message };
}

/** Applies `checkStartup`, exiting the process when the server must not start. */
export function runStartupCheck() {
  const check = checkStartup();
  if (check.action === "warn") {
    console.warn(`[config] ${check.message}`);
  } else if (check.action === "abort") {
    console.error(`[config] ${check.message} The server will not start.`);
    process.exit(1);
  }
}
