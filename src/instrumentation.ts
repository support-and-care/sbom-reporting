/** Runs once when a server instance starts, before it handles requests. */
export async function register() {
  // Exiting the process is only possible in the Node.js runtime.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { checkConfiguration } = await import("@/lib/startup");
  checkConfiguration();
}
