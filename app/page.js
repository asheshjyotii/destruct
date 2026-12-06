import { Show } from "@clerk/nextjs";
import Link from "next/link";
import ChatInputBox from "./_components/ChatInputBox";
import { searchEnabled } from "@/lib/config";

export default function Home() {
  const ready = searchEnabled();

  return (
    <section className="search-hero">
      <div className="wrap search-hero-inner" data-enter>
        <div className="hero-text">
          <h1>AI search with sources.</h1>
          <p>Search the web, read an answer, and keep digging in the same thread.</p>
          {ready ? (
            <>
              <Show when="signed-in"><ChatInputBox /></Show>
              <Show when="signed-out"><Link className="hero-action" href="/sign-in">Sign in to search</Link></Show>
            </>
          ) : (
            <>
              <p className="search-status" role="status">Live search is awaiting service setup.</p>
              <div>
                <a className="hero-action" href="https://github.com/asheshjyotii/destruct#deploy-on-vercel">View setup guide</a>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
