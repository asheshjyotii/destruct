import { Show } from "@clerk/nextjs";
import Link from "next/link";
import ChatInputBox from "./_components/ChatInputBox";
import HalftoneFlowHero from "@/components/ui/halftone-flow-hero";
import { searchEnabled } from "@/lib/config";

export default function Home() {
  const ready = searchEnabled();
  return <HalftoneFlowHero badge="A clearer way to search" title={'Good questions\n*go further.*'} description="Search the web, find an answer with sources, and follow every idea a little further.">
    {ready ? <><Show when="signed-in"><ChatInputBox /></Show><Show when="signed-out"><Link className="halftone-action" href="/sign-in">Sign in to search <span aria-hidden="true">↗</span></Link></Show></> : <div className="halftone-setup"><p role="status">Live search is awaiting service setup.</p><a className="halftone-action" href="https://github.com/asheshjyotii/destruct#deploy-on-vercel">View setup guide <span aria-hidden="true">↗</span></a></div>}
    <p className="halftone-note">SEARCH WIDELY <span>✳</span> FOLLOW YOUR CURIOSITY</p>
  </HalftoneFlowHero>;
}
