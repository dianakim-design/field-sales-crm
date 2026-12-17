import "server-only";
import seed from "./seed.json";
import type { SandboxSeed } from "./store";

/** The bundled seed, sent to the browser only when the app runs as the sandbox. */
export const SANDBOX_SEED = seed as SandboxSeed;
