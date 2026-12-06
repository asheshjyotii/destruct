import "server-only";

export async function searchWeb(input, { count = 8, topic = "general" } = {}) {
  if (!process.env.TAVILY_API_KEY) throw new Error("Tavily setup is pending.");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: input.slice(0, 400),
      max_results: count,
      topic,
      search_depth: "basic",
      auto_parameters: false,
      include_images: true,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) throw new Error(`Tavily Search returned ${response.status}`);
  const { results } = await response.json();
  if (!Array.isArray(results)) throw new Error("Tavily returned an invalid response.");

  return results
    .filter((item) => /^https?:\/\//i.test(item?.url))
    .map(({ title, content, url, images }) => {
      const thumbnail = images?.find((image) => /^https:\/\//i.test(image?.url))?.url;
      return { title, description: content, url, thumbnail };
    });
}
