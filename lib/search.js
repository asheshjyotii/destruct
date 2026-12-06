import "server-only";

export async function searchWeb(input, count = 8) {
  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.search = new URLSearchParams({ q: input, count, text_decorations: false });
  if (!process.env.BRAVE_API_KEY) throw new Error("Brave Search setup is pending.");
  const response = await fetch(url, {
    headers: { "X-Subscription-Token": process.env.BRAVE_API_KEY },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Brave Search returned ${response.status}`);
  const data = await response.json();
  return (data.web?.results || []).filter(({ url }) => /^https?:\/\//i.test(url));
}
