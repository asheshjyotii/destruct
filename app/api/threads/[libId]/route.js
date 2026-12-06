import { saveAnswer, readQuestion, threadRoute } from "@/lib/threads";

async function findThread(db, params, userId) {
  const { libId } = await params;
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(libId)) return null;

  const { error, data } = await db.from("Library")
    .select("libId, searchInput, type, created_at, Chats(id, userSearchInput, searchResult, aiResp, status)")
    .eq("libId", libId)
    .eq("ownerId", userId)
    .order("id", { referencedTable: "Chats", ascending: true })
    .maybeSingle();
  if (error) throw error;
  return data;
}

const missing = () => Response.json({ error: "Thread not found." }, { status: 404 });

export const maxDuration = 60;

export const GET = threadRoute(async (_request, { params }, db, userId) => {
  const thread = await findThread(db, params, userId);
  return thread ? Response.json(thread) : missing();
});

export const POST = threadRoute(async (request, { params }, db, userId) => {
  const question = await readQuestion(request);
  if (!question) return Response.json({ error: "Enter a question of up to 1,000 characters." }, { status: 400 });
  const thread = await findThread(db, params, userId);
  if (!thread) return missing();
  await saveAnswer(db, thread.libId, question.input, thread.type);
  return Response.json({ saved: true }, { status: 201 });
});
