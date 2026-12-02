"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { addToReceipt, useReadingReceipt } from "@/hooks/use-reading-receipt";

type StampLineProps = { slug: string };

/** Rings the post up when it mounts, then prints the way to the receipt. */
export function StampLine({ slug }: StampLineProps) {
  const receipt = useReadingReceipt();

  useEffect(() => {
    addToReceipt(slug);
  }, [slug]);

  if (receipt?.some((line) => line.slug === slug) !== true) {
    return null;
  }

  return (
    <>
      <span>Read to the end</span>
      <Link href="/receipt" className="text-link">
        On your receipt
        <ArrowRight aria-hidden="true" size={12} />
      </Link>
    </>
  );
}
