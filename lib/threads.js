import "server-only";
import { auth } from "@clerk/nextjs/server";
import { database } from "@/services/supabase";
import { searchEnabled } from "@/lib/config";
import { searchWeb } from "@/lib/search";
import { inngest } from "@/inngest/client";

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

export async function queueAnswer(db, libId, input, type, webResults) {
  const results = webResults ?? await searchWeb(input, type === "research" ? 15 : 8);
  const searchResult = results.map((item) => ({
    title: item.title,
    description: item.description,
    long_name: item.profile?.long_name,
    img: item.profile?.img,
    url: item.url,
    thumbnail: item.thumbnail?.src,
  }));

  const { data: chat, error } = await db.from("Chats")
    .insert({ libId, searchResult, userSearchInput: input, status: "pending" })
    .select("id")
    .single();
  if (error) throw error;

  try {
    await inngest.send({ id: `answer-${chat.id}`, name: "destruct/answer.requested", data: { chatId: chat.id } });
  } catch {
    const { error: updateError } = await db.from("Chats")
      .update({ status: "failed" }).eq("id", chat.id).eq("status", "pending");
    if (updateError) throw updateError;
  }
}
