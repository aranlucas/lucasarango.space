import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h1 className="page-title">Nothing at this address</h1>
      <p>The page may have moved or never existed.</p>
      <Link className="text-link" href="/">
        Go to the front page
      </Link>
      <Link className="text-link" href="/blog">
        Browse all writing
      </Link>
    </div>
  );
}
