import { cn } from "cn";
import { ArrowRight, ArrowUpRight, Pickaxe } from "lucide-react";
import Link from "next/link";

import { AskPopup } from "@/components/chat/ask-popup";
import { ScanCode } from "@/components/receipt-art";
import { SiteAgentToolsLoader } from "@/components/site-agent-tools-loader";
import { SiteNav } from "@/components/site-nav";
import { postUrl, SITE } from "@/lib/site";
import { getAllPosts } from "@/lib/api";

export function SiteAsk() {
  const postSources = getAllPosts().map((post) => postUrl(post.slug));

  return <AskPopup postSources={postSources} />;
}

// The tabs head the receipt. Lucas's name is printed once, by the page itself.
export function SiteHeader() {
  return (
    <header className="site-header print:hidden" style={{ viewTransitionName: "site-header" }}>
      <SiteNav />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer print:hidden" style={{ viewTransitionName: "site-footer" }}>
      <p className="footer-title">Thank you for stopping by.</p>
      <ul className="footer-links">
        <li>
          {/* Keep the receipt out of the prefetch budget. */}
          <Link href="/receipt" prefetch={false} className="text-link">
            Receipt
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </li>
        <li>
          <TextLink href={SITE.github}>
            GitHub
            <ArrowUpRight aria-hidden="true" size={14} />
          </TextLink>
        </li>
        <li>
          <TextLink href={SITE.linkedin}>
            LinkedIn
            <ArrowUpRight aria-hidden="true" size={14} />
          </TextLink>
        </li>
        <li>
          <TextLink href="/feed.xml">
            RSS
            <ArrowUpRight aria-hidden="true" size={14} />
          </TextLink>
        </li>
      </ul>
      <ScanCode />
      <p className="scan-note tally">Scan to open this site on your phone</p>
      <Link href="/game" prefetch={false} className="game-link">
        <Pickaxe size={18} aria-hidden="true" />
        Play Career Dig
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
      {/* Every page has a footer, so in-browser agents can read the blog from any page. */}
      <SiteAgentToolsLoader />
    </footer>
  );
}

export function TextLink({ className, children, ...props }: React.ComponentProps<"a">) {
  return (
    <a className={cn("text-link", className)} {...props}>
      {children}
    </a>
  );
}
