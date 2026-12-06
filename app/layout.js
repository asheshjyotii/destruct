import "./globals.css";
import Link from "next/link";
import { ClerkProvider, Show, UserButton } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { authEnabled } from "@/lib/config";

const title = "Destruct — AI Search";
const description = "Search the web, read AI answers with sources, and save your research.";
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const metadataBase = siteUrl ? new URL(`https://${siteUrl}`) : undefined;

export const metadata = {
  title,
  description,
  metadataBase,
  openGraph: { title, description, siteName: "Destruct", type: "website" },
};

export default function RootLayout({ children }) {
  const hasAuth = authEnabled();
  const content = (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <nav aria-label="Main navigation" className="site-nav wrap">
          <Link href="/" className="wordmark">
            <span aria-hidden="true" className="brand-mark">D</span>
            destruct
          </Link>
          {hasAuth && (
            <div className="nav-links">
              <Link href="/discover">Discover</Link>
              <Show when="signed-in">
                <Link href="/library">Library</Link>
                <UserButton />
              </Show>
              <Show when="signed-out">
                <Link href="/sign-in">Sign in</Link>
                <Link href="/sign-up">Sign up</Link>
              </Show>
            </div>
          )}
        </nav>
      </header>
      <main id="main">{children}</main>
    </>
  );

  return (
    <html lang="en" data-type="software">
      <body>{hasAuth ? (
        <ClerkProvider
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          appearance={{ theme: shadcn }}
        >
          {content}
        </ClerkProvider>
      ) : content}</body>
    </html>
  );
}
