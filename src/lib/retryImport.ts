/**
 * Retries transient dynamic ES module import failures (e.g. brief dev-server restarts,
 * deploys rotating hashed chunks, or flaky mobile networks) before propagating the error.
 */
export function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError/i.test(
    msg
  );
}

export async function retryImport<T>(
  load: () => Promise<T>,
  retries = 2,
  baseDelayMs = 300
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await load();
    } catch (err) {
      lastError = err;
      if (attempt >= retries || !isDynamicImportError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
    }
  }
  throw lastError;
}
