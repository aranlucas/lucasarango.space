"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

type ReceiptStampProps = { slug: string };

// The receipt's code and its Zod Mini schema load once a reader reaches the foot,
// so an article's first script stays the size it was.
const StampLine = dynamic(() => import("./stamp-line").then((module) => module.StampLine), {
  ssr: false,
});

/**
 * The foot of an article. Reaching it rings the post up on the reader's
 * receipt; the line it prints is the way to that receipt.
 */
export function ReceiptStamp({ slug }: ReceiptStampProps) {
  const foot = useRef<HTMLParagraphElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const node = foot.current;

    if (node === null) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setReached(true);
        observer.disconnect();
      }
    });

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  // The line keeps its height before it prints, so nothing below it moves.
  return (
    <p ref={foot} role="status" className="receipt-stamp">
      {reached && <StampLine slug={slug} />}
    </p>
  );
}
