/** Runs once when a server instance starts, before it handles requests. */
export async function register() {
  // The check exits the process, which only the Node.js runtime can do.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { runStartupCheck } = await import("@/lib/startup");
  runStartupCheck();
}
