import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { Project } from "@/lib/projects";
import { projectPath } from "@/lib/site";

// Drawn on a 16-pixel grid so the marks reverse-print with their links.
const ICONS = {
  cart: "M0 1h4v2h12v3h-1v3h-1v2H5v1h9v1H4v-3H3V6H2V3H0zM5 5v4h2V5zm4 0v4h1V5zm3 0v4h1V5zM5 14h2v2H5zm7 0h2v2h-2z",
  board:
    "M1 1h14v2h1v9H9v1h2v1h1v2h-2v-1H9v-1H7v1H6v1H4v-2h1v-1h2v-1H0V3h1zm1 2v7h12V3zM3 4h4v1h3V4h3v3h-3V6H8v3H5V7h2V6H3z",
  plug: "M4 0h2v4h4V0h2v4h2v3h-1v3h-2v2H9v2H7v2H2v-2h4v-2H5v-2H3V7H2V4h2zM5 6v1h6V6z",
  chair: "M3 1h10v1h1v4h-3v3H5V6H2V2h1zM0 7h4v3h8V7h4v6h-2v2h-2v-2H4v2H2v-2H0z",
};

type ProjectIconProps = { icon: Project["icon"] };

function ProjectIcon({ icon }: ProjectIconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-5 shrink-0 self-center"
      fill="currentColor"
    >
      <path fillRule="evenodd" d={ICONS[icon]} />
    </svg>
  );
}

type ProjectLineProps = { project: Project };

/** A project as one receipt line that opens its page. */
export function ProjectLine({ project }: ProjectLineProps) {
  return (
    <Link href={projectPath(project.slug)} className="line-item line-link">
      <ProjectIcon icon={project.icon} />
      <span className="line-title line-caps font-semibold">{project.name}</span>
      <span className="line-leader" aria-hidden="true" />
      <span className="line-qty">
        Page <ArrowRight aria-hidden="true" size={14} />
      </span>
    </Link>
  );
}
