"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { request } from "@/lib/request";

export default function Library() {
  const [threads, setThreads] = useState();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    request("/api/threads", undefined, controller.signal)
      .then(setThreads)
      .catch((error) => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, []);

  return (
    <div className="wrap thread-page py-10">
      <h1 className="text-3xl font-bold">Library</h1>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!threads && !error && <p role="status" className="mt-4">Loading library…</p>}
      {threads?.length === 0 && <p className="mt-4">Your search threads will appear here.</p>}
      <ul className="mt-5 divide-y">
        {threads?.map((thread) => (
          <li key={thread.libId}>
            <Link href={`/search/${thread.libId}`} className="flex flex-wrap justify-between gap-2 py-4 hover:underline">
              <span>{thread.searchInput}</span>
              <time dateTime={thread.created_at}>{new Date(thread.created_at).toLocaleDateString()}</time>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
