import { cn } from "cn";
import { encodeQR } from "qr";

import { FOREGROUND_PATH, PEAK_PATH, SNOW_PATH } from "@/lib/receipt-geometry";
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

function DitherPatterns() {
  return (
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
  );
}

function CascadeSky() {
  return (
    <g fill="currentColor">
      <g className="dark:hidden">
        <circle cx="248" cy="34" r="16" />
        <path d="M28 43h12v-4h6v-5h14v5h6v4h14v2H28zM72 51h22v2H72zM221 42h56v2h-56z" />
        <path d="M98 24h4v2h3v2h2v-2h3v-2h4v2h-3v2h-3v2h-4v-2h-3v-2h-3zM80 16h4v2h2v2h-4v-2h-2zm6 2h2v-2h4v2h-2v2h-4z" />
        <path fill="var(--background)" d="M230 38h36v2h-36zm0 6h36v2h-36z" />
      </g>
      <g className="hidden dark:inline">
        <path d="M251 12a18 18 0 1 0 13 29 17 17 0 0 1-13-29Z" />
        <path d="M46 25h2v4h4v2h-4v4h-2v-4h-4v-2h4zM111 12h2v3h3v2h-3v3h-2v-3h-3v-2h3zM284 37h2v4h4v2h-4v4h-2v-4h-4v-2h4z" />
        <path d="M12 51h2v2h-2zM26 12h2v2h-2zM65 54h2v2h-2zM92 32h3v3h-3zM135 25h2v2h-2zM188 15h2v2h-2zM214 29h3v3h-3zM274 17h2v2h-2zM306 27h2v2h-2z" />
      </g>
    </g>
  );
}

// Layered firs frame a band of open water at the foot of the mountain.
function LakeShore() {
  return (
    <g fill="currentColor">
      <defs>
        <path
          id="fir"
          d="M-1 0v-6h-10v-2h2v-3h2v-3h2v-2h-4v-2h2v-3h2v-3h2v-2h-3v-2h2v-4h2v-4h1v-5h2v5h1v4h2v4h2v2h-3v2h2v3h2v3h2v2h-4v2h2v3h2v3h2v2H1v6Z"
        />
      </defs>
      <path fill="var(--background)" d="M0 100h320v20H0z" />
      <path d="M0 99h320v2H0zM68 104h44v1H68zm65 4h38v1h-38zm43-5h22v1h-22zm-70 10h46v1h-46zm57 3h12v1h-12zm45-8h48v1h-48zM0 94l42 9 30 8 28 9H0zm320-8-36 13-50 12-46 9h132z" />
      <use href="#fir" transform="translate(11 100) scale(.9)" />
      <use href="#fir" transform="translate(28 106) scale(1.25)" />
      <use href="#fir" transform="translate(45 106) scale(.75)" />
      <use href="#fir" transform="translate(61 111) scale(.55)" />
      <use href="#fir" transform="translate(253 108) scale(.65)" />
      <use href="#fir" transform="translate(268 105) scale(.85)" />
      <use href="#fir" transform="translate(287 102) scale(1.3)" />
      <use href="#fir" transform="translate(306 96) scale(.8)" />
    </g>
  );
}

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
      <DitherPatterns />
      <CascadeSky />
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
      <path
        fill="url(#dither-75)"
        d="M162 50l8-10 6 6 8-2 14-4 34 32-23-11 14 19-40-27 8 17-22-21-14 25zM104 60l24 10 13-21-11 34z"
      />
      <path d={FOREGROUND_PATH} fill="url(#dither-50)" />
      <LakeShore />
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
