import { randomUUID } from "node:crypto";
import { searchWeb } from "@/lib/search";
import { saveAnswer, readQuestion, threadRoute } from "@/lib/threads";

export const maxDuration = 60;

export const GET = threadRoute(async (_request, _context, db, userId) => {
  const { data, error } = await db.from("Library")
    .select("libId, searchInput, created_at")
    .eq("ownerId", userId)
    .order("id", { ascending: false });
  if (error) throw error;
  return Response.json(data);
});

export const POST = threadRoute(async (request, _context, db, userId) => {
  const question = await readQuestion(request);
  if (!question) return Response.json({ error: "Enter a question of up to 1,000 characters." }, { status: 400 });
  const { input, type } = question;
  const results = await searchWeb(input, { count: type === "research" ? 15 : 8 });
  const libId = randomUUID();
  const { error } = await db.from("Library")
    .insert({ libId, ownerId: userId, searchInput: input, type });
  if (error) throw error;
  await saveAnswer(db, libId, input, type, results);
  return Response.json({ libId }, { status: 201 });
});
