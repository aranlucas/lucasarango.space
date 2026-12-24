export type Project = {
  /** Its page is `/projects/<slug>`, so a published slug stays put. */
  slug: string;
  icon: "cart" | "board" | "plug" | "chair";
  name: string;
  description: string;
  status: string;
  source: string;
  demo?: string;
};

// Public projects, verified against their repository READMEs. The Ask popup
// ships this list to the browser; each project's page text and posts stay on
// the server, in project-pages.ts.
export const PROJECTS: readonly Project[] = [
  {
    slug: "grocery-shopping-mcp",
    icon: "cart",
    name: "Grocery shopping MCP",
    description:
      "An agent for my weekly grocery run. It finds Kroger/QFC products, plans around the pantry, and builds a cart I can review. This is the project that inspired my Ask DoorDash pitch.",
    status: "Hosted MCP server · Sign-in required",
    source: "https://github.com/aranlucas/grocery-shopping-mcp",
  },
  {
    slug: "system-design-companion",
    icon: "board",
    name: "System Design Companion",
    description:
      "A whiteboard for thinking through system designs with an AI drawing alongside me. We share the same canvas, and version history makes it easy to try an idea and undo it.",
    status: "Hosted app · Sign-in required",
    source: "https://github.com/aranlucas/system-design-companion",
    demo: "https://system-design-companion.aranlucas.workers.dev/",
  },
  {
    slug: "lucas-plugins",
    icon: "plug",
    name: "Lucas Plugins",
    description:
      "A small collection that keeps my grocery, workout, travel, repository-maintenance, and whiteboard tools together. I can bring the same tools to Claude Code and Cursor without setting each one up by hand.",
    status: "Source available",
    source: "https://github.com/aranlucas/lucas-plugins",
  },
  {
    slug: "roomform",
    icon: "chair",
    name: "Roomform",
    description:
      "An interior design studio for exploring ideas from room photos, product references, and estimated 3D layouts. Generated designs are visualizations, not measurements.",
    status: "Source available · Private hosted app",
    source: "https://github.com/aranlucas/interior-design",
  },
];
