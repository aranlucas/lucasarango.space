import { cn } from "cn";
import { encodeQR } from "qr";

import { FIR_PATHS, FOREGROUND_PATH, PEAK_PATH, SNOW_PATH } from "@/lib/receipt-geometry";
import { SITE } from "@/lib/site";

type ReceiptArtProps = { className?: string };

type ScanCodeProps = { className?: string };

// One-bit fills, the way a thermal printer shades a logo: ordered dither
// patterns in ink on the paper, no greys.
const DITHER = [
  { id: "dither-12", size: 4, dots: [[0, 0]] },
  {
    id: "dither-25",
    size: 4,
    dots: [
      [0, 0],
      [2, 2],
    ],
  },
  {
    id: "dither-50",
    size: 2,
    dots: [
      [0, 0],
      [1, 1],
    ],
  },
] as const;

/** A dithered Cascades peak above a line of firs, printed like a receipt header. */
export function ReceiptArt({ className }: ReceiptArtProps) {
  return (
    <svg
      className={cn("receipt-art", className)}
      viewBox="0 0 320 120"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      <defs>
        {DITHER.map(({ id, size, dots }) => (
          <pattern key={id} id={id} width={size} height={size} patternUnits="userSpaceOnUse">
            {dots.map(([x, y]) => (
              <rect key={`${x}${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />
            ))}
          </pattern>
        ))}
        <pattern id="dither-75" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="currentColor" />
          <rect x="1" y="1" width="1" height="1" fill="var(--background)" />
        </pattern>
      </defs>
      <path
        d={PEAK_PATH}
        fill="url(#dither-25)"
        stroke="currentColor"
        strokeWidth="1.5"
        shapeRendering="geometricPrecision"
      />
      <path
        d={SNOW_PATH}
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
        shapeRendering="geometricPrecision"
      />
      <path d={FOREGROUND_PATH} fill="url(#dither-50)" />
      <g fill="url(#dither-75)">
        {FIR_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      <rect y="118" width="320" height="2" fill="currentColor" />
    </svg>
  );
}

// A real code, where the decorative barcode used to be. A QR reader expects
// dark modules on a light ground inside a quiet margin, so the margin is part
// of the artwork.
const QUIET_MODULES = 4;

const MODULES = encodeQR(SITE.url, "raw", { ecc: "medium", border: QUIET_MODULES });

// One subpath per horizontal run of dark modules keeps the footer's markup small.
const MODULE_PATH = MODULES.map((row, y) =>
  row
    .map((dark) => (dark ? "1" : "0"))
    .join("")
    .matchAll(/1+/gu)
    .map(({ index, 0: run }) => `M${index} ${y}h${run.length}v1h-${run.length}z`)
    .toArray()
    .join(""),
).join("");

/** The footer's code: scanning it opens the site, so a reader at a desk can carry it off. */
export function ScanCode({ className }: ScanCodeProps) {
  return (
    <svg
      className={cn("scan-code", className)}
      viewBox={`0 0 ${MODULES.length} ${MODULES.length}`}
      role="img"
      aria-label={`QR code for ${SITE.url}`}
      shapeRendering="crispEdges"
    >
      <rect width={MODULES.length} height={MODULES.length} fill="var(--scan-paper)" />
      <path d={MODULE_PATH} fill="var(--scan-ink)" />
    </svg>
  );
}
