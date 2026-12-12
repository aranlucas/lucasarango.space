import type { Resume } from "@/lib/resume";

export interface Discovery {
  kind: "Role" | "Education" | "Project";
  name: string;
  detail: string;
  date?: string;
  notes: string[];
  url?: string;
}

export function discoveries({ roles, education, projects }: Resume): Discovery[] {
  return [
    ...roles.map((role) => ({
      kind: "Role" as const,
      name: role.company,
      detail: role.title,
      date: role.dates,
      notes: role.bullets,
    })),
    ...education.map((school) => ({
      kind: "Education" as const,
      name: school.school,
      detail: school.degree,
      date: school.dates,
      notes: [school.location],
    })),
    ...projects.map((project) => ({
      kind: "Project" as const,
      name: project.name,
      detail: project.kind,
      notes: project.bullets,
      url: project.url,
    })),
  ];
}

export const WIDTH = 7;

export const HEIGHT = 5;

export const TILES = Array.from({ length: WIDTH * HEIGHT }, (_, i) => i);

export const START = Math.floor(TILES.length / 2);

export const column = (tile: number) => tile % WIDTH;

export const row = (tile: number) => Math.floor(tile / WIDTH);

export const label = (tile: number) => `${String.fromCodePoint(65 + column(tile))}${row(tile) + 1}`;

export function step(tile: number, dx: number, dy: number) {
  const x = column(tile) + dx;
  const y = row(tile) + dy;

  return x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT ? tile : y * WIDTH + x;
}

// Space out the initial finds. Each new expedition shuffles the whole field.
export const FIRST_MAP = Array.from(new Set([8, 26, 5, 21, 31, 12, 16, ...TILES]));

export function newMap() {
  const tiles = [...TILES];

  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  return tiles;
}

export function clue(from: number, hidden: number[]) {
  if (hidden.length === 0) {
    return { text: "All finds collected!", next: null };
  }

  const distance = (a: number) => Math.abs(column(a) - column(from)) + Math.abs(row(a) - row(from));
  const to = hidden.reduce((a, b) => (distance(a) <= distance(b) ? a : b));

  if (to === from) {
    return { text: "Dig here!", next: null };
  }

  const dx = column(to) - column(from);
  const dy = row(to) - row(from);

  const horizontal = dx < 0 ? "left" : "right";
  const vertical = dy < 0 ? "up" : "down";
  const steps = [];

  if (dx !== 0) {
    steps.push(`${Math.abs(dx)} ${horizontal}`);
  }

  if (dy !== 0) {
    steps.push(`${Math.abs(dy)} ${vertical}`);
  }

  return { text: steps.join(", then "), next: dx === 0 ? vertical : horizontal };
}
