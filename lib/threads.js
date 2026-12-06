import "server-only";
import { auth } from "@clerk/nextjs/server";
import { database } from "@/services/supabase";
import { searchEnabled } from "@/lib/config";
import { searchWeb } from "@/lib/search";
import { generateAnswer } from "@/lib/answer";

export function threadRoute(handler) {
  return async (request, context) => {
    if (!searchEnabled()) {
      return Response.json({ error: "Live search is awaiting service setup." }, { status: 503 });
    }
    const { userId } = await auth();
    if (!userId) return Response.json({ error: "Sign in to continue." }, { status: 401 });
    try {
      return await handler(request, context, database(), userId);
    } catch (error) {
      console.error("Thread request failed", error?.code ?? error?.name);
      return Response.json({ error: "The request failed. Please try again." }, { status: 502 });
    }
  };
}

export async function readQuestion(request) {
  const body = await request.json().catch(() => null);
  const input = typeof body?.input === "string" ? body.input.trim() : "";
  if (!input || input.length > 1000) return null;
  return { input, type: body?.type === "research" ? "research" : "search" };
}

export async function saveAnswer(db, libId, input, type, webResults) {
  const searchResult = webResults ?? await searchWeb(input, { count: type === "research" ? 15 : 8 });
  let aiResp = null;
  try {
    aiResp = await generateAnswer(input, searchResult);
  } catch (error) {
    console.error("Could not generate an answer:", error.message);
  }

  const { error } = await db.from("Chats").insert({
    libId,
    searchResult,
    userSearchInput: input,
    aiResp,
    status: aiResp ? "complete" : "failed",
  });
  if (error) throw error;
}
