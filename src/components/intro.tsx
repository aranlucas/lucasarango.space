import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ReceiptArt } from "@/components/receipt-art";
import { TextLink } from "@/components/site-header";

export function Intro() {
  return (
    <section className="receipt-head" aria-labelledby="intro-title">
      <div className="intro-masthead">
        <ReceiptArt />
        <div>
          <h1 id="intro-title">Hi, I’m Lucas.</h1>
          <p className="receipt-sub">Software engineer · Seattle, WA</p>
        </div>
      </div>
      {/* Hiring visitors see availability and the résumé before they scroll. */}
      <p className="intro-actions">
        <span>Open to senior &amp; staff roles</span>
        <span className="line-leader" aria-hidden="true" />
        <Link
          href="/resume"
          className="receipt-button receipt-primary inline-flex items-center gap-2"
        >
          Résumé
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </p>

      <div className="receipt-message">
        <p>I like making useful things, especially AI tools that help with everyday life.</p>
        <p>
          Over the past ten years, I’ve built products at Amazon, AWS, and DoorDash. Most recently,
          I prototyped and led engineering for the grocery agent in{" "}
          <TextLink href="https://about.doordash.com/en-us/news/ask-doordash">
            Ask DoorDash
          </TextLink>
          , launched in June 2026. It started with a grocery-shopping project I made for myself.
        </p>
        <p>
          I’m still building for fun: tools for groceries, workouts, travel, and thinking through
          ideas. Away from a keyboard, I like hiking and camping.
        </p>
      </div>
    </section>
  );
}
