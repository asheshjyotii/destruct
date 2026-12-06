import { auth } from "@clerk/nextjs/server";
import { searchWeb } from "@/lib/search";

export async function POST(request) {
  if (!(await auth()).userId) return Response.json({ error: "Sign in to use Discover." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const input = body?.searchInput?.trim?.();
  if (!input || input.length > 1000) return Response.json({ error: "Enter a valid query." }, { status: 400 });

  try {
    return Response.json({ web: { results: await searchWeb(input, { count: 12, topic: "news" }) } });
  } catch {
    return Response.json({ error: "Discovery is currently unavailable." }, { status: 502 });
  }
}
