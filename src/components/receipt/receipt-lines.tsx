"use client";

import Link from "next/link";

import { PostTitleTransition } from "@/components/page-transition";
import { PrintButton } from "@/components/print-button";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { clearReceipt } from "@/hooks/use-reading-receipt";
import type { itemize } from "@/lib/reading-receipt";

type ReceiptLinesProps = Pick<ReturnType<typeof itemize>, "items" | "minutes">;

const readOn = (readAt: string) =>
  new Date(readAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** The rung-up posts as receipt lines, dated by when each was finished, above their total. */
export function ReceiptLines({ items, minutes }: ReceiptLinesProps) {
  return (
    <section aria-labelledby="rung-up">
      <SectionHeading id="rung-up" aside={<span className="tally">Qty {items.length}</span>}>
        Read to the end
      </SectionHeading>
      <ul className="line-items">
        {items.map(({ post, readAt }) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="line-item line-link">
              <time className="line-date" dateTime={readAt}>
                {readOn(readAt)}
              </time>
              <span className="line-body">
                <PostTitleTransition slug={post.slug}>
                  <span className="line-title">{post.title}</span>
                </PostTitleTransition>
                <span className="line-qty">{post.readingMinutes} min</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <hr />
      <p className="line-item receipt-total">
        <span className="line-title line-caps">Total reading</span>
        <span className="line-leader" aria-hidden="true" />
        <span className="line-qty">{minutes} min</span>
      </p>
      <div className="receipt-actions">
        <PrintButton />
        <Button variant="outline" size="lg" className="receipt-button" onClick={clearReceipt}>
          Clear receipt
        </Button>
      </div>
    </section>
  );
}
