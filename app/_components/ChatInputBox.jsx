"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { request } from "@/lib/request";

export default function ChatInputBox() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { libId } = await request("/api/threads", {
        input: form.get("question"),
        type: form.get("type"),
      });
      router.push(`/search/${libId}`);
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return (
    <form className="search-form" onSubmit={submit}>
      <label htmlFor="question">Your question</label>
      <input id="question" name="question" placeholder="What are you looking into?" required maxLength={1000} />
      <div className="search-controls">
        <select aria-label="Search mode" name="type">
          <option value="search">Search</option>
          <option value="research">Research</option>
        </select>
        <button className="hero-action" disabled={busy}>
          {busy ? "Searching…" : "Search the web"} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
