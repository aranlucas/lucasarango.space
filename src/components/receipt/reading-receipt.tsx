"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PostList } from "@/components/post-list";
import { ReceiptLines } from "@/components/receipt/receipt-lines";
import { SectionHeading } from "@/components/section-heading";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useReadingReceipt } from "@/hooks/use-reading-receipt";
import type { PostSummary } from "@/interfaces/post";
import { itemize } from "@/lib/reading-receipt";

type ReceiptProps = { posts: PostSummary[] };

type ShelfProps = { unread: PostSummary[]; started: boolean };

// The shelf suggests a few posts; the writing page has the rest.
const SHELF = 3;

/** The visitor's receipt: what they read to the end, totalled, with what is left on the shelf. */
export function ReadingReceipt({ posts }: ReceiptProps) {
  const receipt = useReadingReceipt();

  // The receipt lives in the browser, so the server prints the paper and the browser the lines.
  if (receipt === null) {
    return <div className="receipt-feed" aria-hidden="true" />;
  }

  const { items, minutes, unread } = itemize(receipt, posts);

  return (
    <div className="receipt-feed">
      {items.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyTitle>Nothing rung up yet</EmptyTitle>
            <EmptyDescription>Read a post to the end and it prints here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ReceiptLines items={items} minutes={minutes} />
      )}
      <Shelf unread={unread} started={items.length > 0} />
    </div>
  );
}

function Shelf({ unread, started }: ShelfProps) {
  if (unread.length === 0) {
    return started ? <p className="receipt-note">That’s every post here. Thank you.</p> : null;
  }

  return (
    <section aria-labelledby="shelf" className="print:hidden">
      <SectionHeading
        id="shelf"
        aside={
          <Link href="/blog" className="tally text-link">
            All writing
            <ArrowRight aria-hidden="true" className="inline" size={13} />
          </Link>
        }
      >
        Still on the shelf
      </SectionHeading>
      <PostList posts={unread.slice(0, SHELF)} />
    </section>
  );
}
