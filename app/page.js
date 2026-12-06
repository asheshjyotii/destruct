import { SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";
import ChatInputBox from "./_components/ChatInputBox";
import { searchEnabled } from "@/lib/config";

export default function Home() {
  const ready = searchEnabled();

  return (
    <section className="search-hero">
      <div className="wrap search-hero-inner" data-enter>
        <h1>Follow the question.</h1>
        <p>Search the web, read an answer with sources, and keep digging in the same thread.</p>
        {ready ? (
          <>
            <SignedIn><ChatInputBox /></SignedIn>
            <SignedOut><Link className="hero-action" href="/sign-in">Sign in to search</Link></SignedOut>
          </>
        ) : (
          <p className="search-status" role="status">Live search is awaiting service setup.</p>
        )}
      </div>
    </section>
  );
}
