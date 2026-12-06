"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { request } from "@/lib/request";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function DisplayResult({ libId }) {
  const [thread, setThread] = useState();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const endpoint = `/api/threads/${libId}`;

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let attempts = 0;
    async function load() {
      try {
        const result = await request(endpoint, undefined, controller.signal);
        if (controller.signal.aborted) return;
        setThread(result);
        if (!result.Chats.some((chat) => chat.status === "pending")) return;
        if (++attempts >= 60) {
          setError("The answer is taking longer than expected. Refresh to check its status.");
          return;
        }
        timer = setTimeout(load, 2500);
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message);
      }
    }
    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [endpoint, refresh]);

  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = new FormData(form).get("question");
    setSending(true);
    setError("");
    try {
      await request(endpoint, { input });
      form.reset();
      setRefresh((value) => value + 1);
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="wrap thread-page py-10">
      {error && <p role="alert" className="mb-4">{error}</p>}
      {!thread && !error && <p role="status">Loading thread…</p>}
      {thread && (
        <>
          <h1 className="text-3xl font-bold">{thread.searchInput}</h1>
          {thread.Chats.map((chat, index) => (
            <article key={chat.id} className="mt-7 border-b pb-7">
              {index > 0 && <h2 className="mb-3 text-xl font-semibold">{chat.userSearchInput}</h2>}
              <Tabs defaultValue="answer">
                <TabsList>
                  <TabsTrigger value="answer">Answer</TabsTrigger>
                  <TabsTrigger value="sources">Sources</TabsTrigger>
                  <TabsTrigger value="images">Images</TabsTrigger>
                </TabsList>
                <TabsContent value="answer">
                  {chat.aiResp ? <ReactMarkdown className="answer-copy">{chat.aiResp}</ReactMarkdown>
                    : <p className="mt-3" role="status">{chat.status === "failed"
                      ? "An answer could not be generated. You can ask again below."
                      : "Writing the answer…"}</p>}
                </TabsContent>
                <TabsContent value="sources">
                  <ul className="grid gap-4 pt-3">
                    {chat.searchResult?.map((source, index) => (
                      <li key={`${source.url}-${index}`}>
                        <a className="font-semibold underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                        <p>{source.description}</p>
                      </li>
                    ))}
                  </ul>
                  {!chat.searchResult?.length && <p>No sources found.</p>}
                </TabsContent>
                <TabsContent value="images">
                  <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-3">
                    {chat.searchResult?.filter((source) => source.thumbnail?.startsWith("https://")).map((source, index) => (
                      <a key={`${source.url}-${index}`} href={source.url} target="_blank" rel="noreferrer">
                        <img src={source.thumbnail} alt={source.title} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
                      </a>
                    ))}
                  </div>
                  {!chat.searchResult?.some((source) => source.thumbnail?.startsWith("https://")) && <p>No images were returned with these sources.</p>}
                </TabsContent>
              </Tabs>
            </article>
          ))}
          <form className="mt-8 space-y-3" onSubmit={send}>
            <label htmlFor="follow-up" className="block font-semibold">Ask a follow-up</label>
            <div className="flex flex-wrap gap-3">
              <input id="follow-up" name="question" required maxLength={1000} className="min-w-0 flex-1 rounded-md border px-3 py-2" />
              <Button disabled={sending}>{sending ? "Sending…" : "Send question"}</Button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
