import "server-only";

import { absoluteUrl, publicEnv } from "@/lib/env";

/**
 * Tells Bing and other IndexNow engines that pages changed. ChatGPT search
 * leans on Bing, so this shortens the wait there too. Off without a key.
 */
export async function pingIndexNow(paths: string[]): Promise<void> {
  const key = process.env.INDEXNOW_KEY;
  const { host, protocol } = new URL(publicEnv.appUrl);
  if (!key || protocol !== "https:" || paths.length === 0) return;
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: absoluteUrl("/indexnow.txt"),
        urlList: paths.map(absoluteUrl),
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) console.error(`IndexNow answered ${response.status}`);
  } catch (error) {
    console.error("IndexNow ping failed", error);
  }
}
