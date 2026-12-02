import type { Metadata } from "next";

import { PageTransition } from "@/components/page-transition";
import { ReadingReceipt } from "@/components/receipt/reading-receipt";
import { getAllPosts } from "@/lib/api";

// Each visitor's receipt is their own, so there is nothing here to index.
export const metadata: Metadata = {
  title: "Your receipt",
  description: "The posts you’ve read to the end on this site, itemized in your browser.",
  alternates: { canonical: "/receipt" },
  robots: { index: false },
};

export default function ReceiptPage() {
  // Only what a line prints goes to the browser, never the post bodies.
  const posts = getAllPosts().map(({ slug, title, date, summary, topics, readingMinutes }) => ({
    slug,
    title,
    date,
    summary,
    topics,
    readingMinutes,
  }));

  return (
    <PageTransition>
      <div className="reading-index">
        <h1 className="page-title">Your receipt</h1>
        <p className="page-lede">
          Every post you read to the end is rung up here. The list is kept in this browser and
          nowhere else.
        </p>
        <hr className="rule-double" />
        <ReadingReceipt posts={posts} />
      </div>
    </PageTransition>
  );
}
