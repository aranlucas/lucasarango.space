"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { addToReceipt, useReadingReceipt } from "@/hooks/use-reading-receipt";

type ReceiptStampProps = { slug: string };

/**
 * The foot of an article. Reaching it rings the post up on the reader's
 * receipt; the line it prints is the way to that receipt.
 */
export function ReceiptStamp({ slug }: ReceiptStampProps) {
  const receipt = useReadingReceipt();
  const foot = useRef<HTMLParagraphElement>(null);
  const rungUp = receipt?.some((line) => line.slug === slug) ?? false;

  useEffect(() => {
    const node = foot.current;

    if (node === null) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        addToReceipt(slug);
        observer.disconnect();
      }
    });

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [slug]);

  // The line keeps its height before it prints, so nothing below it moves.
  return (
    <p ref={foot} role="status" className="receipt-stamp">
      {rungUp && (
        <>
          <span>Read to the end</span>
          <Link href="/receipt" className="text-link">
            On your receipt
            <ArrowRight aria-hidden="true" size={12} />
          </Link>
        </>
      )}
    </p>
  );
}
